import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { createMessage, getMessagesByUserId } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const session = await getServerSession(req, res, authOptions);

  if (!session || !session.user) {
    return res.status(401).json({ message: 'Não autenticado' });
  }

  const userId = parseInt(session.user.id);

  if (req.method === 'GET') {
    const messages = getMessagesByUserId(userId);
    return res.status(200).json(messages);
  }

  if (req.method === 'POST') {
    const { content, topicId } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Conteúdo não pode ser vazio' });
    }

    const message = createMessage(userId, content.trim(), topicId);
    return res.status(201).json(message);
  }

  return res.status(405).json({ message: 'Método não permitido' });
}
