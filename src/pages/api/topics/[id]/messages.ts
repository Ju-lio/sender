import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { getMessagesByTopicId } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const session = await getServerSession(req, res, authOptions);

  if (!session || !session.user) {
    return res.status(401).json({ message: 'Não autenticado' });
  }

  const userId = parseInt(session.user.id);
  const topicId = parseInt(req.query.id as string);

  if (isNaN(topicId)) {
    return res.status(400).json({ message: 'ID inválido' });
  }

  if (req.method === 'GET') {
    const messages = getMessagesByTopicId(topicId, userId);
    return res.status(200).json(messages);
  }

  return res.status(405).json({ message: 'Método não permitido' });
}
