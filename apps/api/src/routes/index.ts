import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { authRouter } from './auth.routes';
import { templateRouter } from './template.routes';
import { recurringRouter } from './recurring.routes';

/** Tudo sob /api/v1. Auth publico; o resto exige Bearer. */
export const apiV1 = Router();

apiV1.use('/auth', authRouter);
apiV1.use('/templates', requireAuth, templateRouter);
apiV1.use('/recurring', requireAuth, recurringRouter);
