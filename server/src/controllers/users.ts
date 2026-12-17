import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import Card from '../models/card.js';
import { emailRegex } from '../utils/regex.js';
import { httpError } from '../utils/httpError.js';
import { toOwnUser, toUserFor } from '../utils/serializers.js';

const getUsers = async (req: Request, res: Response) => {
  const users = await User.find({});
  res.send(users.map((user) => toUserFor(user, req.user?._id)));
};

const getUserById = async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.params._id))) {
    throw httpError('ID inválido', 400);
  }

  const user = await User.findById(String(req.params._id));
  if (!user) {
    throw httpError('No se encontró ningún usuario con ese id', 404);
  }
  res.send(toUserFor(user, req.user?._id));
};

const createUser = async (req: Request, res: Response) => {
  if (!req.body) {
    throw httpError('No existe cuerpo en la petición', 400);
  }
  const { name, about, avatar, email, password } = req.body;

  if (!email || !password) {
    throw httpError('Los campos de email y contraseña son obligatorios', 400);
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError('Email y contraseña deben ser texto', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!emailRegex.test(normalizedEmail)) {
    throw httpError('El email debe tener un formato válido', 400);
  }
  if (password.length < 8) {
    throw httpError('La contraseña tiene que tener al menos 8 caracteres', 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({
      name,
      about,
      avatar,
      email: normalizedEmail,
      password: hashedPassword,
    });

    await Card.create({
      name: '¡Bienvenido!',
      link: 'https://fastly.picsum.photos/id/970/600/300.jpg?hmac=HwjNjqrckNalnnf8VBiOegEjXcG3qRJpPGNryUfeTdo',
      owner: user._id,
      likes: [],
    });

    res.status(201).send(toOwnUser(user));
  } catch (error: unknown) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      throw httpError('Ese email ya está en uso', 409);
    }
    throw error;
  }
};

const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    throw httpError('El email y la contraseña son obligatorios', 400);
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError('El email y la contraseña deben ser texto', 400);
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError('Credenciales inválidas', 401);
  }

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });

  res.status(200).send({ token, ...toOwnUser(user) });
};

const getUserMe = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw httpError('No se encontró ningún usuario con ese id', 404);
  }
  res.send(toOwnUser(user));
};

const updateUserMe = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }

  const { name, about } = req.body ?? {};
  if (!name || !about) {
    throw httpError('name y about son obligatorios', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, about },
    { new: true, runValidators: true },
  );
  if (!user) {
    throw httpError('No se encontró ningún usuario con ese id', 404);
  }
  res.send(toOwnUser(user));
};

const updateUserAvatarMe = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }

  const { avatar } = req.body ?? {};
  if (!avatar) {
    throw httpError('avatar es obligatorio', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar },
    { new: true, runValidators: true },
  );
  if (!user) {
    throw httpError('No se encontró ningún usuario con ese id', 404);
  }
  res.send(toOwnUser(user));
};

export {
  getUsers,
  getUserById,
  createUser,
  getUserMe,
  updateUserMe,
  updateUserAvatarMe,
  login,
};
