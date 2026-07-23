import { z } from 'zod';

export const batchStatusSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, 'ids must be a non-empty array'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
});

export const batchDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, 'ids must be a non-empty array'),
});

export const reorderSchema = z.object({
  orders: z.array(z.object({
    id: z.string().uuid(),
    sortOrder: z.number().int(),
  })).min(1, 'orders must be a non-empty array'),
});

export type BatchStatusInput = z.infer<typeof batchStatusSchema>;
export type BatchDeleteInput = z.infer<typeof batchDeleteSchema>;
export type ReorderInput = z.infer<typeof reorderSchema>;
