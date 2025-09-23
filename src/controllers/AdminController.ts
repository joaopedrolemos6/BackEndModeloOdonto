// src/controllers/AdminController.ts

import { Request, Response } from 'express';
import { catchAsync } from '@/middlewares/errorHandler';
import UserModel from '@/models/user';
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

  // Outros métodos de admin podem ser adicionados aqui
}

export default AdminController;