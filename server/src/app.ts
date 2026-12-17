import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { logRequest } from './middleware/logger.js';
import router from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/error-handler.js';
import { registerLimiter, loginLimiter } from './middleware/limiter.js';
import { login, createUser } from './controllers/users.js';

const app = express();
const port = Number(process.env.PORT) || 3001;

app.set('trust proxy', 1);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(logRequest);

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { status: 'ok' },
    error: null,
  });
});
app.post('/signup', registerLimiter, createUser);
app.post('/signin', loginLimiter, login);
app.use(router);

app.use(notFoundHandler);
app.use(errorHandler);

mongoose
  .connect(process.env.MONGO_URI!, { maxPoolSize: 10 })
  .then(() => {
    console.warn('Conectado a MongoDB');
    app.listen(port, () => {
      console.warn(`Servidor ejecutándose en el puerto ${port}`);
    });
  })
  .catch((err) => console.error('Error de conexión', err));
