import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Card from '../models/card.js';
import { httpError } from '../utils/httpError.js';

const findOwnedCard = async (id: unknown, userId: string, action: string) => {
  if (!mongoose.Types.ObjectId.isValid(String(id))) {
    throw httpError('ID inválido', 400);
  }

  const card = await Card.findById(String(id));
  if (!card) {
    throw httpError('No se encontró ninguna tarjeta con ese id', 404);
  }

  if (card.owner.toString() !== userId) {
    throw httpError(`No puedes ${action} una tarjeta que no es tuya`, 403);
  }

  return card;
};

const getCards = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }
  const userId = req.user._id;

  const cards = await Card.find({ owner: userId }).sort({ createdAt: -1 });

  res.send(
    cards.map((card) => ({
      ...card.toObject(),
      isLiked: card.likes.some((id) => id.toString() === userId),
    })),
  );
};

const createCard = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }
  if (!req.body) {
    throw httpError('No existe cuerpo en la petición', 400);
  }
  const userId = req.user._id;

  const card = await Card.create({
    name: req.body.name,
    link: req.body.link,
    owner: userId,
  });

  res.status(201).send({
    ...card.toObject(),
    isLiked: card.likes.some((id) => id.toString() === userId),
  });
};

const deleteCard = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }
  const userId = req.user._id;

  const card = await findOwnedCard(req.params.id, userId, 'eliminar');

  await card.deleteOne();

  res.send({
    ...card.toObject(),
    isLiked: card.likes.some((id) => id.toString() === userId),
  });
};

const likeCard = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }
  const userId = req.user._id;

  await findOwnedCard(req.params.id, userId, 'modificar');

  const card = await Card.findByIdAndUpdate(
    String(req.params.id),
    { $addToSet: { likes: userId } },
    { new: true },
  );
  if (!card) {
    throw httpError('No se encontró ninguna tarjeta con ese id', 404);
  }

  res.send({
    ...card.toObject(),
    isLiked: card.likes.some((id) => id.toString() === userId),
  });
};

const dislikeCard = async (req: Request, res: Response) => {
  if (!req.user) {
    throw httpError('No autorizado', 401);
  }
  const userId = req.user._id;

  await findOwnedCard(req.params.id, userId, 'modificar');

  const card = await Card.findByIdAndUpdate(
    String(req.params.id),
    { $pull: { likes: userId } },
    { new: true },
  );
  if (!card) {
    throw httpError('No se encontró ninguna tarjeta con ese id', 404);
  }

  res.send({
    ...card.toObject(),
    isLiked: card.likes.some((id) => id.toString() === userId),
  });
};

export { getCards, createCard, deleteCard, likeCard, dislikeCard };
