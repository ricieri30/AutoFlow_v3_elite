import { AuditModel } from '@autoflow/shared';
import { logger } from '../logger';

/** Grava uma entrada de auditoria. Nunca derruba o request se falhar. */
export async function audit(entry: {
  who?: string;
  action: string;
  entity?: string;
  detail?: string;
  ok?: boolean;
}): Promise<void> {
  try {
    await AuditModel.create({ ...entry, ok: entry.ok ?? true, at: new Date() });
  } catch (err) {
    logger.error({ err }, 'falha ao gravar audit');
  }
}
