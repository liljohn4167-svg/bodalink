import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'bodalink_super_secret_change_me';

export interface TokenPayload {
  id: string;
  role: 'client' | 'rider' | 'admin';
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, SECRET) as TokenPayload;
  } catch {
    return null;
  }
}
