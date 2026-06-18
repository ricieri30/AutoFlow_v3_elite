import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { SEND_STATUSES } from '../constants';

/**
 * Log por mensagem enviada. Adicao ao blueprint: resolve "os envios estao
 * sendo registrados?" e da rastreio de status p/ reputacao do numero.
 * idempotencyKey unico (sparse) reforca a deduplicacao no nivel de dados.
 */
const sendLogSchema = new Schema(
  {
    sessionId: { type: String, default: 'default' },
    to: { type: String, required: true }, // E164
    recurringId: { type: Schema.Types.ObjectId, ref: 'Recurring', default: null },
    templateId: { type: Schema.Types.ObjectId, ref: 'Template', default: null },
    slot: { type: String, default: null }, // "YYYY-MM-DDTHH:mm"
    idempotencyKey: { type: String, default: null },
    status: { type: String, enum: SEND_STATUSES, default: 'queued' },
    error: { type: String, default: null },
    providerMessageId: { type: String, default: null },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true },
);

sendLogSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
sendLogSchema.index({ status: 1 });
sendLogSchema.index({ createdAt: -1 });

export type SendLog = InferSchemaType<typeof sendLogSchema>;
export type SendLogDoc = HydratedDocument<SendLog>;
export const SendLogModel = model('SendLog', sendLogSchema);
