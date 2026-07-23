import { z } from 'zod';

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Content is required').max(2000, 'Content too long'),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
