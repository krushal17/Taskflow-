import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword } from '../src/utils/password';

describe('password utils', () => {
  it('should hash a password', async () => {
    const hash = await hashPassword('test123');
    expect(hash).toBeDefined();
    expect(hash).not.toBe('test123');
  });

  it('should verify correct password', async () => {
    const hash = await hashPassword('test123');
    const valid = await comparePassword('test123', hash);
    expect(valid).toBe(true);
  });

  it('should reject incorrect password', async () => {
    const hash = await hashPassword('test123');
    const valid = await comparePassword('wrong', hash);
    expect(valid).toBe(false);
  });
});
