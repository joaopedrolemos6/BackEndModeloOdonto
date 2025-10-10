// Caminho: backendmodeloodonto/src/controllers/AuthController.ts

import { Request, Response } from 'express';
import {
  generateAccessToken,
  generateRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
} from '../middlewares/auth'; // Corrigi o caminho do import
import { AuthenticatedRequest, ApiResponse, AuthResponse } from '../types'; // Corrigi o caminho do import
import { ApiError, AuthenticationError } from '../utils/errors'; // Corrigi o caminho do import
import { catchAsync } from '../utils/catchAsync'; // Corrigi o caminho do import
import { UserModel } from '../models/user'; // Corrigi o caminho do import e o nome do arquivo
import {
  loginSchema,
  registerSchema,
  changePasswordSchema,
} from '../utils/validators'; // Corrigi o caminho do import

export const AuthController = {
  login: catchAsync(async (req: Request, res: Response): Promise<void> => {
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    const user = await UserModel.verifyPassword(email, password);
    if (!user) {
      throw new AuthenticationError('E-mail ou senha incorretos', 'INVALID_CREDENTIALS');
    }

    if (!user.is_active) {
      throw new AuthenticationError('Conta inativa. Entre em contato com o suporte.', 'ACCOUNT_INACTIVE');
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    await saveRefreshToken(user.id, refreshToken);

    const response: ApiResponse<AuthResponse> = {
      success: true,
      data: {
        user,
        accessToken,
        refreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      },
      message: 'Login realizado com sucesso',
    };

    res.status(200).json(response);
  }),

  register: catchAsync(async (req: Request, res: Response): Promise<void> => {
    const validatedData = registerSchema.parse(req.body);

    const user = await UserModel.create({
      ...validatedData,
      role: 'patient',
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    await saveRefreshToken(user.id, refreshToken);

    const response: ApiResponse<AuthResponse> = {
      success: true,
      data: {
        user,
        accessToken,
        refreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      },
      message: 'Conta criada com sucesso',
    };

    res.status(201).json(response);
  }),

  refreshToken: catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Token de refresh inválido', 'INVALID_REFRESH_TOKEN');
    }

    const accessToken = generateAccessToken(req.user);

    const response: ApiResponse<{ accessToken: string; expiresIn: string }> = {
      success: true,
      data: {
        accessToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      },
      message: 'Token renovado com sucesso',
    };

    res.status(200).json(response);
  }),

  logout: catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ApiError('Token de refresh é obrigatório', 400, 'MISSING_REFRESH_TOKEN');
    }

    await revokeRefreshToken(refreshToken);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Logout realizado com sucesso',
    };

    res.status(200).json(response);
  }),

  logoutAll: catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Usuário não autenticado', 'NOT_AUTHENTICATED');
    }

    await revokeAllUserTokens(req.user.id);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Logout realizado em todos os dispositivos',
    };

    res.status(200).json(response);
  }),

  getMe: catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Usuário não autenticado', 'NOT_AUTHENTICATED');
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      throw new AuthenticationError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    const response: ApiResponse = {
      success: true,
      data: user,
      message: 'Dados do usuário obtidos com sucesso',
    };

    res.status(200).json(response);
  }),

  changePassword: catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Usuário não autenticado', 'NOT_AUTHENTICATED');
    }

    const validatedData = changePasswordSchema.parse(req.body);
    const { current_password, new_password } = validatedData;

    await UserModel.changePassword(req.user.id, current_password, new_password);

    await revokeAllUserTokens(req.user.id);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Senha alterada com sucesso. Faça login novamente.',
    };

    res.status(200).json(response);
  }),

  forgotPassword: catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;

    if (!email) {
      throw new ApiError('E-mail é obrigatório', 400, 'EMAIL_REQUIRED');
    }

    await UserModel.findByEmail(email);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Se o e-mail estiver cadastrado, você receberá instruções para reset da senha.',
    };

    res.status(200).json(response);
  }),

  validateToken: catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Token inválido', 'INVALID_TOKEN');
    }

    const response: ApiResponse<{ valid: boolean; user: any }> = {
      success: true,
      data: {
        valid: true,
        user: req.user,
      },
      message: 'Token válido',
    };

    res.status(200).json(response);
  }),
};