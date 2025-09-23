// src/routes/appointmentRoutes.ts

import { Router } from 'express';
import AppointmentController from '@/controllers/AppointmentController';
import { authenticateToken, requireAdmin } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/errorHandler';

const router = Router();

// Todas as rotas de agendamento requerem que o usuário esteja logado
router.use(authenticateToken);

// GET /api/v1/appointments -> Listar agendamentos (admin vê todos, paciente vê os seus)
router.get('/', AppointmentController.getAllAppointments);

// POST /api/v1/appointments -> Criar um novo agendamento
router.post('/', validateContentType, AppointmentController.createAppointment);

// GET /api/v1/appointments/:id -> Obter um agendamento específico (com verificação de permissão no controller)
router.get('/:id', AppointmentController.getAppointmentById);

// PUT /api/v1/appointments/:id/status -> Atualizar o status (confirmar/cancelar)
router.put('/:id/status', validateContentType, AppointmentController.updateAppointmentStatus);

export default router;