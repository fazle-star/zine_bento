import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, signJwt, verifyJwt, verifyPassword } from './crypto.ts';

test('hashPassword and verifyPassword validate matching passwords and reject wrong ones', async () => {
  const { hash, salt } = await hashPassword('zine-secret-pass-2026');
  assert.equal(hash.length, 64);
  assert.equal(salt.length, 32);

  assert.equal(await verifyPassword('zine-secret-pass-2026', hash, salt), true);
  assert.equal(await verifyPassword('wrong-password', hash, salt), false);
});

test('signJwt and verifyJwt accept valid tokens and reject tampered or expired tokens', async () => {
  const token = await signJwt({ sub: 'user-123', username: 'kiran' }, 3600);
  const verified = await verifyJwt(token);
  assert.ok(verified);
  assert.equal(verified.sub, 'user-123');
  assert.equal(verified.username, 'kiran');

  const parts = token.split('.');
  const tamperedPayload = Buffer.from(
    JSON.stringify({ sub: 'admin', username: 'admin', iat: 1, exp: 9999999999 })
  ).toString('base64url');
  const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;
  assert.equal(await verifyJwt(tamperedToken), null);

  const expiredToken = await signJwt({ sub: 'user-123', username: 'kiran' }, -10);
  assert.equal(await verifyJwt(expiredToken), null);
});
