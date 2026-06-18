import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../lib/ApiError';

type Source = 'body' | 'query' | 'params';

/** Valida e SUBSTITUI req[source] pelos dados ja parseados/coeridos. */
export const validate =
  (schema: ZodTypeAny, source: Source = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const detail = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      return next(new ApiError(422, 'VALIDATION_ERROR', detail));
    }
    // query/params podem ser somente-leitura em alguns setups; usa defineProperty
    Object.defineProperty(req, source, { value: result.data, writable: true, configurable: true });
    next();
  };
