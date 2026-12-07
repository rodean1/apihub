import { createHmac, timingSafeEqual } from 'node:crypto';

export const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

/** `sub` is the user's public UUID: the payload is only base64, so anyone holding a token can read it. */
type TokenPayload = { sub: string; exp: number };

const sign = (data: string, secret: string) => createHmac('sha256', secret).update(data).digest('base64url');

/** A stateless session token: base64url(JSON payload) + "." + HMAC-SHA256 signature. */
export function createToken(userUuid: string, secret: string, now = Date.now()): string {
  const payload: TokenPayload = { sub: userUuid, exp: Math.floor(now / 1000) + TOKEN_TTL_SECONDS };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${data}.${sign(data, secret)}`;
}

/** Returns the UUID of the user a valid, unexpired token belongs to, or null. */
export function verifyToken(token: string, secret: string, now = Date.now()): string | null {
  const [data, signature, extra] = token.split('.');
  if (!data || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(data, secret));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as Partial<TokenPayload>;
    if (typeof payload.sub !== 'string' || typeof payload.exp !== 'number') return null;
    if (payload.exp <= now / 1000) return null;
    return payload.sub;
  } catch {
    return null;
  }
}
