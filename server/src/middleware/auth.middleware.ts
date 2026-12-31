
import { verifyAccessToken } from '@/utils/jwt.js';
import type { NextFunction, Request, Response } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: "ADMIN" | "USER";
      }
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : undefined;
  const cookieToken = req.cookies?.accessToken;

  const token = bearerToken ?? cookieToken;
  if (!token) {
    res.status(401);
    throw new Error('Not authenticated');
  }

  const decoded = verifyAccessToken(token);
  if (!decoded) {
    res.status(401)
    throw new Error('Invalid or expired token')
  }
  req.user = decoded

  next();
}


type Role = 'ADMIN' | 'USER';
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401);
      throw new Error('Not authenticated');
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403);
      throw new Error('Access denied');
    }

    next();
  };
}