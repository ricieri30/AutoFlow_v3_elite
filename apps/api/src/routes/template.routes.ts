import { Router } from 'express';
import { TemplateModel, createTemplateSchema, updateTemplateSchema } from '@autoflow/shared';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../lib/asyncHandler';
import { ApiError } from '../lib/ApiError';
import { audit } from '../lib/audit';

export const templateRouter = Router();

templateRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await TemplateModel.find().sort({ updatedAt: -1 }).lean();
    res.json({ items });
  }),
);

templateRouter.post(
  '/',
  validate(createTemplateSchema),
  asyncHandler(async (req, res) => {
    const tpl = await TemplateModel.create(req.body);
    await audit({ who: req.auth?.userId, action: 'create', entity: 'template', detail: tpl.name });
    res.status(201).json(tpl);
  }),
);

templateRouter.put(
  '/:id',
  validate(updateTemplateSchema),
  asyncHandler(async (req, res) => {
    const tpl = await TemplateModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!tpl) throw new ApiError(404, 'NOT_FOUND', 'template nao encontrado');
    await audit({ who: req.auth?.userId, action: 'update', entity: 'template', detail: tpl.name });
    res.json(tpl);
  }),
);

templateRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const tpl = await TemplateModel.findByIdAndDelete(req.params.id);
    if (!tpl) throw new ApiError(404, 'NOT_FOUND', 'template nao encontrado');
    await audit({ who: req.auth?.userId, action: 'delete', entity: 'template', detail: tpl.name });
    res.status(204).end();
  }),
);

templateRouter.post(
  '/:id/clone',
  asyncHandler(async (req, res) => {
    const src = await TemplateModel.findById(req.params.id).lean();
    if (!src) throw new ApiError(404, 'NOT_FOUND', 'template nao encontrado');
    const clone = await TemplateModel.create({
      name: `${src.name} (copia)`,
      body: src.body,
      vars: src.vars,
    });
    await audit({ who: req.auth?.userId, action: 'clone', entity: 'template', detail: clone.name });
    res.status(201).json(clone);
  }),
);
