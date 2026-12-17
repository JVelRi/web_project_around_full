import { Router } from 'express';
import { usersRouter } from './users.js';
import { cardsRouter } from './cards.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.use('/users', auth, usersRouter);
router.use('/cards', auth, cardsRouter);

export default router;
