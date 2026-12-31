import { env } from '@/config/env.js';
import jwt from 'jsonwebtoken';


interface AccessTokenPayload {
  userId: string;
  email: string;
  role: "ADMIN" | "USER";
}

export function generateAccessToken(payload: AccessTokenPayload) {
  return jwt.sign(payload, env.jwtSecret!, {
    expiresIn: '7d'
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(
    token,
    env.jwtSecret!,
  ) as AccessTokenPayload
}
