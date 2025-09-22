/**
 * CONTROLLER DE AUTENTICAÇÃO
 * Gerencia login, registro, refresh token e logout
 */

import { Request, Response } from 'express';
import { 
  generateAccessToken, 
  generateRefreshToken, 
  saveRefreshToken, 
  revokeRefreshToken,
  revokeAllUserTokens 
} from '@/middlewares/auth';
import { AuthenticatedRequest, ApiResponse, AuthResponse } from '@/types';
import { ApiError, AuthenticationError } from '@/utils/errors';
import { catchAsync } from '@/middlewares/errorHandler';
import UserModel from '@/models/User';
import {
  loginSchema,
  registerSchema,
  changePasswordSchema
} from '@/utils/validators';

export class AuthController {
  /**
   * @route POST /api/v1/auth/login
   * @desc Fazer login no sistema
   */
  static login = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    // Verificar credenciais
    const user = await UserModel.verifyPassword(email, password);
    if (!user) {
      throw new AuthenticationError('E-mail ou senha incorretos', 'INVALID_CREDENTIALS');
    }

    if (!user.is_active) {
      throw new AuthenticationError('Conta inativa. Entre em contato com o suporte.', 'ACCOUNT_INACTIVE');
    }

    // Gerar tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    // Salvar refresh token no banco
    await saveRefreshToken(user.id, refreshToken);

    const response: ApiResponse<AuthResponse> = {
      success: true,
      data: {
        user,
        accessToken,
        refreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
      },
      message: 'Login realizado com sucesso'
    };

    res.status(200).json(response);
  });

  /**
   * @route POST /api/v1/auth/register
   * @desc Registrar novo usuário
   */
  static register = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const validatedData = registerSchema.parse(req.body);

    // Criar usuário
    const user = await UserModel.create({
      ...validatedData,
      role: 'patient' // Novos registros sempre são pacientes
    });

    // Gerar tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    // Salvar refresh token no banco
    await saveRefreshToken(user.id, refreshToken);

    const response: ApiResponse<AuthResponse> = {
      success: true,
      data: {
        user,
        accessToken,
        refreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
      },
      message: 'Conta criada com sucesso'
    };

    res.status(201).json(response);
  });

  /**
   * @route POST /api/v1/auth/refresh
   * @desc Renovar token de acesso usando refresh token
   */
  static refreshToken = catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Token de refresh inválido', 'INVALID_REFRESH_TOKEN');
    }

    // Gerar novo access token
    const accessToken = generateAccessToken(req.user);

    const response: ApiResponse<{ accessToken: string; expiresIn: string }> = {
      success: true,
      data: {
        accessToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
      },
      message: 'Token renovado com sucesso'
    };

    res.status(200).json(response);
  });

  /**
   * @route POST /api/v1/auth/logout
   * @desc Fazer logout (revogar refresh token)
   */
  static logout = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ApiError('Token de refresh é obrigatório', 400, 'MISSING_REFRESH_TOKEN');
    }

    // Revogar refresh token
    await revokeRefreshToken(refreshToken);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Logout realizado com sucesso'
    };

    res.status(200).json(response);
  });

  /**
   * @route POST /api/v1/auth/logout-all
   * @desc Fazer logout de todos os dispositivos
   */
  static logoutAll = catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Usuário não autenticado', 'NOT_AUTHENTICATED');
    }

    // Revogar todos os refresh tokens do usuário
    await revokeAllUserTokens(req.user.id);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Logout realizado em todos os dispositivos'
    };

    res.status(200).json(response);
  });

  /**
   * @route GET /api/v1/auth/me
   * @desc Obter dados do usuário autenticado
   */
  static getMe = catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Usuário não autenticado', 'NOT_AUTHENTICATED');
    }

    // Buscar dados atualizados do usuário
    const user = await UserModel.findById(req.user.id);
    if (!user) {
      throw new AuthenticationError('Usuário não encontrado', 'USER_NOT_FOUND');
    }

    const response: ApiResponse = {
      success: true,
      data: user,
      message: 'Dados do usuário obtidos com sucesso'
    };

    res.status(200).json(response);
  });

  /**
   * @route PUT /api/v1/auth/change-password
   * @desc Alterar senha do usuário autenticado
   */
  static changePassword = catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Usuário não autenticado', 'NOT_AUTHENTICATED');
    }

    const validatedData = changePasswordSchema.parse(req.body);
    const { current_password, new_password } = validatedData;

    // Alterar senha
    await UserModel.changePassword(req.user.id, current_password, new_password);

    // Revogar todos os refresh tokens para forçar novo login
    await revokeAllUserTokens(req.user.id);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Senha alterada com sucesso. Faça login novamente.'
    };

    res.status(200).json(response);
  });

  /**
   * @route POST /api/v1/auth/forgot-password
   * @desc Solicitar reset de senha (placeholder)
   */
  static forgotPassword = catchAsync(async (req: Request, res: Response): Promise<void> => {
    // TODO: Implementar reset de senha por email
    // Por enquanto, apenas uma resposta placeholder
    
    const { email } = req.body;
    
    if (!email) {
      throw new ApiError('E-mail é obrigatório', 400, 'EMAIL_REQUIRED');
    }

    // Verificar se usuário existe (sem revelar se existe ou não por segurança)
    const user = await UserModel.findByEmail(email);

    const response: ApiResponse<null> = {
      success: true,
      data: null,
      message: 'Se o e-mail estiver cadastrado, você receberá instruções para reset da senha.'
    };

    res.status(200).json(response);
  });

  /**
   * @route GET /api/v1/auth/validate-token
   * @desc Validar se token ainda é válido
   */
  static validateToken = catchAsync(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AuthenticationError('Token inválido', 'INVALID_TOKEN');
    }

    const response: ApiResponse<{ valid: boolean; user: any }> = {
      success: true,
      data: {
        valid: true,
        user: req.user
      },
      message: 'Token válido'
    };

    res.status(200).json(response);
  });
}

export default AuthController;