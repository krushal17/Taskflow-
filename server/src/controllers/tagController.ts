import { Response } from 'express';
import { prisma } from '../lib/prisma';
import type { AuthenticatedRequest } from '../middleware/authenticate';

export const list = async (_req: AuthenticatedRequest, res: Response) => {
  const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } });
  res.json(tags);
};

export const create = async (req: AuthenticatedRequest, res: Response) => {
  const { name, color } = req.body;
  const tag = await prisma.tag.create({ data: { name, color: color || '#3b82f6' } });
  res.status(201).json(tag);
};

export const remove = async (req: AuthenticatedRequest, res: Response) => {
  await prisma.tag.delete({ where: { id: req.params.id as string } });
  res.status(204).send();
};
