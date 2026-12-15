import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../models/user.js';
import { emailRegex } from '../utils/regex.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Card from '../models/card.js';

const getUsers = async (_req: Request, res: Response) => {
  const users = await User.find({});
  res.send(users);
};

const getUserById = async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.params._id))) {
    throw Object.assign(new Error('ID invalido'), {
      statusCode: 400,
    });
  }

  const user = await User.findById(req.params._id);
  if (!user) {
    throw Object.assign(new Error('No se encontro ningun usuario con ese id'), {
      statusCode: 404,
    });
  }
  res.send(user);
};

const createUser = async (req: Request, res: Response) => {
  if (!req.body) {
    throw Object.assign(new Error('No existe cuerpo en la petición'), {
      statusCode: 400,
    });
  }
  const { name, about, avatar, email, password } = req.body;

  if (!email || !password) {
    throw Object.assign(
      new Error('Los campos de email y contraseña son obligatorios'),
      {
        statusCode: 400,
      },
    );
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw Object.assign(new Error('Email y contraseña deben ser texto'), {
      statusCode: 400,
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!emailRegex.test(normalizedEmail)) {
    throw Object.assign(new Error('El email debe tener un formato valido'), {
      statusCode: 400,
    });
  }
  if (password.length < 8) {
    throw Object.assign(
      new Error('La contraseña tiene que tener almenos 8 caracteres'),
      {
        statusCode: 400,
      },
    );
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
    res.status(201).send({
      _id: user._id,
      email: user.email,
      name: user.name,
      about: user.about,
      avatar: user.avatar,
    });
  } catch (error: unknown) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return res.status(409).send({ message: 'Ese email ya está en uso' });
    }
    throw error;
  }
};

const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw Object.assign(
      new Error('El email y la contraseña son obligatorios'),
      {
        statusCode: 400,
      },
    );
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw Object.assign(
      new Error('El email y la contraseña deben tener un formato valido'),
      {
        statusCode: 400,
      },
    );
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    '+password',
  );
  if (!user) {
    throw Object.assign(new Error('Credenciales inválidas'), {
      statusCode: 400,
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw Object.assign(new Error('Credenciales inválidas'), {
      statusCode: 401,
    });
  }

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });

  res.status(200).send({
    token,
    _id: user._id,
    email: user.email,
    name: user.name,
  });
};

const getUserMe = async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.user?._id))) {
    throw Object.assign(new Error('ID invalido'), {
      statusCode: 400,
    });
  }

  const user = await User.findById(req.user?._id);
  if (!user) {
    throw Object.assign(new Error('No se encontró ningún usuario con ese id'), {
      statusCode: 404,
    });
  }
  res.send(user);
};

const updateUserMe = async (req: Request, res: Response) => {
  if (!req.user) {
    throw Object.assign(new Error('No autorizado'), { statusCode: 401 });
  }

  const { name, about } = req.body ?? {};
  if (!name || !about) {
    throw Object.assign(new Error('name y about son obligatorios'), {
      statusCode: 400,
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, about },
    { new: true, runValidators: true },
  );
  if (!user) {
    throw Object.assign(new Error('No se encontró ningún usuario con ese id'), {
      statusCode: 404,
    });
  }
  res.send(user);
};

const updateUserAvatarMe = async (req: Request, res: Response) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.user?._id))) {
    throw Object.assign(new Error('ID invalido'), {
      statusCode: 400,
    });
  }

  if (!req.user) {
    throw Object.assign(new Error('No autorizado'), { statusCode: 401 });
  }

  const { avatar } = req.body ?? {};
  if (!avatar) {
    throw Object.assign(new Error('avatar es obligatorio'), {
      statusCode: 400,
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar },
    { new: true, runValidators: true },
  );
  if (!user) {
    throw Object.assign(new Error('No se encontró ningún usuario con ese id'), {
      statusCode: 404,
    });
  }
  res.send(user);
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
