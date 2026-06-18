import IORedis from 'ioredis';
import { env } from './env';

/** Conexao geral (cache, rate-limit). BullMQ usa a sua propria (queue/connection.ts). */
export const redis = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });
