import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { deleteTopic } from '@/lib/db';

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

  if (req.method === 'DELETE') {
    const success = deleteTopic(topicId, userId);

    if (!success) {
      return res.status(404).json({ message: 'Tópico não encontrado' });
    }

    return res.status(200).json({ message: 'Tópico deletado com sucesso' });
  }

  return res.status(405).json({ message: 'Método não permitido' });
}
