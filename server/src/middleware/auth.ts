import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';

interface TokenPayload extends JwtPayload {
  _id: string;
}

export const auth = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw Object.assign(new Error('Se requiere un token de autorización'), {
      statusCode: 401,
    });
  }

  const token = authHeader.slice(7); // quita "Bearer "

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
    req.user = decoded;
    next();
  } catch {
    throw Object.assign(new Error('Token inválido o expirado'), {
      statusCode: 401,
    });
  }
};
