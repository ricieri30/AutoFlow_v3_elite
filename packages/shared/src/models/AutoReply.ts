import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const autoReplySchema = new Schema(
  {
    keyword: { type: String, required: true, trim: true },
    reply: { type: String, required: true },
    targetPhone: { type: String, default: '' },
    targetName: { type: String, default: '' },
    startTime: { type: String, default: '00:00' }, // janela "HH:mm"
    endTime: { type: String, default: '23:59' },
    active: { type: Boolean, default: true },
    createdBy: { type: String, default: '' },
  },
  { timestamps: true },
);

autoReplySchema.index({ keyword: 1, active: 1 });

export type AutoReply = InferSchemaType<typeof autoReplySchema>;
export type AutoReplyDoc = HydratedDocument<AutoReply>;
export const AutoReplyModel = model('AutoReply', autoReplySchema);
