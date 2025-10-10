// Caminho do arquivo: backendmodeloodonto/src/routes/adminRoutes.ts

import { Router } from 'express';
// CORREÇÃO: Usando os nomes corretos das suas funções: authenticateToken e requireAdmin
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { AdminController } from '../controllers/AdminController';

const router = Router();

// As rotas agora usam os middlewares corretos
router.use(authenticateToken, requireAdmin);

router.get('/dashboard-stats', AdminController.getDashboardStats);
router.get('/calendar', AdminController.getCalendarAppointments);

export default router;