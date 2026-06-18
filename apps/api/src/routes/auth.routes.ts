import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { UserModel, loginSchema } from '@autoflow/shared';
import { validate } from '../middleware/validate';
import { loginRateLimit } from '../middleware/rateLimit';
import { asyncHandler } from '../lib/asyncHandler';
import { signToken } from '../lib/jwt';
import { ApiError } from '../lib/ApiError';
import { audit } from '../lib/audit';

export const authRouter = Router();

authRouter.post(
  '/login',
  loginRateLimit,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email: string; password: string };
    const user = await UserModel.findOne({ email, active: true });
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) {
      await audit({ who: email, action: 'login', entity: 'auth', ok: false });
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'email ou senha invalidos');
    }
    const token = signToken({ sub: String(user._id), role: user.role });
    await audit({ who: email, action: 'login', entity: 'auth', ok: true });
    res.json({ token });
  }),
);
