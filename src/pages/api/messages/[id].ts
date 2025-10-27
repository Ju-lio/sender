import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { updateMessage, deleteMessage } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const session = await getServerSession(req, res, authOptions);

  if (!session || !session.user) {
    return res.status(401).json({ message: 'Não autenticado' });
  }

  const userId = parseInt(session.user.id);
  const messageId = parseInt(req.query.id as string);

  if (isNaN(messageId)) {
    return res.status(400).json({ message: 'ID inválido' });
  }

  if (req.method === 'PUT') {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Conteúdo não pode ser vazio' });
    }

    const message = updateMessage(messageId, userId, content.trim());

    if (!message) {
      return res.status(404).json({ message: 'Mensagem não encontrada' });
    }

    return res.status(200).json(message);
  }

  if (req.method === 'DELETE') {
    const success = deleteMessage(messageId, userId);

    if (!success) {
      return res.status(404).json({ message: 'Mensagem não encontrada' });
    }

    return res.status(200).json({ message: 'Mensagem deletada com sucesso' });
  }

  return res.status(405).json({ message: 'Método não permitido' });
}
