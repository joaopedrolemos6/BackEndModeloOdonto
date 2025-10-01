// src/controllers/AppointmentController.ts

import { Request, Response } from 'express';
import { catchAsync } from '@/middlewares/errorHandler';
import AppointmentModel from '@/models/AppointmentModel';
import ServiceModel from '@/models/ServiceModel';
import UserModel from '@/models/user';
import { createAppointmentSchema, updateAppointmentStatusSchema } from '@/utils/validators';
import { AuthenticatedRequest } from '@/types';
import { NotFoundError, AuthorizationError } from '@/utils/errors';

export class AppointmentController {
  /**
   * Criar um novo agendamento (aberto para convidados)
   */
  static createAppointment = catchAsync(async (req: Request, res: Response) => {
    // 1. Valida os dados do agendamento e do paciente vindos do formulário
    const validatedData = createAppointmentSchema.parse(req.body);
    const { name, email, phone } = validatedData;

    // 2. Encontra ou cria um registro de paciente com base no email
    const patient = await UserModel.findOrCreateGuest({ name, email, phone });

    // 3. Busca o serviço para obter a duração e o preço
    const service = await ServiceModel.findById(validatedData.service_id);
    if (!service) {
        throw new NotFoundError('Serviço', validatedData.service_id);
    }
    
    // 4. Calcula o horário de término do agendamento
    const startTime = new Date(`${validatedData.appointment_date}T${validatedData.appointment_time}`);
    const endTime = new Date(startTime.getTime() + service.duration_minutes * 60000);
    const endTimeString = endTime.toTimeString().split(' ')[0];

    // 5. Monta o payload final com todos os dados necessários
    const appointmentData = {
        ...validatedData,
        patient_id: patient.id,
        end_time: endTimeString,
        total_price: service.price,
    };

    // 6. Cria o agendamento no banco de dados
    const newAppointment = await AppointmentModel.create(appointmentData);
    res.status(201).json({ success: true, data: newAppointment, message: 'Agendamento criado com sucesso.' });
  });

  /**
   * Listar agendamentos (requer autenticação)
   */
  static getAllAppointments = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AuthorizationError('Autenticação necessária para ver os agendamentos.');
    }
    const appointments = await AppointmentModel.findAll(req.query, req.user);
    res.status(200).json({ success: true, data: appointments });
  });

  /**
   * Obter um agendamento específico (requer autenticação)
   */
  static getAppointmentById = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const appointmentId = parseInt(req.params.id);
    const appointment = await AppointmentModel.findById(appointmentId);
    
    if (!appointment) {
      throw new NotFoundError('Agendamento', appointmentId);
    }
    
    // Paciente só pode ver seus próprios agendamentos
    if (req.user!.role === 'patient' && appointment.patient_id !== req.user!.id) {
        throw new AuthorizationError('Você não tem permissão para ver este agendamento.');
    }

    res.status(200).json({ success: true, data: appointment });
  });
  
  /**
   * Atualizar status de um agendamento (requer autenticação)
   */
  static updateAppointmentStatus = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
      const appointmentId = parseInt(req.params.id);
      const validatedData = updateAppointmentStatusSchema.parse(req.body);
      
      const updatedAppointment = await AppointmentModel.updateStatus(appointmentId, validatedData, req.user!.id);
      res.status(200).json({ success: true, data: updatedAppointment, message: `Agendamento ${validatedData.status} com sucesso.`});
  });
}

export default AppointmentController;