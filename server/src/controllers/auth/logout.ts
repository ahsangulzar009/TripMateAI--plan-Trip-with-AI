import type { Request, Response } from 'express';

export function logout(_req: Request, res: Response) {
  res.clearCookie('accessToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/'
  });

  return res.status(200).json({
    success: true
  });
}