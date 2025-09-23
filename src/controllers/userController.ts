// src/controllers/UserController.ts

import { Request, Response } from 'express';
import { catchAsync } from '@/middlewares/errorHandler';
import UserModel from '@/models/user';
import { createUserSchema, updateUserSchema, updateUserRoleSchema } from '@/utils/validators';
import { AuthenticatedRequest, PaginatedResponse, UserPublic } from '@/types';
import { NotFoundError } from '@/utils/errors';

export class UserController {
  /**
   * Criar um novo usuário (Apenas Admin)
   */
  static createUser = catchAsync(async (req: Request, res: Response) => {
    const validatedData = createUserSchema.parse(req.body);
    const newUser = await UserModel.create(validatedData);
    res.status(201).json({ success: true, data: newUser, message: 'Usuário criado com sucesso.' });
  });

  /**
   * Listar todos os usuários com paginação (Apenas Admin)
   */
  static getAllUsers = catchAsync(async (req: Request, res: Response) => {
    const { page = 1, limit = 10, search, role } = req.query;
    const result = await UserModel.findAll(Number(page), Number(limit), search as string, role as string);
    
    const response: PaginatedResponse<UserPublic> = {
        success: true,
        data: result.users,
        pagination: result.pagination
    };
    res.status(200).json(response);
  });

  /**
   * Obter um usuário pelo ID
   */
  static getUserById = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = parseInt(req.params.id);
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new NotFoundError('Usuário', userId);
    }
    res.status(200).json({ success: true, data: user });
  });

  /**
   * Atualizar dados de um usuário
   */
  static updateUser = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = parseInt(req.params.id);
    const validatedData = updateUserSchema.parse(req.body);
    const updatedUser = await UserModel.update(userId, validatedData);
    res.status(200).json({ success: true, data: updatedUser, message: 'Usuário atualizado com sucesso.' });
  });

  /**
   * Desativar um usuário (soft delete)
   */
  static deleteUser = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = parseInt(req.params.id);
    await UserModel.deactivate(userId);
    res.status(200).json({ success: true, message: 'Usuário desativado com sucesso.' });
  });

  /**
   * Atualizar a role de um usuário (Apenas Admin)
   */
  static updateUserRole = catchAsync(async (req: Request, res: Response) => {
    const userId = parseInt(req.params.id);
    const { role, is_active } = updateUserRoleSchema.parse(req.body);
    const updatedUser = await UserModel.updateRole(userId, role, is_active);
    res.status(200).json({ success: true, data: updatedUser, message: 'Role do usuário atualizada com sucesso.' });
  });
}

export default UserController;