import { z } from 'zod';

export const createDependencySchema = z.object({
  taskId: z.string().uuid('Invalid task ID'),
  dependsOnId: z.string().uuid('Invalid dependency task ID'),
});

export type CreateDependencyInput = z.infer<typeof createDependencySchema>;
