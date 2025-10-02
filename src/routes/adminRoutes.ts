// src/routes/adminRoutes.ts

import { Router } from 'express';
import AdminController from '@/controllers/AdminController';
import { authenticateToken, requireAdmin } from '@/middlewares/auth';

const router = Router();

// Todas as rotas aqui são protegidas e exigem privilégios de admin
router.use(authenticateToken, requireAdmin);

// GET /api/v1/admin/dashboard -> Obter estatísticas para o dashboard
router.get('/dashboard', AdminController.getDashboardStats);

// GET /api/v1/admin/calendar -> Obter agendamentos para o FullCalendar
router.get('/calendar', AdminController.getCalendarAppointments);

export default router;