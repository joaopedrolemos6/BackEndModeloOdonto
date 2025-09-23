// src/controllers/ServiceController.ts

import { Request, Response } from 'express';
import { catchAsync } from '@/middlewares/errorHandler';
import ServiceModel from '@/models/ServiceModel';
import { createServiceSchema, updateServiceSchema } from '@/utils/validators';
import { NotFoundError } from '@/utils/errors';

export class ServiceController {
  /**
   * Criar novo serviço (Apenas Admin)
   */
  static createService = catchAsync(async (req: Request, res: Response) => {
    const validatedData = createServiceSchema.parse(req.body);
    const newService = await ServiceModel.create(validatedData);
    res.status(201).json({ success: true, data: newService, message: 'Serviço criado com sucesso.' });
  });

  /**
   * Listar todos os serviços
   */
  static getAllServices = catchAsync(async (req: Request, res: Response) => {
    const services = await ServiceModel.findAll();
    res.status(200).json({ success: true, data: services });
  });

  /**
   * Obter um serviço pelo ID
   */
  static getServiceById = catchAsync(async (req: Request, res: Response) => {
    const serviceId = parseInt(req.params.id);
    const service = await ServiceModel.findById(serviceId);
    if (!service) {
      throw new NotFoundError('Serviço', serviceId);
    }
    res.status(200).json({ success: true, data: service });
  });

  /**
   * Atualizar um serviço (Apenas Admin)
   */
  static updateService = catchAsync(async (req: Request, res: Response) => {
    const serviceId = parseInt(req.params.id);
    const validatedData = updateServiceSchema.parse(req.body);
    const updatedService = await ServiceModel.update(serviceId, validatedData);
    res.status(200).json({ success: true, data: updatedService, message: 'Serviço atualizado com sucesso.' });
  });

  /**
   * Desativar um serviço (Apenas Admin)
   */
  static deleteService = catchAsync(async (req: Request, res: Response) => {
    const serviceId = parseInt(req.params.id);
    await ServiceModel.deactivate(serviceId);
    res.status(200).json({ success: true, message: 'Serviço desativado com sucesso.' });
  });
}

export default ServiceController;