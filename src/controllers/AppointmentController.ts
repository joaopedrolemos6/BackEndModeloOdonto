// src/controllers/AppointmentController.ts

import { Response } from 'express';
import { catchAsync } from '@/middlewares/errorHandler';
import AppointmentModel from '@/models/AppointmentModel';
import { createAppointmentWithBusinessRulesSchema, updateAppointmentStatusSchema } from '@/utils/validators';
import { AuthenticatedRequest } from '@/types';
import { NotFoundError, AuthorizationError } from '@/utils/errors';
import ServiceModel from '@/models/ServiceModel';

export class AppointmentController {
  /**
   * Criar um novo agendamento
   */
  static createAppointment = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const patientId = req.user!.id;
    const validatedData = createAppointmentWithBusinessRulesSchema.parse(req.body);

    // Buscar duração e preço do serviço
    const service = await ServiceModel.findById(validatedData.service_id);
    if (!service) {
        throw new NotFoundError('Serviço', validatedData.service_id);
    }
    
    // Calcular horário de término
    const startTime = new Date(`${validatedData.appointment_date}T${validatedData.appointment_time}`);
    const endTime = new Date(startTime.getTime() + service.duration_minutes * 60000);
    const endTimeString = endTime.toTimeString().split(' ')[0];

    const appointmentData = {
        ...validatedData,
        patient_id: patientId,
        end_time: endTimeString,
        total_price: service.price,
    };

    const newAppointment = await AppointmentModel.create(appointmentData);
    res.status(201).json({ success: true, data: newAppointment, message: 'Agendamento criado com sucesso.' });
  });

  /**
   * Listar agendamentos (Admin vê todos, paciente vê apenas os seus)
   */
  static getAllAppointments = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const appointments = await AppointmentModel.findAll(req.query, req.user!);
    res.status(200).json({ success: true, data: appointments });
  });

  /**
   * Obter um agendamento específico
   */
  static getAppointmentById = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const appointmentId = parseInt(req.params.id);
    const appointment = await AppointmentModel.findById(appointmentId);
    
    if (!appointment) {
      throw new NotFoundError('Agendamento', appointmentId);
    }
    
    // Garantir que o paciente só possa ver seus próprios agendamentos
    if (req.user!.role === 'patient' && appointment.patient_id !== req.user!.id) {
        throw new AuthorizationError('Você não tem permissão para ver este agendamento.');
    }

    res.status(200).json({ success: true, data: appointment });
  });
  
  /**
   * Cancelar ou confirmar um agendamento
   */
  static updateAppointmentStatus = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
      const appointmentId = parseInt(req.params.id);
      const validatedData = updateAppointmentStatusSchema.parse(req.body);
      
      const updatedAppointment = await AppointmentModel.updateStatus(appointmentId, validatedData, req.user!.id);
      res.status(200).json({ success: true, data: updatedAppointment, message: `Agendamento ${validatedData.status} com sucesso.`});
  });
}

export default AppointmentController;