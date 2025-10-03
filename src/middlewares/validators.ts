// src/middlewares/validators.ts

import { Request, Response, NextFunction } from 'express';
import { ApiError } from '@/utils/errors';

/**
 * Middleware para validar o Content-Type da requisição
 */
export const validateContentType = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.method !== 'GET' && !req.is('application/json')) {
    return next(
      new ApiError(
        'Content-Type inválido. Apenas application/json é aceito.',
        415,
        'UNSUPPORTED_MEDIA_TYPE'
      )
    );
  }
  next();
};