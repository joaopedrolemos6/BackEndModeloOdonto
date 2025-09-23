// src/controllers/DentistController.ts

import { Request, Response } from 'express';
import { catchAsync } from '@/middlewares/errorHandler';
import DentistModel from '@/models/DentistModel';
import { createDentistSchema, updateDentistSchema, availabilityQuerySchema } from '@/utils/validators';
import { NotFoundError } from '@/utils/errors';

export class DentistController {
  /**
   * Criar novo dentista (Apenas Admin)
   */
  static createDentist = catchAsync(async (req: Request, res: Response) => {
    const validatedData = createDentistSchema.parse(req.body);
    const newDentist = await DentistModel.create(validatedData);
    res.status(201).json({ success: true, data: newDentist, message: 'Dentista criado com sucesso.' });
  });

  /**
   * Listar todos os dentistas
   */
  static getAllDentists = catchAsync(async (req: Request, res: Response) => {
    const dentists = await DentistModel.findAll();
    res.status(200).json({ success: true, data: dentists });
  });

  /**
   * Obter um dentista pelo ID
   */
  static getDentistById = catchAsync(async (req: Request, res: Response) => {
    const dentistId = parseInt(req.params.id);
    const dentist = await DentistModel.findById(dentistId);
    if (!dentist) {
      throw new NotFoundError('Dentista', dentistId);
    }
    res.status(200).json({ success: true, data: dentist });
  });

  /**
   * Atualizar um dentista (Apenas Admin)
   */
  static updateDentist = catchAsync(async (req: Request, res: Response) => {
    const dentistId = parseInt(req.params.id);
    const validatedData = updateDentistSchema.parse(req.body);
    const updatedDentist = await DentistModel.update(dentistId, validatedData);
    res.status(200).json({ success: true, data: updatedDentist, message: 'Dentista atualizado com sucesso.' });
  });

  /**
   * Desativar um dentista (Apenas Admin)
   */
  static deleteDentist = catchAsync(async (req: Request, res: Response) => {
    const dentistId = parseInt(req.params.id);
    await DentistModel.deactivate(dentistId);
    res.status(200).json({ success: true, message: 'Dentista desativado com sucesso.' });
  });
  
  /**
   * Obter disponibilidade de um dentista
   */
  static getDentistAvailability = catchAsync(async (req: Request, res: Response) => {
    const dentistId = parseInt(req.params.id);
    const { date_from, date_to } = availabilityQuerySchema.parse(req.query);
    const availability = await DentistModel.getAvailability(dentistId, date_from, date_to);
    res.status(200).json({ success: true, data: availability });
  });
}

export default DentistController;