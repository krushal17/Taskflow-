import { describe, it, expect } from 'vitest';
import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from '../src/utils/jwt';

describe('jwt utils', () => {
  const payload = { userId: 'test-id', role: 'USER', tokenVersion: 0 };

  it('should sign and verify access token', () => {
    const token = signAccessToken(payload);
    expect(token).toBeDefined();
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe('test-id');
    expect(decoded.role).toBe('USER');
  });

  it('should sign and verify refresh token', () => {
    const token = signRefreshToken(payload);
    expect(token).toBeDefined();
    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe('test-id');
  });

  it('should reject invalid access token', () => {
    expect(() => verifyAccessToken('invalid-token')).toThrow();
  });
});
