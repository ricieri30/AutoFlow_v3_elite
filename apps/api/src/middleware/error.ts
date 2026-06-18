import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../lib/ApiError';
import type { ApiErrorBody } from '@autoflow/shared';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const requestId = String(req.id);
  if (err instanceof ApiError) {
    const body: ApiErrorBody = { error: err.message, code: err.code, requestId };
    res.status(err.status).json(body);
    return;
  }
  req.log?.error({ err }, 'erro nao tratado');
  const body: ApiErrorBody = { error: 'Erro interno', code: 'INTERNAL', requestId };
  res.status(500).json(body);
}

export function notFound(req: Request, res: Response): void {
  const body: ApiErrorBody = { error: 'Rota nao encontrada', code: 'NOT_FOUND', requestId: String(req.id) };
  res.status(404).json(body);
}
