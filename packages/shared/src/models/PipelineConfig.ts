import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

/** Singleton: a aplicacao garante um unico documento (findOne/upsert). */
const pipelineConfigSchema = new Schema(
  {
    active: { type: Boolean, default: false },
    weeks: {
      type: [
        {
          week: { type: Number, required: true },
          templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
          dayOffset: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    renewalMessage: { type: String, default: '' },
  },
  { timestamps: true },
);

export type PipelineConfig = InferSchemaType<typeof pipelineConfigSchema>;
export type PipelineConfigDoc = HydratedDocument<PipelineConfig>;
export const PipelineConfigModel = model('PipelineConfig', pipelineConfigSchema);
