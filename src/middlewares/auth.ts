/**
 * MIDDLEWARE DE AUTENTICAÇÃO JWT
 * Sistema de autenticação e autorização
 */

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, UserPublic, UserRole } from '@/types';
import { executeQuerySingle } from '@/database/connection';
import { ApiError } from '@/utils/errors';

/**
 * Interface para payload do JWT
 */
interface JWTPayload {
  userId: number;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

/**
 * Middleware para verificar token JWT
 */
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new ApiError('Token de acesso não fornecido', 401, 'MISSING_TOKEN');
    }

    // Verificar se o token é válido
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;

    // Buscar usuário no banco para verificar se ainda está ativo
    const user = await executeQuerySingle<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at 
       FROM users 
       WHERE id = ? AND is_active = TRUE`,
      [decoded.userId]
    );

    if (!user) {
      throw new ApiError('Usuário não encontrado ou inativo', 401, 'USER_NOT_FOUND');
    }

    // Adicionar usuário ao request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      if (error instanceof jwt.TokenExpiredError) {
        return next(new ApiError('Token expirado', 401, 'TOKEN_EXPIRED'));
      }
      return next(new ApiError('Token inválido', 401, 'INVALID_TOKEN'));
    }
    next(error);
  }
};

/**
 * Middleware para verificar se o usuário é administrador
 */
export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new ApiError('Usuário não autenticado', 401, 'NOT_AUTHENTICATED'));
  }

  if (req.user.role !== 'admin') {
    return next(new ApiError('Acesso negado. Privilégios de administrador necessários', 403, 'INSUFFICIENT_PRIVILEGES'));
  }

  next();
};

/**
 * Middleware para verificar se o usuário pode acessar o recurso
 * (admin pode acessar tudo, usuário comum só seus próprios dados)
 */
export const requireOwnershipOrAdmin = (paramName: string = 'id') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new ApiError('Usuário não autenticado', 401, 'NOT_AUTHENTICATED'));
    }

    const resourceUserId = parseInt(req.params[paramName]);
    const currentUserId = req.user.id;

    // Admin pode acessar qualquer recurso
    if (req.user.role === 'admin') {
      return next();
    }

    // Usuário comum só pode acessar seus próprios recursos
    if (resourceUserId !== currentUserId) {
      return next(new ApiError('Acesso negado. Você só pode acessar seus próprios dados', 403, 'ACCESS_DENIED'));
    }

    next();
  };
};

/**
 * Middleware flexível para verificar roles específicas
 */
export const requireRoles = (...roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new ApiError('Usuário não autenticado', 401, 'NOT_AUTHENTICATED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          `Acesso negado. Roles necessárias: ${roles.join(', ')}`,
          403,
          'INSUFFICIENT_ROLES'
        )
      );
    }

    next();
  };
};

/**
 * Middleware opcional de autenticação (não falha se não houver token)
 */
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    
    const user = await executeQuerySingle<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at 
       FROM users 
       WHERE id = ? AND is_active = TRUE`,
      [decoded.userId]
    );

    if (user) {
      req.user = user;
    }

    next();
  } catch (error) {
    // Em caso de erro no token opcional, apenas continuar sem usuário
    next();
  }
};

/**
 * Middleware para verificar se o token de refresh é válido
 */
export const verifyRefreshToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ApiError('Token de refresh não fornecido', 401, 'MISSING_REFRESH_TOKEN');
    }

    // Verificar se o token existe no banco e não está revogado
    const tokenRecord = await executeQuerySingle<any>(
      `SELECT rt.*, u.id, u.email, u.name, u.role, u.is_active
       FROM refresh_tokens rt
       JOIN users u ON rt.user_id = u.id
       WHERE rt.token = ? AND rt.is_revoked = FALSE AND rt.expires_at > NOW() AND u.is_active = TRUE`,
      [refreshToken]
    );

    if (!tokenRecord) {
      throw new ApiError('Token de refresh inválido ou expirado', 401, 'INVALID_REFRESH_TOKEN');
    }

    // Adicionar dados do usuário ao request
    req.user = {
      id: tokenRecord.id,
      email: tokenRecord.email,
      name: tokenRecord.name,
      phone: tokenRecord.phone,
      date_of_birth: tokenRecord.date_of_birth,
      cpf: tokenRecord.cpf,
      role: tokenRecord.role,
      is_active: tokenRecord.is_active,
      created_at: tokenRecord.created_at,
      updated_at: tokenRecord.updated_at
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Função para gerar token JWT
 */
export const generateAccessToken = (user: UserPublic): string => {
  const payload: Omit<JWTPayload, 'iat' | 'exp'> = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'oral-prime-flow',
    audience: 'oral-prime-flow-client'
  });
};

/**
 * Função para gerar refresh token
 */
export const generateRefreshToken = (): string => {
  return jwt.sign(
    { type: 'refresh' },
    process.env.JWT_REFRESH_SECRET!,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
      issuer: 'oral-prime-flow',
      audience: 'oral-prime-flow-client'
    }
  );
};

/**
 * Função para salvar refresh token no banco
 */
export const saveRefreshToken = async (userId: number, token: string): Promise<void> => {
  const expiresAt = new Date();
  const expiresInDays = parseInt(process.env.JWT_REFRESH_EXPIRES_IN?.replace('d', '') || '30');
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  await executeQuerySingle(
    `INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)`,
    [userId, token, expiresAt]
  );
};

/**
 * Função para revogar refresh token
 */
export const revokeRefreshToken = async (token: string): Promise<void> => {
  await executeQuerySingle(
    `UPDATE refresh_tokens SET is_revoked = TRUE WHERE token = ?`,
    [token]
  );
};

/**
 * Função para revogar todos os refresh tokens de um usuário
 */
export const revokeAllUserTokens = async (userId: number): Promise<void> => {
  await executeQuerySingle(
    `UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = ?`,
    [userId]
  );
};

/**
 * Middleware para logging de ações de usuários autenticados
 */
export const logUserAction = (action: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    // Log será implementado no middleware de auditoria
    if (req.user) {
      res.locals.auditLog = {
        userId: req.user.id,
        action,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      };
    }
    next();
  };
};

export default {
  authenticateToken,
  requireAdmin,
  requireOwnershipOrAdmin,
  requireRoles,
  optionalAuth,
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  logUserAction
};