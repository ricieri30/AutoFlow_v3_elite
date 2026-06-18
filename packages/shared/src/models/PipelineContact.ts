import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { PIPELINE_STATUSES } from '../constants';

const pipelineContactSchema = new Schema(
  {
    phoneE164: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    status: { type: String, enum: PIPELINE_STATUSES, default: 'onboarding' },
    currentWeek: { type: Number, default: 0 },
    weeksSent: { type: Number, default: 0 },
    onboardingBullJobId: { type: String, default: null },
    enteredAt: { type: Date, default: Date.now },
    renewedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type PipelineContact = InferSchemaType<typeof pipelineContactSchema>;
export type PipelineContactDoc = HydratedDocument<PipelineContact>;
export const PipelineContactModel = model('PipelineContact', pipelineContactSchema);
