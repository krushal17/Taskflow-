import { Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthRequest } from '../middleware/authenticate';
import type { RegisterInput, LoginInput } from '../validators/auth';

export const register = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const { name, email, password } = req.body as RegisterInput;
  const result = await authService.register(name, email, password);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({
    user: result.user,
    accessToken: result.accessToken,
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const { email, password } = req.body as LoginInput;
  const result = await authService.login(email, password);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    user: result.user,
    accessToken: result.accessToken,
  });
});

export const refresh = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    res.status(401).json({ error: { code: 'NO_REFRESH_TOKEN', message: 'No refresh token provided' } });
    return;
  }

  const result = await authService.refreshToken(token);
  res.status(200).json(result);
});

export const logout = asyncHandler(async (_req: AuthRequest, res: Response, _next: NextFunction) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  res.status(204).send();
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const result = await authService.getCurrentUser(req.userId!);
  res.status(200).json(result);
});
