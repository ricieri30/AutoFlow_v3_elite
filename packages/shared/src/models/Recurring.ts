import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { RECURRING_TARGET_TYPES, DEFAULT_TZ } from '../constants';

const recurringSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    targetType: { type: String, enum: RECURRING_TARGET_TYPES, required: true },
    targetValue: { type: String, required: true }, // ex: "5511999999999"
    templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true },
    pattern: { type: String, required: true }, // cron, ex: "0 9 * * *"
    tz: { type: String, default: DEFAULT_TZ },
    throttlePerMinute: { type: Number, default: 10, min: 1 },
    quietHours: {
      start: { type: String, default: '22:00' },
      end: { type: String, default: '07:00' },
    },
    // --- idempotencia (nao existia no original) ---
    lastRunSlot: { type: String, default: null }, // "YYYY-MM-DDTHH:mm"
    bullRepeatKey: { type: String, default: null },
    // --- preparo p/ multi-numero futuro (session-addressable) ---
    sessionId: { type: String, default: 'default' },
  },
  { timestamps: true },
);

recurringSchema.index({ enabled: 1 });
recurringSchema.index({ templateId: 1 });

export type Recurring = InferSchemaType<typeof recurringSchema>;
export type RecurringDoc = HydratedDocument<Recurring>;
export const RecurringModel = model('Recurring', recurringSchema);
