/**
 * MODELO DE USUÁRIO
 * Operações de banco de dados para usuários
 */

import { executeQuery, executeQuerySingle, executeTransaction } from '@/database/connection';
import { User, UserPublic, CreateUserData, UpdateUserData } from '@/types';
import { ApiError, NotFoundError } from '@/utils/errors';
import bcrypt from 'bcrypt';

export class UserModel {
  /**
   * Buscar usuário por ID
   */
  static async findById(id: number): Promise<UserPublic | null> {
    const user = await executeQuerySingle<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users 
       WHERE id = ? AND is_active = TRUE`,
      [id]
    );

    return user;
  }

  /**
   * Buscar usuário por email (incluindo senha para autenticação)
   */
  static async findByEmail(email: string, includePassword: boolean = false): Promise<User | UserPublic | null> {
    const fields = includePassword 
      ? 'id, email, password, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at'
      : 'id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at';

    const user = await executeQuerySingle<User | UserPublic>(
      `SELECT ${fields} FROM users WHERE email = ?`,
      [email]
    );

    return user;
  }

  /**
   * Buscar usuário por CPF
   */
  static async findByCpf(cpf: string): Promise<UserPublic | null> {
    const user = await executeQuerySingle<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users 
       WHERE cpf = ?`,
      [cpf]
    );

