import { Router } from 'express';
// A CORREÇÃO ESTÁ AQUI: usamos { AdminController } em vez de AdminController
import { AdminController } from '../controllers/AdminController';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// Middleware para garantir que apenas administradores acessem estas rotas
router.use(authenticate, authorize(['admin']));

// Rotas do painel administrativo
router.get('/stats', AdminController.getDashboardStats);
router.get('/calendar', AdminController.getCalendarAppointments);

export default router;