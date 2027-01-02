import { prisma } from '@/config/prisma.js';
import type { Request, Response } from 'express';

export async function getCurrentUser(req: Request, res: Response<CurrentUserResponse>) {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authenticated');
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      tripCoins: true
    }
  });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  return res.status(200).json({ success: true, user });
}

type CurrentUserResponse = {
  success: boolean,
  user: {
    id: string;
    email: string;
    name: string | null;
    role: "ADMIN" | "USER";
    tripCoins: number
  }
};