    return user;
  }

  /**
   * Listar todos os usuários com paginação
   */
  static async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: string
  ): Promise<{
    users: UserPublic[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const offset = (page - 1) * limit;
    
    // Construir WHERE clause
    const conditions: string[] = ['is_active = TRUE'];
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

    // Buscar usuários
    const users = await executeQuery<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users 
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // Contar total
    const [{ total }] = await executeQuery<{ total: number }>(
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    );

    const totalPages = Math.ceil(total / limit);

    return {
      users,
      total,
      pagination: {
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  }

  /**
   * Criar novo usuário
   */
  static async create(userData: CreateUserData): Promise<UserPublic> {
    // Verificar se email já existe
    const existingEmail = await this.findByEmail(userData.email);
    if (existingEmail) {
      throw new ApiError('Este e-mail já está cadastrado', 409, 'EMAIL_ALREADY_EXISTS');
    }

    // Verificar se CPF já existe (se fornecido)
    if (userData.cpf) {
      const existingCpf = await this.findByCpf(userData.cpf);
      if (existingCpf) {
        throw new ApiError('Este CPF já está cadastrado', 409, 'CPF_ALREADY_EXISTS');
      }
    }

    // Hash da senha
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    // Inserir usuário
    const result = await executeQuerySingle<any>(
      `INSERT INTO users (email, password, name, phone, date_of_birth, cpf, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userData.email,
        hashedPassword,
        userData.name,
        userData.phone || null,
        userData.date_of_birth || null,
        userData.cpf || null,
        userData.role || 'patient'
      ]
    );

    const userId = result.insertId;
    const user = await this.findById(userId);

    if (!user) {
      throw new ApiError('Erro ao criar usuário', 500, 'USER_CREATION_FAILED');
    }

    return user;
  }

  /**
   * Atualizar usuário
   */
  static async update(id: number, userData: UpdateUserData): Promise<UserPublic> {
    // Verificar se usuário existe
    const existingUser = await this.findById(id);
    if (!existingUser) {
      throw new NotFoundError('Usuário', id);
    }

    // Verificar se CPF já existe (se fornecido e diferente do atual)
    if (userData.cpf && userData.cpf !== existingUser.cpf) {
      const existingCpf = await this.findByCpf(userData.cpf);
      if (existingCpf && existingCpf.id !== id) {
        throw new ApiError('Este CPF já está cadastrado', 409, 'CPF_ALREADY_EXISTS');
      }
    }

    // Construir query de update dinâmica
    const updateFields: string[] = [];
    const params: any[] = [];

    if (userData.name !== undefined) {
      updateFields.push('name = ?');
      params.push(userData.name);
    }

    if (userData.phone !== undefined) {
      updateFields.push('phone = ?');
      params.push(userData.phone);
    }

    if (userData.date_of_birth !== undefined) {
      updateFields.push('date_of_birth = ?');
      params.push(userData.date_of_birth);
    }

    if (userData.cpf !== undefined) {
      updateFields.push('cpf = ?');
      params.push(userData.cpf);
    }

    if (updateFields.length === 0) {
      return existingUser; // Nenhum campo para atualizar
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await executeQuerySingle(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new ApiError('Erro ao atualizar usuário', 500, 'USER_UPDATE_FAILED');
    }

    return updatedUser;
  }

  /**
   * Alterar senha do usuário
   */
  static async changePassword(id: number, currentPassword: string, newPassword: string): Promise<void> {
    // Buscar usuário com senha
    const user = await executeQuerySingle<User>(
      'SELECT * FROM users WHERE id = ? AND is_active = TRUE',
      [id]
    );

    if (!user) {
      throw new NotFoundError('Usuário', id);
    }

    // Verificar senha atual
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new ApiError('Senha atual incorreta', 400, 'INVALID_CURRENT_PASSWORD');
    }

    // Hash da nova senha
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Atualizar senha
    await executeQuerySingle(
      'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, id]
    );
  }

  /**
   * Desativar usuário (soft delete)
   */
  static async deactivate(id: number): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundError('Usuário', id);
    }

    await executeQuerySingle(
      'UPDATE users SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );
  }

  /**
   * Reativar usuário
   */
  static async reactivate(id: number): Promise<UserPublic> {
    const user = await executeQuerySingle<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users WHERE id = ?`,
      [id]
    );

    if (!user) {
      throw new NotFoundError('Usuário', id);
    }

    await executeQuerySingle(
      'UPDATE users SET is_active = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    const reactivatedUser = await this.findById(id);
    if (!reactivatedUser) {
      throw new ApiError('Erro ao reativar usuário', 500, 'USER_REACTIVATION_FAILED');
    }

    return reactivatedUser;
  }

  /**
   * Verificar senha do usuário
   */
  static async verifyPassword(email: string, password: string): Promise<UserPublic | null> {
    const user = await this.findByEmail(email, true) as User;
    
    if (!user || !user.is_active) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    // Retornar usuário sem a senha
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as UserPublic;
  }

  /**
   * Atualizar role do usuário (apenas admin)
   */
  static async updateRole(id: number, role: 'admin' | 'patient', isActive?: boolean): Promise<UserPublic> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundError('Usuário', id);
    }

    const updateFields: string[] = ['role = ?'];
    const params: any[] = [role];

    if (isActive !== undefined) {
      updateFields.push('is_active = ?');
      params.push(isActive);
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await executeQuerySingle(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new ApiError('Erro ao atualizar role do usuário', 500, 'USER_ROLE_UPDATE_FAILED');
    }

    return updatedUser;
  }

  /**
   * Buscar estatísticas de usuários
   */
  static async getStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    patients: number;
    admins: number;
    recentRegistrations: number;
  }> {
    const stats = await executeQuerySingle<any>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END) as inactive,
        SUM(CASE WHEN role = 'patient' THEN 1 ELSE 0 END) as patients,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as recentRegistrations
       FROM users`
    );

    return {
      total: stats.total || 0,
      active: stats.active || 0,
      inactive: stats.inactive || 0,
      patients: stats.patients || 0,
      admins: stats.admins || 0,
      recentRegistrations: stats.recentRegistrations || 0
    };
  }

  /**
   * Buscar usuários por IDs
   */
  static async findByIds(ids: number[]): Promise<UserPublic[]> {
    if (ids.length === 0) return [];

    const placeholders = ids.map(() => '?').join(',');
    
    const users = await executeQuery<UserPublic>(
      `SELECT id, email, name, phone, date_of_birth, cpf, role, is_active, created_at, updated_at
       FROM users 
       WHERE id IN (${placeholders}) AND is_active = TRUE
       ORDER BY name`,
      ids
    );

    return users;
  }

  /**
   * Validar se o usuário pode ser removido
   */
  static async canBeDeleted(id: number): Promise<{ canDelete: boolean; reason?: string }> {
    // Verificar se usuário tem agendamentos futuros
    const futureAppointments = await executeQuerySingle<{ count: number }>(
      `SELECT COUNT(*) as count 
       FROM appointments 
       WHERE patient_id = ? 
       AND appointment_date >= CURDATE() 
       AND status IN ('pending', 'confirmed')`,
      [id]
    );

    if (futureAppointments && futureAppointments.count > 0) {
      return {
        canDelete: false,
        reason: `Usuário possui ${futureAppointments.count} agendamento(s) futuro(s)`
      };
    }

    return { canDelete: true };
  }
}

export default UserModel;