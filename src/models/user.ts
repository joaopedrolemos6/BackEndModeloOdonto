// src/models/user.ts

import { executeQuery, executeQuerySingle } from '@/database/connection';
import { User, UserPublic, CreateUserData, UpdateUserData } from '@/types';
import { ApiError, NotFoundError } from '@/utils/errors';
import bcrypt from 'bcrypt';
import { ResultSetHeader } from 'mysql2';
import crypto from 'crypto';

export class UserModel {
  /**
   * Busca todos os usuários com suporte a paginação e filtros.
   */
  static async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: string
  ): Promise<{
    users: UserPublic[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    // 🔒 Garantir que page e limit sejam números válidos
    const safePage = Number.isNaN(Number(page)) || Number(page) < 1 ? 1 : Number(page);
    const safeLimit = Number.isNaN(Number(limit)) || Number(limit) < 1 ? 10 : Number(limit);
    const offset = (safePage - 1) * safeLimit;

    // 🔍 Log de depuração
    console.log('🧩 [UserModel.findAll] Params:', { safePage, safeLimit, offset, search, role });

    const conditions: string[] = [];
    const params: any[] = [];

    if (search) {
      conditions.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (role) {
      conditions.push('role = ?');
      params.push(role);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?;
    `;

    const finalParams = [...params, safeLimit, offset];

    console.log('🧠 [UserModel.findAll] Executando query:', { query, finalParams });

    try {
      const users = await executeQuery<UserPublic>(query, finalParams);

      const countResult = await executeQuery<{ total: number }>(
        `SELECT COUNT(*) as total FROM users ${whereClause}`,
        params
      );

      const total = countResult[0]?.total || 0;
      const totalPages = Math.ceil(total / safeLimit);

      return {
        users,
        pagination: {
          page: safePage,
          limit: safeLimit,
          total,
          totalPages,
          hasNext: safePage < totalPages,
          hasPrev: safePage > 1,
        },
      };
    } catch (error) {
      console.error('❌ [UserModel.findAll] Erro ao executar query:', error);
      throw new ApiError('Erro ao buscar usuários no banco de dados.');
    }
  }

  /**
   * Busca um usuário pelo ID.
   */
  static async findById(id: number): Promise<UserPublic | null> {
    const query = `
      SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
      FROM users
      WHERE id = ?;
    `;
    const user = await executeQuerySingle<UserPublic>(query, [id]);
    return user || null;
  }

  /**
   * Cria um novo usuário no sistema.
   */
  static async create(data: CreateUserData): Promise<number> {
    const { email, password, name, phone, date_of_birth, cpf, role, is_active } = data;

    const hashedPassword = await bcrypt.hash(password, 10);
    const query = `
      INSERT INTO users (email, password, name, phone, date_of_birth, cpf, role, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `;

    const result = await executeQuery<ResultSetHeader>(query, [
      email,
      hashedPassword,
      name,
      phone,
      date_of_birth,
      cpf,
      role,
      is_active ?? true,
    ]);

    return result.insertId;
  }

  /**
   * Atualiza dados de um usuário.
   */
  static async update(id: number, data: UpdateUserData): Promise<void> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundError('Usuário não encontrado.');

    const fields: string[] = [];
    const values: any[] = [];

    if (data.name) {
      fields.push('name = ?');
      values.push(data.name);
    }

    if (data.phone) {
      fields.push('phone = ?');
      values.push(data.phone);
    }

    if (data.date_of_birth) {
      fields.push('date_of_birth = ?');
      values.push(data.date_of_birth);
    }

    if (data.cpf) {
      fields.push('cpf = ?');
      values.push(data.cpf);
    }

    if (data.role) {
      fields.push('role = ?');
      values.push(data.role);
    }

    if (typeof data.is_active === 'boolean') {
      fields.push('is_active = ?');
      values.push(data.is_active);
    }

    if (fields.length === 0) return;

    const query = `UPDATE users SET ${fields.join(', ')}, updated_at = NOW() WHERE id = ?;`;
    values.push(id);

    await executeQuery(query, values);
  }

  /**
   * Deleta um usuário.
   */
  static async delete(id: number): Promise<void> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundError('Usuário não encontrado.');

    const query = `DELETE FROM users WHERE id = ?;`;
    await executeQuery(query, [id]);
  }
}
