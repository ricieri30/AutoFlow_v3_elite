import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.string().default('production'),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().min(1),
  REDIS_URL: z.string().min(1),
  // Opcional: se ausente, e gerado e persistido em /data (ver lib/secret.ts).
  JWT_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().default('12h'),
  WEB_ORIGIN: z.string().default('*'),
  AUTH_STRATEGY: z.enum(['bearer', 'cookie']).default('bearer'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  RATE_LIMIT_MAX: z.coerce.number().default(120),
  LOG_LEVEL: z.string().default('info'),
  // Opcional: se ausente no 1o boot, senha e gerada e logada.
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(6).optional(),
  WA_GATEWAY_URL: z.string().optional(),
  WA_GATEWAY_TOKEN: z.string().optional(),
  // Diretorio persistente (volume) p/ segredo gerado.
  DATA_DIR: z.string().default('/data'),
});

export const env = envSchema.parse(process.env);
export type Env = typeof env;
