import { z } from 'zod';
import { RECURRING_TARGET_TYPES, DEFAULT_TZ } from '../constants';
import { objectId, hhmm } from './common';

export const createRecurringSchema = z.object({
  name: z.string().min(1),
  enabled: z.boolean().default(true),
  targetType: z.enum(RECURRING_TARGET_TYPES),
  targetValue: z.string().min(1),
  templateId: objectId,
  pattern: z.string().min(1), // cron
  tz: z.string().default(DEFAULT_TZ),
  throttlePerMinute: z.number().int().positive().default(10),
  quietHours: z
    .object({ start: hhmm, end: hhmm })
    .default({ start: '22:00', end: '07:00' }),
  sessionId: z.string().default('default'),
});
export const updateRecurringSchema = createRecurringSchema.partial();

export type CreateRecurringInput = z.infer<typeof createRecurringSchema>;
export type UpdateRecurringInput = z.infer<typeof updateRecurringSchema>;
