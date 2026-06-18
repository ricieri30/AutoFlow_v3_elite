import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../lib/ApiError';
import { verifyToken } from '../lib/jwt';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'UNAUTHENTICATED', 'token ausente'));
  }
  try {
    const payload = verifyToken(token);
    req.auth = { userId: payload.sub, role: payload.role };
    next();
  } catch {
    next(new ApiError(401, 'INVALID_TOKEN', 'token invalido ou expirado'));
  }
}

export const requireRole =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return next(new ApiError(403, 'FORBIDDEN', 'permissao insuficiente'));
    }
    next();
  };
