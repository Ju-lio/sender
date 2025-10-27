import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { createTopic, getTopicsByUserId } from '@/lib/db';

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
    const topics = getTopicsByUserId(userId);
    return res.status(200).json(topics);
  }

  if (req.method === 'POST') {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Nome não pode ser vazio' });
    }

    const topic = createTopic(userId, name.trim());
    return res.status(201).json(topic);
  }

  return res.status(405).json({ message: 'Método não permitido' });
}
