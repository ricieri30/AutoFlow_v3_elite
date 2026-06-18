import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { env } from '../env';
import { logger } from '../logger';

/**
 * Ordem: JWT_SECRET do ambiente (se >= 16 chars) -> arquivo persistido no
 * volume -> gera um novo e persiste. Garante deploy zero-config e tokens
 * estaveis entre restarts.
 */
export function resolveJwtSecret(): string {
  if (env.JWT_SECRET && env.JWT_SECRET.length >= 16) {
    return env.JWT_SECRET;
  }
  const file = join(env.DATA_DIR, 'jwt.secret');
  try {
    if (existsSync(file)) {
      const persisted = readFileSync(file, 'utf8').trim();
      if (persisted.length >= 16) return persisted;
    }
    mkdirSync(env.DATA_DIR, { recursive: true });
    const generated = randomBytes(48).toString('hex');
    writeFileSync(file, generated, { mode: 0o600 });
    logger.warn(`JWT_SECRET ausente: gerado e persistido em ${file}`);
    return generated;
  } catch (err) {
    logger.error({ err }, 'nao foi possivel persistir o segredo; usando efemero');
    return randomBytes(48).toString('hex');
  }
}
