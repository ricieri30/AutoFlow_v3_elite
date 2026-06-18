import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const templateSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    vars: { type: [String], default: [] }, // nomes das variaveis em {{var}}
  },
  { timestamps: true },
);

export type Template = InferSchemaType<typeof templateSchema>;
export type TemplateDoc = HydratedDocument<Template>;
export const TemplateModel = model('Template', templateSchema);
