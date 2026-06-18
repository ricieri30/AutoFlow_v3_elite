import { z } from 'zod';

/** ObjectId de 24 hex. */
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'ObjectId invalido');

/** Hora no formato "HH:mm". */
export const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'use HH:mm');

/** Query de paginacao (?page=&limit=). */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PaginationQuery = z.infer<typeof paginationSchema>;
