
import { prisma } from '@/config/prisma.js';
import { generateAccessToken } from '@/utils/jwt.js';
import { verifyPassword } from '@/utils/password.js';
import { Request, Response } from 'express';

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400)
    throw new Error("eamil or password is required")
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    res.status(401)
    throw new Error("Invalid cradentials")
  }


  const isPasswordValid = await verifyPassword(
    password,
    user.password
  );

  if (!isPasswordValid) {
    res.status(401)
    throw new Error("Invalid cradentials")
  }

  // Generate access token
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  const clientType = req.headers['x-client-type'];

  if (clientType === 'mobile') {
    return res.status(200).json({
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

  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 10 * 60 * 1000,
    path: '/'
  });

  return res.status(200).json({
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


type LoginResponse = {
  success: boolean;
  user: {
    accessToken: string | null;
    id: string;
    email: string;
    name: string | null;
    role: "ADMIN" | "USER"
  };
};