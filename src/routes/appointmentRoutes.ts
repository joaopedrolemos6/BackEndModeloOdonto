// src/routes/appointmentRoutes.ts

import { Router } from 'express';
import AppointmentController from '@/controllers/AppointmentController';
import { authenticateToken, requireAdmin } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/validators';

const router = Router();

// ROTA PÚBLICA: Qualquer pessoa pode criar um novo agendamento.
router.post('/', validateContentType, AppointmentController.createAppointment);

// A PARTIR DAQUI, TODAS AS ROTAS REQUEREM AUTENTICAÇÃO
router.use(authenticateToken);

// GET /api/v1/appointments -> Listar agendamentos (paciente vê os seus, admin vê todos)
router.get('/', AppointmentController.getAllAppointments);

// GET /api/v1/appointments/:id -> Obter um agendamento específico
router.get('/:id', AppointmentController.getAppointmentById);

// PUT /api/v1/appointments/:id/status -> Atualizar o status (confirmar/cancelar)
router.put('/:id/status', validateContentType, AppointmentController.updateAppointmentStatus);

// DELETE /api/v1/appointments/:id -> Apagar um agendamento (Apenas Admin)
router.delete('/:id', requireAdmin, AppointmentController.deleteAppointment);

export default router;