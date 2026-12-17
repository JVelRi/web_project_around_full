import type { Types } from 'mongoose';

// Forma mínima que necesitan los serializadores. Es estructural, así que
// funciona con el documento de Mongoose sin depender de cómo se tipó el modelo.
type UserLike = {
  _id: Types.ObjectId;
  name?: string | null;
  about?: string | null;
  avatar?: string | null;
  email: string;
};

// Lo que puede ver cualquiera
export const toPublicUser = (user: UserLike) => ({
  _id: user._id,
  name: user.name,
  about: user.about,
  avatar: user.avatar,
});

// Lo que ve solo su dueño (incluye el correo)
export const toOwnUser = (user: UserLike) => ({
  ...toPublicUser(user),
  email: user.email,
});

// Decide según quién pregunta
export const toUserFor = (user: UserLike, requesterId?: string) =>
  user._id.toString() === requesterId ? toOwnUser(user) : toPublicUser(user);
