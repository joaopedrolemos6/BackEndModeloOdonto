import { ResultSetHeader } from 'mysql2';
import { executeQuery, executeQuerySingle } from '../database/connection';
import { Appointment, AppointmentDetailed, AppointmentStatus, CalendarEvent, CreateAppointmentData } from '../types';
import { NotFoundError } from '../utils/errors';
import { getStatusColor } from '../utils/statusUtils'; // Supondo que você tenha esse utilitário

export class AppointmentModel {
    static async create(data: CreateAppointmentData & { patient_id: number; end_time: string; total_price: number }): Promise<Appointment> {
        const query = `
          INSERT INTO appointments (patient_id, dentist_id, service_id, appointment_date, appointment_time, end_time, status, total_price, notes, created_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
          data.patient_id,
          data.dentist_id,
          data.service_id,
          data.appointment_date,
          data.appointment_time,
          data.end_time,
          data.status || 'pending',
          data.total_price,
          data.notes,
          data.created_by
        ];
        const result = await executeQuery<ResultSetHeader>(query, params);
        const newAppointmentId = result.insertId;
        const newAppointment = await this.findById(newAppointmentId);
        if (!newAppointment) {
          throw new Error('Failed to create or find the new appointment');
        }
        return newAppointment;
    }
    
    static async findAll(filters: any, user: any): Promise<AppointmentDetailed[]> {
        let query = 'SELECT * FROM appointments_detailed';
        const params: any[] = [];
        if(user.role === 'patient'){
            query += ' WHERE patient_id = ?';
            params.push(user.id);
        }
        query += ' ORDER BY appointment_date DESC, appointment_time DESC';
        return await executeQuery<AppointmentDetailed>(query, params);
    }
    
    static async findById(id: number): Promise<AppointmentDetailed | null> {
        const query = 'SELECT * FROM appointments_detailed WHERE id = ?';
        return await executeQuerySingle<AppointmentDetailed>(query, [id]);
    }
    
    static async findForCalendar(startDate: string, endDate: string): Promise<CalendarEvent[]> {
        const appointments = await executeQuery<AppointmentDetailed>(
          'SELECT * FROM appointments_detailed WHERE appointment_date BETWEEN DATE(?) AND DATE(?)',
          [startDate, endDate]
        );
    
        return appointments.map(app => ({
          id: String(app.id),
          title: `${app.patient_name} - ${app.service_name}`,
          start: `${app.appointment_date}T${app.appointment_time}`,
          end: app.end_time ? `${app.appointment_date}T${app.end_time}` : undefined,
          allDay: false,
          color: getStatusColor(app.status as AppointmentStatus),
          extendedProps: {
            patient_name: app.patient_name,
            dentist_name: app.dentist_name,
            service_name: app.service_name,
            status: app.status,
            notes: app.notes,
          },
        }));
    }
    
    static async updateStatus(id: number, data: any, userId: number): Promise<AppointmentDetailed> {
        const query = 'UPDATE appointments SET status = ? WHERE id = ?';
        await executeQuery(query, [data.status, id]);
    
        const updatedAppointment = await this.findById(id);
        if (!updatedAppointment) {
          throw new Error('Failed to fetch updated appointment');
        }
        return updatedAppointment;
    }
}

function getStatusColor(status: AppointmentStatus): string {
    const colors = {
        pending: '#f59e0b',
        confirmed: '#3b82f6',
        completed: '#22c55e',
        cancelled: '#ef4444',
        no_show: '#8b5cf6',
    };
    return colors[status] || '#6b7280';
}

export default AppointmentModel;