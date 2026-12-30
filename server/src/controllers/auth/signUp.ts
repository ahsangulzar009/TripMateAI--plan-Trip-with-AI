import { prisma } from '@/config/prisma.js';
import { generateAccessToken } from '@/utils/jwt.js';
import { hashPassword } from '@/utils/password.js';
import type { Request, Response } from 'express';

export async function signUp(req: Request, res: Response<SignUpResponse>) {
  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    res.status(400);
    throw new Error('Email, name or password is required');
  }

  // Check existing user
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    res.status(409);
    throw new Error('Email already registered');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword
    }
  });

  // Generate access token
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  const clientType = req.headers['x-client-type'];

  if (clientType === 'mobile') {
    return res.status(201).json({
      success: true,
      user: {
        accessToken,
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  }

  // Web: Set HTTP-only cookie
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 10 * 60 * 1000,
    path: '/'
  });

  return res.status(201).json({
    success: true,
    user: {
      accessToken: null,
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
}

export type SignUpResponse = {
  success: boolean;
  user: {
    accessToken: string | null;
    id: string;
    email: string;
    name: string | null;
    role: 'ADMIN' | 'USER';
  };
};