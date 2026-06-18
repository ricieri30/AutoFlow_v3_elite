import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import { env } from './env';
import { logger } from './logger';
import { requestId } from './middleware/requestId';
import { apiRateLimit } from './middleware/rateLimit';
import { errorHandler, notFound } from './middleware/error';
import { healthRouter } from './routes/health.routes';
import { apiV1 } from './routes';

/** Cria o app Express (sem efeitos colaterais de conexao — testavel). */
export function createApp(): Express {
  const app = express();
  app.set('trust proxy', 1); // atras de proxy/nginx no compose

  app.use(requestId);
  app.use(pinoHttp({ logger, genReqId: (req) => (req as { id: string }).id }));
  app.use(helmet());
  app.use(
    cors({
      origin: env.WEB_ORIGIN === '*' ? true : env.WEB_ORIGIN.split(','),
      credentials: env.AUTH_STRATEGY === 'cookie',
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use(healthRouter); // /health (sem versao, p/ healthcheck do compose)
  app.use('/api/v1', apiRateLimit, apiV1);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
