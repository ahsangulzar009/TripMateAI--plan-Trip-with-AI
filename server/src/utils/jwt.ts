import { env } from '@/config/env.js';
import jwt from 'jsonwebtoken';


interface AccessTokenPayload {
  userId: string;
  email: string;
  role: string;
}

export function generateAccessToken(payload: AccessTokenPayload) {
  return jwt.sign(payload, env.jwtSecret!, {
    expiresIn: '7d'
  });
}