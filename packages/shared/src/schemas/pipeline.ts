import { z } from 'zod';
import { objectId } from './common';

export const createPipelineContactSchema = z.object({
  phoneE164: z.string().min(8),
  name: z.string().min(1),
});

export const pipelineConfigSchema = z.object({
  active: z.boolean().default(false),
  weeks: z
    .array(
      z.object({
        week: z.number().int().min(1),
        templateId: objectId,
        dayOffset: z.number().int().min(0).default(0),
      }),
    )
    .default([]),
  renewalMessage: z.string().default(''),
});

export type CreatePipelineContactInput = z.infer<typeof createPipelineContactSchema>;
export type PipelineConfigInput = z.infer<typeof pipelineConfigSchema>;
