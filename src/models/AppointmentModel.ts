// src/models/AppointmentModel.ts

import { executeQuery, executeQuerySingle, pool } from '@/database/connection';
import { Appointment, AppointmentDetailed, AppointmentQuery, CreateAppointmentData, UpdateAppointmentStatusData, UserPublic } from '@/types';
import { NotFoundError } from '@/utils/errors';
import { ResultSetHeader } from 'mysql2';

export class AppointmentModel {
  /**
   * Listar agendamentos com detalhes, com filtros e paginação.
   * Pacientes podem ver apenas seus próprios agendamentos, enquanto admins podem ver todos.
   */
  static async findAll(filters: AppointmentQuery, currentUser: UserPublic): Promise<AppointmentDetailed[]> {
    let query = 'SELECT * FROM appointments_detailed';
    const params: any[] = [];
    const whereClauses: string[] = [];

    // Se o usuário for um paciente, ele só pode ver os próprios agendamentos
    if (currentUser.role === 'patient') {
      whereClauses.push('patient_id = ?');
      params.push(currentUser.id);
    } else if (filters.patient_id) { // Admin pode filtrar por paciente
        whereClauses.push('patient_id = ?');
        params.push(filters.patient_id);
    }

    if (filters.dentist_id) {
      whereClauses.push('dentist_id = ?');
      params.push(filters.dentist_id);
    }
    if (filters.date_from) {
      whereClauses.push('appointment_date >= ?');
      params.push(filters.date_from);
    }
    if (filters.date_to) {
      whereClauses.push('appointment_date <= ?');
      params.push(filters.date_to);
    }
    if (filters.status) {
      whereClauses.push('status = ?');
      params.push(filters.status);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }
    
    query += ' ORDER BY appointment_date DESC, appointment_time DESC';

    return executeQuery<AppointmentDetailed>(query, params);
  }

  /**
   * Encontrar um agendamento por ID com detalhes.
   */
  static async findById(id: number): Promise<AppointmentDetailed | null> {
    return executeQuerySingle<AppointmentDetailed>('SELECT * FROM appointments_detailed WHERE id = ?', [id]);
  }

  /**
   * Criar um novo agendamento.
   */
  static async create(data: CreateAppointmentData & { patient_id: number, end_time: string, total_price: number }): Promise<Appointment> {
    const { patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, notes, total_price } = data;
    
    // Usar pool.execute para garantir que o resultado do INSERT seja capturado corretamente
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, notes, total_price, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, notes, total_price, patient_id]
    );

    const newAppointmentId = result.insertId;
    const newAppointment = await executeQuerySingle<Appointment>('SELECT * FROM appointments WHERE id = ?', [newAppointmentId]);
    
    if (!newAppointment) {
        throw new Error("Falha ao criar o agendamento e recuperá-lo.");
    }
    return newAppointment;
  }

  /**
   * Atualizar o status de um agendamento (confirmar, cancelar, etc.).
   */
  static async updateStatus(id: number, data: UpdateAppointmentStatusData, userId: number): Promise<Appointment> {
    const { status, cancellation_reason, notes } = data;
    
    const setClauses = ['status = ?'];
    const params: (string | number | null)[] = [status];

    if (status === 'confirmed') {
        setClauses.push('confirmed_by = ?');
        params.push(userId);
    } else if (status === 'cancelled') {
        setClauses.push('cancelled_by = ?');
        params.push(userId);
        if (cancellation_reason) {
            setClauses.push('cancellation_reason = ?');
            params.push(cancellation_reason);
        }
    }

    if (notes) {
        setClauses.push('notes = ?');
        params.push(notes);
    }
    
    const [result] = await pool.execute<ResultSetHeader>(
        `UPDATE appointments SET ${setClauses.join(', ')} WHERE id = ?`,
        [...params, id]
    );

    if (result.affectedRows === 0) {
        throw new NotFoundError('Agendamento', id);
    }

    const updatedAppointment = await executeQuerySingle<Appointment>('SELECT * FROM appointments WHERE id = ?', [id]);
    if (!updatedAppointment) {
        throw new NotFoundError('Agendamento', id);
    }
    return updatedAppointment;
  }
}

export default AppointmentModel;