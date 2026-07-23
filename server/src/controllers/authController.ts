import { Response } from 'express';
import { authService } from '../services/authService';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { RegisterInput, LoginInput } from '../validators/auth';

export const register = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const login = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const refresh = async (req: AuthenticatedRequest, res: Response) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    res.status(401).json({ error: { code: 'NO_REFRESH_TOKEN', message: 'No refresh token provided' } });
    return;
  }

  const result = await authService.refreshToken(token);
  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(200).json({ accessToken: result.accessToken });
};

export const logout = async (req: AuthenticatedRequest, res: Response) => {
  if (req.userId) await authService.logout(req.userId);
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  res.status(204).send();
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  const result = await authService.getCurrentUser(req.userId!);
  res.status(200).json(result);
};
