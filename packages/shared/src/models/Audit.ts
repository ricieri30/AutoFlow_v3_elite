import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { AUDIT_TTL_SECONDS } from '../constants';

const auditSchema = new Schema(
  {
    who: { type: String, default: '' },
    action: { type: String, required: true },
    entity: { type: String, default: '' },
    detail: { type: String, default: '' },
    ok: { type: Boolean, default: true },
    at: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

auditSchema.index({ at: -1 }); // consulta recente-primeiro
auditSchema.index({ at: 1 }, { expireAfterSeconds: AUDIT_TTL_SECONDS }); // TTL 180d

export type Audit = InferSchemaType<typeof auditSchema>;
export type AuditDoc = HydratedDocument<Audit>;
export const AuditModel = model('Audit', auditSchema);
