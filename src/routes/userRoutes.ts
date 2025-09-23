// src/routes/userRoutes.ts

import { Router } from 'express';
import UserController from '@/controllers/UserController';
import { authenticateToken, requireAdmin, requireOwnershipOrAdmin } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/errorHandler';

const router = Router();

// --- Rotas exclusivas para Admin ---
router.use(authenticateToken, requireAdmin);

// POST /api/v1/users -> Criar um novo usuário
router.post('/', validateContentType, UserController.createUser);

// GET /api/v1/users -> Listar todos os usuários
router.get('/', UserController.getAllUsers);

// PUT /api/v1/users/:id/role -> Atualizar a role de um usuário
router.put('/:id/role', validateContentType, UserController.updateUserRole);


// --- Rotas para usuários autenticados (Admin ou o próprio usuário) ---

// GET /api/v1/users/:id -> Obter um usuário específico
router.get('/:id', requireOwnershipOrAdmin('id'), UserController.getUserById);

// PUT /api/v1/users/:id -> Atualizar um usuário
router.put('/:id', validateContentType, requireOwnershipOrAdmin('id'), UserController.updateUser);

// DELETE /api/v1/users/:id -> Desativar um usuário (Soft Delete)
router.delete('/:id', requireOwnershipOrAdmin('id'), UserController.deleteUser);

export default router;