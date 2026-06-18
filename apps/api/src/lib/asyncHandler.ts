import type { Request, Response, NextFunction, RequestHandler } from 'express';

/** Encaminha erros de handlers async pro error handler central. */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
