import { Router } from 'express';
import mongoose from 'mongoose';
import { redis } from '../redis';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  const mongoOk = mongoose.connection.readyState === 1;
  let redisOk = false;
  try {
    redisOk = (await redis.ping()) === 'PONG';
  } catch {
    redisOk = false;
  }
  const ok = mongoOk && redisOk;
  res.status(ok ? 200 : 503).json({ ok, mongo: mongoOk, redis: redisOk });
});
