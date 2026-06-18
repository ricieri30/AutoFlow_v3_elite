import type { ConnectionOptions } from 'bullmq';
import { env } from '../env';

/**
 * Opcoes de conexao do BullMQ. Passamos opcoes (nao uma instancia) para o
 * BullMQ gerenciar seu proprio client e evitar conflito entre a copia de
 * ioredis do projeto e a embutida no BullMQ.
 */
const u = new URL(env.REDIS_URL);
export const bullConnection: ConnectionOptions = {
  host: u.hostname,
  port: Number(u.port || 6379),
  ...(u.password ? { password: u.password } : {}),
  maxRetriesPerRequest: null,
};

export const RECURRING_QUEUE = 'recurring-sends';
