// Caminho do arquivo: backendmodeloodonto/src/routes/appointmentRoutes.ts

import { Router } from 'express';
import { AppointmentController } from '../controllers/AppointmentController';
// ✅ CORREÇÃO: 'authenticate' importado com chaves.
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validators';
import {
  createAppointmentSchema,
  updateAppointmentSchema,
} from '../utils/validators';

const router = Router();

// Rotas públicas
router.post(
  '/',
  validate(createAppointmentSchema),
  AppointmentController.createAppointment
);
router.get('/available-times', AppointmentController.getAvailableTimes);

// Rotas protegidas (requerem login)
router.use(authenticate);

router.get('/', AppointmentController.getAllAppointments);
router
  .route('/:id')
  .get(AppointmentController.getAppointmentById)
  .patch(
    validate(updateAppointmentSchema),
    AppointmentController.updateAppointment
  )
  .delete(AppointmentController.deleteAppointment);

export default router;