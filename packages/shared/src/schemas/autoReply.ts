import { z } from 'zod';
import { hhmm } from './common';

export const createAutoReplySchema = z.object({
  keyword: z.string().min(1),
  reply: z.string().min(1),
  targetPhone: z.string().default(''),
  targetName: z.string().default(''),
  startTime: hhmm.default('00:00'),
  endTime: hhmm.default('23:59'),
  active: z.boolean().default(true),
});
export const updateAutoReplySchema = createAutoReplySchema.partial();

export const testAutoReplySchema = z.object({
  keyword: z.string().min(1),
  message: z.string().min(1),
});

export type CreateAutoReplyInput = z.infer<typeof createAutoReplySchema>;
export type UpdateAutoReplyInput = z.infer<typeof updateAutoReplySchema>;
