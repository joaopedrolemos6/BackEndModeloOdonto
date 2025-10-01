// src/routes/appointmentRoutes.ts

import { Router } from 'express';
import AppointmentController from '@/controllers/AppointmentController';
import { authenticateToken } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/errorHandler';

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

export default router;