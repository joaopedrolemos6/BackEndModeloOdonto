// src/models/user.ts

import { executeQuery, executeQuerySingle } from '@/database/connection';
import { User, UserPublic, CreateUserData, UpdateUserData } from '@/types';
import { ApiError, NotFoundError, AuthenticationError } from '@/utils/errors';
import bcrypt from 'bcrypt';
import { ResultSetHeader } from 'mysql2';

export class UserModel {
  // --- MÉTODOS DE BUSCA ---

  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = ?';
    return executeQuerySingle<User>(query, [email]);
  }

  static async findById(id: number): Promise<UserPublic | null> {
    const query = 'SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at FROM users WHERE id = ?';
    return executeQuerySingle<UserPublic>(query, [id]);
  }

  static async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: string
  ): Promise<{ users: UserPublic[]; pagination: any }> {
    const offset = (page - 1) * limit;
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
      LIMIT ${Number(limit)} OFFSET ${Number(offset)};
    `;

    const users = await executeQuery<UserPublic>(query, params);

    const countResult = await executeQuerySingle<{ total: number }>(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);
    const total = countResult?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      users,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    };
  }

  // --- MÉTODOS DE AUTENTICAÇÃO E MODIFICAÇÃO ---

  static async verifyPassword(email: string, passwordAttempt: string): Promise<UserPublic | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const isMatch = await bcrypt.compare(passwordAttempt, user.password);
    if (!isMatch) return null;

    const { password, ...userPublic } = user;
    return userPublic;
  }

  static async create(data: CreateUserData): Promise<UserPublic> {
    const { email, password, name, phone, date_of_birth, cpf, role } = data;
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await executeQuerySingle<ResultSetHeader>(
      'INSERT INTO users (email, password, name, phone, date_of_birth, cpf, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        email,
        hashedPassword,
        name,
        phone || null,
        date_of_birth || null,
        cpf || null,
        role || 'patient'
      ]
    );

    if (!result || !result.insertId) {
      throw new ApiError('Falha ao criar o usuário, o ID não foi retornado.', 500);
    }

    const newUser = await this.findById(result.insertId);
    if (!newUser) throw new ApiError('Falha ao criar e recuperar o novo usuário.', 500);
    return newUser;
  }

  static async update(id: number, data: UpdateUserData): Promise<UserPublic> {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    if (fields.length === 0) {
      const currentUser = await this.findById(id);
      if(!currentUser) throw new NotFoundError('Usuário', id);
      return currentUser;
    }

    const values = Object.values(data);
    await executeQuery(`UPDATE users SET ${fields} WHERE id = ?`, [...values, id]);

    const updatedUser = await this.findById(id);
    if (!updatedUser) throw new NotFoundError('Usuário', id);
    return updatedUser;
  }

  static async deactivate(id: number): Promise<void> {
    const result = await executeQuery<ResultSetHeader>('UPDATE users SET is_active = FALSE WHERE id = ?', [id]);
    if (result.affectedRows === 0) throw new NotFoundError('Usuário', id);
  }

  static async updateRole(id: number, role: 'admin' | 'patient', is_active?: boolean): Promise<UserPublic> {
      const updates: { [key: string]: any } = { role };
      if (typeof is_active === 'boolean') {
          updates.is_active = is_active;
      }
      return this.update(id, updates);
  }

  static async changePassword(userId: number, currentPass: string, newPass: string): Promise<void> {
      const user = await executeQuerySingle<User>('SELECT * FROM users WHERE id = ?', [userId]);
      if (!user) throw new NotFoundError('Usuário', userId);

      const isMatch = await bcrypt.compare(currentPass, user.password);
      if (!isMatch) throw new AuthenticationError('Senha atual incorreta', 'INVALID_CURRENT_PASSWORD');

      const hashedNewPassword = await bcrypt.hash(newPass, 12);
      await executeQuery('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, userId]);
  }

  static async findOrCreateGuest(data: { name: string; email: string; phone?: string }): Promise<UserPublic> {
    const existingUser = await this.findByEmail(data.email);
    if (existingUser) {
      const { password, ...userPublic } = existingUser;
      return userPublic;
    }

    const randomPassword = Math.random().toString(36).slice(-10) + 'A1a';
    return this.create({
      ...data,
      password: randomPassword,
      role: 'patient',
    });
  }

  static async getStats(): Promise<any> {
    const result = await executeQuerySingle<any>(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN role = 'patient' THEN 1 ELSE 0 END) as patients,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active
      FROM users
    `);
    return {
      total: Number(result.total) || 0,
      admins: Number(result.admins) || 0,
      patients: Number(result.patients) || 0,
      active: Number(result.active) || 0,
    };
  }
}

export default UserModel;