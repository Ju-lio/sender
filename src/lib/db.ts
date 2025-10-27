import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = path.join(process.cwd(), 'sender.db');
const db = new Database(dbPath);

// Criar tabelas e realizar migrações
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Verificar se a tabela messages existe e se precisa de migração
const tableInfo = db.prepare('PRAGMA table_info(messages)').all() as any[];
const hasTopicId = tableInfo.some((col: any) => col.name === 'topic_id');

if (!hasTopicId && tableInfo.length > 0) {
  // Tabela existe mas não tem topic_id - fazer migração
  console.log('Migrando banco de dados: adicionando coluna topic_id...');
  db.exec(`
    ALTER TABLE messages ADD COLUMN topic_id INTEGER;
    CREATE INDEX IF NOT EXISTS idx_messages_topic_id ON messages(topic_id);
  `);
  console.log('Migração concluída!');
} else if (tableInfo.length === 0) {
  // Tabela não existe - criar do zero
  db.exec(`
    CREATE TABLE messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      topic_id INTEGER,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
    );
  `);
}

// Criar índices
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_topics_user_id ON topics(user_id);
  CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);
  CREATE INDEX IF NOT EXISTS idx_messages_topic_id ON messages(topic_id);
  CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
`);

export interface User {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

export interface Topic {
  id: number;
  user_id: number;
  name: string;
  created_at: string;
}

export interface Message {
  id: number;
  user_id: number;
  topic_id: number | null;
  content: string;
  created_at: string;
  updated_at: string;
}

// Funções de usuário
export const createUser = (username: string, password: string): User | null => {
  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(
      'INSERT INTO users (username, password) VALUES (?, ?)',
    );
    const result = stmt.run(username, hashedPassword);

    const user = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(result.lastInsertRowid) as User;
    return user;
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    return null;
  }
};

export const getUserByUsername = (username: string): User | undefined => {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  return stmt.get(username) as User | undefined;
};

export const getUserById = (id: number): User | undefined => {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(id) as User | undefined;
};

export const verifyPassword = (
  password: string,
  hashedPassword: string,
): boolean => {
  return bcrypt.compareSync(password, hashedPassword);
};

// Funções de tópicos
export const createTopic = (userId: number, name: string): Topic => {
  const stmt = db.prepare('INSERT INTO topics (user_id, name) VALUES (?, ?)');
  const result = stmt.run(userId, name);

  const topic = db
    .prepare('SELECT * FROM topics WHERE id = ?')
    .get(result.lastInsertRowid) as Topic;
  return topic;
};

export const getTopicsByUserId = (userId: number): Topic[] => {
  const stmt = db.prepare(
    'SELECT * FROM topics WHERE user_id = ? ORDER BY created_at DESC',
  );
  return stmt.all(userId) as Topic[];
};

export const deleteTopic = (topicId: number, userId: number): boolean => {
  const stmt = db.prepare('DELETE FROM topics WHERE id = ? AND user_id = ?');
  const result = stmt.run(topicId, userId);
  return result.changes > 0;
};

// Funções de mensagem
export const createMessage = (
  userId: number,
  content: string,
  topicId?: number | null,
): Message => {
  const stmt = db.prepare(
    'INSERT INTO messages (user_id, content, topic_id) VALUES (?, ?, ?)',
  );
  const result = stmt.run(userId, content, topicId || null);

  const message = db
    .prepare('SELECT * FROM messages WHERE id = ?')
    .get(result.lastInsertRowid) as Message;
  return message;
};

export const getMessagesByUserId = (userId: number): Message[] => {
  const stmt = db.prepare(
    'SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC',
  );
  return stmt.all(userId) as Message[];
};

export const getMessagesByTopicId = (
  topicId: number,
  userId: number,
): Message[] => {
  const stmt = db.prepare(
    'SELECT * FROM messages WHERE topic_id = ? AND user_id = ? ORDER BY created_at DESC',
  );
  return stmt.all(topicId, userId) as Message[];
};

export const updateMessage = (
  messageId: number,
  userId: number,
  content: string,
): Message | null => {
  const stmt = db.prepare(
    'UPDATE messages SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
  );
  const result = stmt.run(content, messageId, userId);

  if (result.changes === 0) {
    return null;
  }

  const message = db
    .prepare('SELECT * FROM messages WHERE id = ?')
    .get(messageId) as Message;
  return message;
};

export const deleteMessage = (messageId: number, userId: number): boolean => {
  const stmt = db.prepare('DELETE FROM messages WHERE id = ? AND user_id = ?');
  const result = stmt.run(messageId, userId);
  return result.changes > 0;
};

export default db;
