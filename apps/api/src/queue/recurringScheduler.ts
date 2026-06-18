import { Queue } from 'bullmq';
import { bullConnection, RECURRING_QUEUE } from './connection';
import type { RecurringDoc } from '@autoflow/shared';
import { logger } from '../logger';

/** Producer. O worker (Fase 5) consome esta fila. */
export const recurringQueue = new Queue(RECURRING_QUEUE, { connection: bullConnection });

/**
 * Contrato do blueprint: ao criar/editar/toggle, remove o repeatable antigo
 * e registra o novo. Retorna a nova chave (p/ salvar em bullRepeatKey).
 * Nunca deixa job orfao.
 */
export async function scheduleRecurring(rec: RecurringDoc): Promise<string | null> {
  await unscheduleRecurring(rec.bullRepeatKey);
  if (!rec.enabled) return null;

  const job = await recurringQueue.add(
    'send',
    { recurringId: String(rec._id), sessionId: rec.sessionId },
    {
      repeat: { pattern: rec.pattern, tz: rec.tz },
      removeOnComplete: 200,
      removeOnFail: 1000,
    },
  );
  const key = job.repeatJobKey ?? null;
  logger.info({ recurringId: String(rec._id), key }, 'recurring agendado');
  return key;
}

export async function unscheduleRecurring(key?: string | null): Promise<void> {
  if (!key) return;
  try {
    await recurringQueue.removeRepeatableByKey(key);
  } catch (err) {
    logger.warn({ err, key }, 'falha ao remover repeatable (pode ja nao existir)');
  }
}
