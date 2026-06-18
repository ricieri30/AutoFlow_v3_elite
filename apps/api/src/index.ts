import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { UserModel } from '@autoflow/shared';
import { env } from './env';
import { logger } from './logger';
import { connectMongo, disconnectMongo } from './db';
import { redis } from './redis';
import { resolveJwtSecret } from './lib/secret';
import { setJwtSecret } from './lib/jwtSecret';
import { createApp } from './app';

/** Cria um admin no 1o boot. Se nao houver ADMIN_PASSWORD, gera e LOGA a senha. */
async function ensureAdmin(): Promise<void> {
  const count = await UserModel.estimatedDocumentCount();
  if (count > 0) return;
  const email = env.ADMIN_EMAIL ?? 'admin@autoflow.local';
  const generated = !env.ADMIN_PASSWORD;
  const password = env.ADMIN_PASSWORD ?? randomBytes(9).toString('base64url');
  const passwordHash = await bcrypt.hash(password, 12);
  await UserModel.create({ email, passwordHash, role: 'admin', active: true });
  if (generated) {
    logger.warn(`ADMIN criado -> email: ${email} | senha gerada: ${password}  (TROQUE apos logar)`);
  } else {
    logger.info({ email }, 'admin inicial criado');
  }
}

async function main(): Promise<void> {
  setJwtSecret(resolveJwtSecret());
  await connectMongo();
  await ensureAdmin();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`API ouvindo na porta ${env.PORT}`);
  });

  const shutdown = async (sig: string): Promise<void> => {
    logger.info({ sig }, 'encerrando...');
    server.close();
    await disconnectMongo();
    await redis.quit();
    process.exit(0);
  };
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

main().catch((err) => {
  logger.error({ err }, 'falha no boot da API');
  process.exit(1);
});
