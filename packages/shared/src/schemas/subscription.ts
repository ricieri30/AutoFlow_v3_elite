import { z } from 'zod';

export const createSubscriptionSchema = z.object({
  contactPhone: z.string().min(8),
  plan: z.string().default(''),
  startsAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date(),
});
export const updateSubscriptionSchema = createSubscriptionSchema.partial();

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
