// src/models/user.ts

import { executeQuery, executeQuerySingle, pool } from '@/database/connection';
import { User, UserPublic, CreateUserData, UpdateUserData } from '@/types';
import { ApiError, NotFoundError } from '@/utils/errors';
import bcrypt from 'bcrypt';
import { ResultSetHeader } from 'mysql2';
import crypto from 'crypto';

export class UserModel {
  static async findOrCreateGuest(details: { email: string; name: string; phone?: string }): Promise<UserPublic> {
    const existingUser = await this.findByEmail(details.email);
    if (existingUser) {
      return existingUser as UserPublic;
    }

    const randomPassword = crypto.randomBytes(16).toString('hex');
    const userData: CreateUserData = {
      email: details.email,
      name: details.name,
      phone: details.phone,
      password: `Guest_${randomPassword}`,
      role: 'patient',
    };

    const newUser = await this.create(userData);
    return newUser;
  }

  static async findById(id: number): Promise<UserPublic | null> {
    const user = await executeQuerySingle<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users 
       WHERE id = ?`, // Removido is_active para encontrar mesmo se inativo para reativar
      [id]
    );
    return user;
  }
  
    static async findByEmail(email: string, includePassword: boolean = false): Promise<User | UserPublic | null> {
    const fields = includePassword 
      ? '*'
      : 'id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at';
    const user = await executeQuerySingle<User | UserPublic>(`SELECT ${fields} FROM users WHERE email = ?`, [email]);
    return user;
  }

  static async findByCpf(cpf: string): Promise<UserPublic | null> {
      const user = await executeQuerySingle<UserPublic>(`SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at FROM users WHERE cpf = ?`, [cpf]);
      return user;
  }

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

    const users = await executeQuery<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users 
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const countResult = await executeQuery<{ total: number }>(
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    );
    
    const total = countResult[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  }

  static async create(userData: CreateUserData): Promise<UserPublic> {
    const { email, password, name, phone, date_of_birth, cpf, role } = userData;

    const existingUser = await this.findByEmail(email);
    if (existingUser) {
      throw new ApiError('Este e-mail já está cadastrado', 409, 'EMAIL_ALREADY_EXISTS');
    }

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO users (email, password, name, phone, date_of_birth, cpf, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [email, hashedPassword, name, phone || null, date_of_birth || null, cpf || null, role || 'patient']
    );

    const newUser = await this.findById(result.insertId);
    if (!newUser) {
      throw new ApiError('Erro ao criar usuário', 500);
    }
    return newUser;
  }

  static async update(id: number, userData: UpdateUserData): Promise<UserPublic> {
    const fields = Object.keys(userData)
      .map(key => `${key} = ?`)
      .join(', ');
    const values = Object.values(userData);

    if (fields.length === 0) {
        const currentUser = await this.findById(id);
        if(!currentUser) throw new NotFoundError('Usuário', id);
        return currentUser;
    }

    await executeQuery(`UPDATE users SET ${fields} WHERE id = ?`, [...values, id]);

    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new NotFoundError('Usuário', id);
    }
    return updatedUser;
  }
  
  static async changePassword(id: number, currentPassword: string, newPassword: string): Promise<void> {
    const user = await executeQuerySingle<User>('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) {
      throw new NotFoundError('Usuário', id);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new ApiError('Senha atual incorreta', 400);
    }

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    await executeQuery('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
  }

  static async deactivate(id: number): Promise<void> {
    const result = await executeQuery<ResultSetHeader>('UPDATE users SET is_active = FALSE WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Usuário', id);
    }
  }

  static async reactivate(id: number): Promise<void> {
    const result = await executeQuery<ResultSetHeader>('UPDATE users SET is_active = TRUE WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Usuário', id);
    }
  }
  
  static async verifyPassword(email: string, password: string): Promise<UserPublic | null> {
    const user = await this.findByEmail(email, true) as User;
    if (!user || !user.is_active) {
      return null;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return null;
    }

    const { password: _, ...userPublic } = user;
    return userPublic;
  }
  
  static async updateRole(id: number, role: 'admin' | 'patient', isActive?: boolean): Promise<UserPublic> {
    const updateFields: string[] = ['role = ?'];
    const params: any[] = [role];

    if (isActive !== undefined) {
      updateFields.push('is_active = ?');
      params.push(isActive);
    }

    await executeQuery(`UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`, [...params, id]);
    
    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new NotFoundError('Usuário', id);
    }
    return updatedUser;
  }
  
  static async getStats(): Promise<any> {
    const [stats] = await executeQuery<any>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END) as inactive,
        SUM(CASE WHEN role = 'patient' THEN 1 ELSE 0 END) as patients,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as recentRegistrations
       FROM users`
    );
    return stats;
  }
}

export default UserModel;