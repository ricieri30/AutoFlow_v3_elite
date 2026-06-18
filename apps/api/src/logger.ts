import { pino } from 'pino';
import { env } from './env';

export const logger = pino({
  level: env.LOG_LEVEL,
  // NUNCA logar telefones/conteudo de mensagem em texto claro
  redact: { paths: ['req.body.password', 'reply', 'body', 'targetValue'], remove: true },
});
