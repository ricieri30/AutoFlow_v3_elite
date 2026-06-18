import { Router } from 'express';
import {
  RecurringModel,
  TemplateModel,
  createRecurringSchema,
  updateRecurringSchema,
} from '@autoflow/shared';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../lib/asyncHandler';
import { ApiError } from '../lib/ApiError';
import { audit } from '../lib/audit';
import { scheduleRecurring, unscheduleRecurring } from '../queue/recurringScheduler';

export const recurringRouter = Router();

async function assertTemplateExists(templateId: string): Promise<void> {
  const exists = await TemplateModel.exists({ _id: templateId });
  if (!exists) throw new ApiError(422, 'TEMPLATE_NOT_FOUND', 'templateId nao existe');
}

recurringRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await RecurringModel.find().sort({ updatedAt: -1 }).lean();
    res.json({ items });
  }),
);

recurringRouter.post(
  '/',
  validate(createRecurringSchema),
  asyncHandler(async (req, res) => {
    await assertTemplateExists(req.body.templateId);
    const rec = await RecurringModel.create(req.body);
    rec.bullRepeatKey = await scheduleRecurring(rec);
    await rec.save();
    await audit({ who: req.auth?.userId, action: 'create', entity: 'recurring', detail: rec.name });
    res.status(201).json(rec);
  }),
);

recurringRouter.put(
  '/:id',
  validate(updateRecurringSchema),
  asyncHandler(async (req, res) => {
    if (req.body.templateId) await assertTemplateExists(req.body.templateId);
    const rec = await RecurringModel.findById(req.params.id);
    if (!rec) throw new ApiError(404, 'NOT_FOUND', 'automacao nao encontrada');
    rec.set(req.body);
    // reprograma o repeatable (remove o antigo, registra o novo)
    rec.bullRepeatKey = await scheduleRecurring(rec);
    await rec.save();
    await audit({ who: req.auth?.userId, action: 'update', entity: 'recurring', detail: rec.name });
    res.json(rec);
  }),
);

recurringRouter.post(
  '/:id/toggle',
  asyncHandler(async (req, res) => {
    const rec = await RecurringModel.findById(req.params.id);
    if (!rec) throw new ApiError(404, 'NOT_FOUND', 'automacao nao encontrada');
    rec.enabled = !rec.enabled;
    rec.bullRepeatKey = await scheduleRecurring(rec); // se enabled=false, desagenda
    await rec.save();
    await audit({
      who: req.auth?.userId,
      action: rec.enabled ? 'resume' : 'pause',
      entity: 'recurring',
      detail: rec.name,
    });
    res.json(rec);
  }),
);

recurringRouter.post(
  '/:id/clone',
  asyncHandler(async (req, res) => {
    const src = await RecurringModel.findById(req.params.id).lean();
    if (!src) throw new ApiError(404, 'NOT_FOUND', 'automacao nao encontrada');
    const { _id, createdAt, updatedAt, bullRepeatKey, lastRunSlot, ...rest } = src;
    const clone = await RecurringModel.create({
      ...rest,
      name: `${src.name} (copia)`,
      enabled: false, // clone nasce pausado por seguranca
      bullRepeatKey: null,
      lastRunSlot: null,
    });
    await audit({ who: req.auth?.userId, action: 'clone', entity: 'recurring', detail: clone.name });
    res.status(201).json(clone);
  }),
);

recurringRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const rec = await RecurringModel.findByIdAndDelete(req.params.id);
    if (!rec) throw new ApiError(404, 'NOT_FOUND', 'automacao nao encontrada');
    await unscheduleRecurring(rec.bullRepeatKey); // nao deixa job orfao
    await audit({ who: req.auth?.userId, action: 'delete', entity: 'recurring', detail: rec.name });
    res.status(204).end();
  }),
);
