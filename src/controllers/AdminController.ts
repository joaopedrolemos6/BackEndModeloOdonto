// src/controllers/AdminController.ts

import { Request, Response } from 'express';
import { catchAsync } from '@/utils/catchAsync';
import UserModel from '@/models/user';
import AppointmentModel from '@/models/AppointmentModel';
import { executeQuerySingle } from '@/database/connection';

export class AdminController {
  /**
   * Obter estatísticas gerais para o dashboard
   */
  static getDashboardStats = catchAsync(async (req: Request, res: Response) => {
    const userStats = await UserModel.getStats();
    
    const appointmentStats = await executeQuerySingle<any>(
        `SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
         FROM appointments`
    );

    const dentistCount = await executeQuerySingle<any>(`SELECT COUNT(*) as total FROM dentists WHERE is_active = TRUE`);

    const stats = {
        users: userStats,
        appointments: {
            total: appointmentStats.total || 0,
            pending: appointmentStats.pending || 0,
            confirmed: appointmentStats.confirmed || 0,
            completed: appointmentStats.completed || 0,
            cancelled: appointmentStats.cancelled || 0,
        },
        dentists: {
            active: dentistCount.total || 0,
        }
    };

    res.status(200).json({ success: true, data: stats });
  });

  /**
   * Obter agendamentos formatados para o FullCalendar
   */
  static getCalendarAppointments = catchAsync(async (req: Request, res: Response) => {
    const { start, end } = req.query;
    if (typeof start !== 'string' || typeof end !== 'string') {
        return res.status(400).json({ success: false, error: 'Parâmetros start e end são obrigatórios.' });
    }
    
    const events = await AppointmentModel.findForCalendar(start, end);
    res.status(200).json(events); // FullCalendar espera um array de eventos diretamente
  });
}

export default AdminController;