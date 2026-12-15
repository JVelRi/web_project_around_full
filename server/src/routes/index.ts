import { Router } from 'express';
import { usersRouter } from './users.js';
import { cardsRouter } from './cards.js';
import { auth } from '../middleware/auth.js';
import { loginLimiter, registerLimiter } from '../middleware/limiter.js';
import { createUser, login } from '../controllers/users.js';

const router = Router();

// Rutas públicas (no requieren token)
router.post('/signup', registerLimiter, createUser);
router.post('/signin', loginLimiter, login);

// Rutas protegidas
router.use('/users', auth, usersRouter);
router.use('/cards', auth, cardsRouter);

export default router;
