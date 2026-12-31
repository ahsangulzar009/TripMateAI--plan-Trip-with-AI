import { getCurrentUser } from '@/controllers/auth/getCurrentUser.js';
import { login } from '@/controllers/auth/login.js';
import { logout } from '@/controllers/auth/logout.js';
import { signUp } from '@/controllers/auth/signUp.js';
import { authenticate } from '@/middleware/auth.middleware.js';
import { Router } from 'express';


const authRouter = Router();

authRouter.post('/signup', signUp);
authRouter.post('/login', login);
authRouter.get('/me', authenticate, getCurrentUser);
authRouter.post('/logout', logout);

export default authRouter;