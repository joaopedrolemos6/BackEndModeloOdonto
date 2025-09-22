/**
 * ROTAS DE AUTENTICAÇÃO
 * Endpoints para login, registro e gerenciamento de sessão
 */

import { Router } from 'express';
import AuthController from '@/controllers/AuthController';
import { authenticateToken, verifyRefreshToken } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/errorHandler';

const router = Router();

/**
 * @route POST /api/v1/auth/login
 * @desc Login do usuário
 * @access Public
 */
router.post('/login', validateContentType, AuthController.login);

/**
 * @route POST /api/v1/auth/register
 * @desc Registro de novo usuário
 * @access Public
 */
router.post('/register', validateContentType, AuthController.register);

/**
 * @route POST /api/v1/auth/refresh
 * @desc Renovar access token
 * @access Public (mas requer refresh token válido)
 */
router.post('/refresh', validateContentType, verifyRefreshToken, AuthController.refreshToken);

/**
 * @route POST /api/v1/auth/logout
 * @desc Logout (revogar refresh token)
 * @access Public
 */
router.post('/logout', validateContentType, AuthController.logout);

/**
 * @route POST /api/v1/auth/logout-all
 * @desc Logout de todos os dispositivos
 * @access Private
 */
router.post('/logout-all', validateContentType, authenticateToken, AuthController.logoutAll);

/**
 * @route GET /api/v1/auth/me
 * @desc Obter dados do usuário autenticado
 * @access Private
 */
router.get('/me', authenticateToken, AuthController.getMe);

/**
 * @route PUT /api/v1/auth/change-password
 * @desc Alterar senha do usuário
 * @access Private
 */
router.put('/change-password', validateContentType, authenticateToken, AuthController.changePassword);

/**
 * @route POST /api/v1/auth/forgot-password
 * @desc Solicitar reset de senha
 * @access Public
 */
router.post('/forgot-password', validateContentType, AuthController.forgotPassword);

/**
 * @route GET /api/v1/auth/validate-token
 * @desc Validar token atual
 * @access Private
 */
router.get('/validate-token', authenticateToken, AuthController.validateToken);

export default router;