import { login } from '@/controllers/auth/login.js';
import { signUp } from '@/controllers/auth/signUp.js';
import { Router } from 'express';


const authRouter = Router();

authRouter.post('/signup', signUp);
authRouter.post('/login', login);

export default authRouter;