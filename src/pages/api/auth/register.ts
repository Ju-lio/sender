import type { NextApiRequest, NextApiResponse } from 'next';
import { createUser, getUserByUsername } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Método não permitido' });
  }

  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: 'Username e password são obrigatórios' });
  }

  if (username.length < 3) {
    return res
      .status(400)
      .json({ message: 'Username deve ter pelo menos 3 caracteres' });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: 'Password deve ter pelo menos 6 caracteres' });
  }

  const existingUser = getUserByUsername(username);

  if (existingUser) {
    return res.status(400).json({ message: 'Username já existe' });
  }

  const user = createUser(username, password);

  if (!user) {
    return res.status(500).json({ message: 'Erro ao criar usuário' });
  }

  return res.status(201).json({
    message: 'Usuário criado com sucesso',
    user: { id: user.id, username: user.username },
  });
}
