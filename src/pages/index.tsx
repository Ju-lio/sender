import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';

interface Topic {
  id: number;
  user_id: number;
  name: string;
  created_at: string;
}

interface Message {
  id: number;
  user_id: number;
  topic_id: number | null;
  content: string;
  created_at: string;
  updated_at: string;
}

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [newTopicName, setNewTopicName] = useState('');
  const [showTopics, setShowTopics] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchTopics();
      fetchMessages();
    }
  }, [session]);

  useEffect(() => {
    if (selectedTopicId !== null) {
      fetchMessagesByTopic(selectedTopicId);
    } else {
      fetchMessages();
    }
  }, [selectedTopicId]);

  const fetchTopics = async () => {
    try {
      const res = await fetch('/api/topics');
      if (res.ok) {
        const data = await res.json();
        setTopics(data);
      }
    } catch (error) {
      console.error('Erro ao buscar tópicos:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages');
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Erro ao buscar mensagens:', error);
    }
  };

  const fetchMessagesByTopic = async (topicId: number) => {
    try {
      const res = await fetch(`/api/topics/${topicId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Erro ao buscar mensagens do tópico:', error);
    }
  };

  const handleCreateTopic = async () => {
    if (!newTopicName.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch('/api/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTopicName }),
      });

      if (res.ok) {
        const topic = await res.json();
        setTopics([topic, ...topics]);
        setNewTopicName('');
      }
    } catch (error) {
      console.error('Erro ao criar tópico:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTopic = async (topicId: number) => {
    if (loading) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/topics/${topicId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setTopics(topics.filter((t) => t.id !== topicId));
        if (selectedTopicId === topicId) {
          setSelectedTopicId(null);
        }
      }
    } catch (error) {
      console.error('Erro ao deletar tópico:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || loading) return;

    setLoading(true);
    try {
      if (editingId) {
        // Editando mensagem
        const res = await fetch(`/api/messages/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: newMessage }),
        });

        if (res.ok) {
          const updatedMessage = await res.json();
          setMessages(
            messages.map((m) => (m.id === editingId ? updatedMessage : m)),
          );
          setNewMessage('');
          setEditingId(null);
        }
      } else {
        // Nova mensagem
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: newMessage,
            topicId: selectedTopicId,
          }),
        });

        if (res.ok) {
          const message = await res.json();
          setMessages([message, ...messages]);
          setNewMessage('');
        }
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMessage = async (id: number) => {
    if (loading) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setMessages(messages.filter((m) => m.id !== id));
      }
    } catch (error) {
      console.error('Erro ao deletar mensagem:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Erro ao copiar:', error);
    }
  };

  const startEdit = (message: Message) => {
    setEditingId(message.id);
    setNewMessage(message.content);
    if (isMobile) {
      setShowTopics(false);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNewMessage('');
  };

  const truncateText = (text: string, maxLines: number = 3) => {
    const lines = text.split('\n');
    if (lines.length > maxLines) {
      return lines.slice(0, maxLines).join('\n') + '...';
    }
    if (text.length > 100) {
      return text.substring(0, 100) + '...';
    }
    return text;
  };

  if (status === 'loading') {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Sender - Suas Mensagens</title>
        <meta
          name="description"
          content="Aplicação de mensagens sincronizadas"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className="container">
        {/* Mobile Menu Toggle */}
        {isMobile && (
          <div className="mobile-header">
            <button
              className="menu-toggle"
              onClick={() => setShowTopics(!showTopics)}
            >
              {showTopics ? '✕ Fechar' : '☰ Tópicos'}
            </button>
            <div className="mobile-header-content">
              <span className="mobile-user">@{session.user?.name}</span>
              <label className="checkbox-container mobile-anonymous">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <span className="checkbox-label">🕶️</span>
              </label>
            </div>
          </div>
        )}

        <aside className={`sidebar ${isMobile && !showTopics ? 'hidden' : ''}`}>
          <div className="sidebar-header">
            <h2>📱 Sender</h2>
            <p className="username">@{session.user?.name}</p>

            {!isMobile && (
              <div className="anonymous-toggle">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  <span className="checkbox-label">🕶️ Anônimo</span>
                </label>
              </div>
            )}
          </div>

          {/* Topics Section */}
          <div className="topics-section">
            <div className="section-title">
              <h3>Tópicos</h3>
            </div>
            <div className="new-topic-form">
              <input
                type="text"
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCreateTopic();
                  }
                }}
                placeholder="Novo tópico..."
                className="topic-input"
                disabled={loading}
              />
              <button
                onClick={handleCreateTopic}
                className="btn-add-topic"
                disabled={loading || !newTopicName.trim()}
              >
                +
              </button>
            </div>

            <div className="topics-list">
              <div
                className={`topic-item ${
                  selectedTopicId === null ? 'active' : ''
                }`}
                onClick={() => setSelectedTopicId(null)}
              >
                <span className="topic-name">📝 Todas as mensagens</span>
              </div>
              {topics.map((topic) => (
                <div
                  key={topic.id}
                  className={`topic-item ${
                    selectedTopicId === topic.id ? 'active' : ''
                  }`}
                >
                  <span
                    className="topic-name"
                    onClick={() => setSelectedTopicId(topic.id)}
                  >
                    📁 {topic.name}
                  </span>
                  <button
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="btn-delete-topic"
                    title="Deletar tópico"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Messages List */}
          <div className="messages-section">
            <div className="section-title">
              <h3>Mensagens</h3>
            </div>
            <div className="messages-list">
              {messages.length === 0 ? (
                <p className="empty-state">Nenhuma mensagem ainda</p>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className="message-item">
                    <p
                      className={`message-content ${
                        isAnonymous ? 'anonymous-text' : ''
                      }`}
                    >
                      {isMobile
                        ? truncateText(message.content)
                        : message.content}
                    </p>
                    <div className="message-actions">
                      <button
                        onClick={() => copyToClipboard(message.content)}
                        className="btn-icon"
                        title="Copiar"
                      >
                        📋
                      </button>
                      <button
                        onClick={() => startEdit(message)}
                        className="btn-icon"
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteMessage(message.id)}
                        className="btn-icon"
                        title="Deletar"
                      >
                        🗑️
                      </button>
                    </div>
                    <span className="message-date">
                      {new Date(message.created_at).toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <button onClick={() => signOut()} className="btn-logout">
            Sair
          </button>
        </aside>

        <main
          className={`main-content ${isMobile && showTopics ? 'hidden' : ''}`}
        >
          <div className="chat-container">
            <div className="chat-header">
              <h1>{editingId ? 'Editar Mensagem' : 'Digite sua mensagem'}</h1>
              <p>
                {editingId
                  ? 'Modifique o texto e confirme'
                  : 'Pressione Enter para enviar'}
              </p>
              {selectedTopicId && (
                <p className="selected-topic-info">
                  📁 {topics.find((t) => t.id === selectedTopicId)?.name}
                </p>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="message-form">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder="Digite sua mensagem aqui..."
                className={`message-input ${
                  isAnonymous ? 'anonymous-text' : ''
                }`}
                disabled={loading}
              />
              {editingId ? (
                <div className="edit-buttons">
                  <button
                    type="submit"
                    className="btn-confirm"
                    disabled={loading || !newMessage.trim()}
                  >
                    ✓ Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="btn-cancel-edit"
                    disabled={loading}
                  >
                    ✗ Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  className="btn-send"
                  disabled={loading || !newMessage.trim()}
                >
                  {loading ? 'Enviando...' : 'Enviar'}
                </button>
              )}
            </form>
          </div>
        </main>
      </div>
    </>
  );
}
