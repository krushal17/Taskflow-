import { prisma } from '../lib/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';

async function registerUser(name: string, email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, 'Email already registered', 'EMAIL_EXISTS');
  }

  const hashedPassword = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
    select: { id: true, email: true, name: true, role: true, tokenVersion: true, createdAt: true, updatedAt: true },
  });

  const accessToken = signAccessToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });
  const refreshToken = signRefreshToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });

  return { user, accessToken, refreshToken };
}

async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const { password: _, ...userWithoutPassword } = user;

  const accessToken = signAccessToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });
  const refreshToken = signRefreshToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });

  return { user: userWithoutPassword, accessToken, refreshToken };
}

async function refreshUserToken(token: string) {
  try {
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, tokenVersion: true },
    });

    if (!user) {
      throw new AppError(401, 'User not found', 'USER_NOT_FOUND');
    }

    if (payload.tokenVersion !== user.tokenVersion) {
      throw new AppError(401, 'Session expired, please log in again', 'SESSION_EXPIRED');
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });
    const newRefreshToken = signRefreshToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion });
    return { accessToken, refreshToken: newRefreshToken };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  }
}

async function logoutUser(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { tokenVersion: { increment: 1 } },
  });
}

async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  });

  if (!user) {
    throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
  }

  return { user };
}

export const authService = {
  register: registerUser,
  login: loginUser,
  refreshToken: refreshUserToken,
  logout: logoutUser,
  getCurrentUser,
};
