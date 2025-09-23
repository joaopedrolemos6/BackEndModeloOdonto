// src/models/ServiceModel.ts

import { executeQuery, executeQuerySingle } from '@/database/connection';
import { Service, CreateServiceData, UpdateServiceData } from '@/types';
import { ApiError, NotFoundError } from '@/utils/errors';

export class ServiceModel {
  /**
   * Listar todos os serviços ativos
   */
  static async findAll(): Promise<Service[]> {
    return executeQuery<Service>('SELECT * FROM services WHERE is_active = TRUE ORDER BY category, name');
  }

  /**
   * Encontrar um serviço por ID
   */
  static async findById(id: number): Promise<Service | null> {
    return executeQuerySingle<Service>('SELECT * FROM services WHERE id = ?', [id]);
  }

  /**
   * Criar um novo serviço
   */
  static async create(data: CreateServiceData): Promise<Service> {
    const { name, description, duration_minutes, price, category } = data;
    const result = await executeQuerySingle<any>(
      'INSERT INTO services (name, description, duration_minutes, price, category) VALUES (?, ?, ?, ?, ?)',
      [name, description, duration_minutes, price, category]
    );

    const newServiceId = result.insertId;
    const newService = await this.findById(newServiceId);
    if (!newService) {
      throw new ApiError('Falha ao criar o serviço', 500);
    }
    return newService;
  }

  /**
   * Atualizar um serviço
   */
  static async update(id: number, data: UpdateServiceData): Promise<Service> {
    const service = await this.findById(id);
    if (!service) {
      throw new NotFoundError('Serviço', id);
    }

    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);

    await executeQuery(`UPDATE services SET ${fields} WHERE id = ?`, [...values, id]);

    const updatedService = await this.findById(id);
    if (!updatedService) {
      throw new ApiError('Falha ao atualizar o serviço', 500);
    }
    return updatedService;
  }

  /**
   * Desativar um serviço (soft delete)
   */
  static async deactivate(id: number): Promise<void> {
    const result = await executeQuery<any>('UPDATE services SET is_active = FALSE WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Serviço', id);
    }
  }
}

export default ServiceModel;