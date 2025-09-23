// src/models/DentistModel.ts

import { executeQuery, executeQuerySingle } from '@/database/connection';
import { Dentist, CreateDentistData, UpdateDentistData, DayAvailability, TimeSlot } from '@/types';
import { ApiError, NotFoundError } from '@/utils/errors';

export class DentistModel {
  /**
   * Listar todos os dentistas ativos
   */
  static async findAll(): Promise<Dentist[]> {
    return executeQuery<Dentist>('SELECT * FROM dentists WHERE is_active = TRUE ORDER BY name');
  }

  /**
   * Encontrar um dentista por ID
   */
  static async findById(id: number): Promise<Dentist | null> {
    return executeQuerySingle<Dentist>('SELECT * FROM dentists WHERE id = ?', [id]);
  }

  /**
   * Criar um novo dentista
   */
  static async create(data: CreateDentistData): Promise<Dentist> {
    const result = await executeQuerySingle<any>(
      'INSERT INTO dentists (name, cro, specialties, phone, email) VALUES (?, ?, ?, ?, ?)',
      [data.name, data.cro, data.specialties, data.phone, data.email]
    );

    const newDentistId = result.insertId;
    const newDentist = await this.findById(newDentistId);
    if (!newDentist) {
      throw new ApiError('Falha ao criar o dentista', 500);
    }
    return newDentist;
  }

  /**
   * Atualizar um dentista
   */
  static async update(id: number, data: UpdateDentistData): Promise<Dentist> {
    const dentist = await this.findById(id);
    if (!dentist) {
      throw new NotFoundError('Dentista', id);
    }

    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);

    await executeQuery(`UPDATE dentists SET ${fields} WHERE id = ?`, [...values, id]);

    const updatedDentist = await this.findById(id);
    if (!updatedDentist) {
      throw new ApiError('Falha ao atualizar o dentista', 500);
    }
    return updatedDentist;
  }

  /**
   * Desativar um dentista (soft delete)
   */
  static async deactivate(id: number): Promise<void> {
    const result = await executeQuery<any>('UPDATE dentists SET is_active = FALSE WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new NotFoundError('Dentista', id);
    }
  }

  /**
   * Buscar disponibilidade de um dentista para um período
   */
  static async getAvailability(dentistId: number, startDate: string, endDate: string): Promise<DayAvailability[]> {
    // Esta é uma implementação mais complexa que leria da tabela `dentist_availability`
    // e `schedule_exceptions` para montar os horários.
    // Por enquanto, vamos retornar um placeholder.
    console.log(`Buscando disponibilidade para o dentista ${dentistId} de ${startDate} a ${endDate}`);
    
    // Lógica real:
    // 1. Buscar horários padrão de `dentist_availability`.
    // 2. Buscar exceções de `schedule_exceptions` para o período.
    // 3. Buscar agendamentos existentes em `appointments`.
    // 4. Montar a grade de horários disponíveis.

    return []; // Placeholder
  }
}

export default DentistModel;