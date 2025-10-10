// Caminho do arquivo: backendmodeloodonto/src/controllers/AdminController.ts

import { Request, Response } from 'express';
import { AppointmentModel } from '../models/AppointmentModel';
import { catchAsync } from '../utils/catchAsync';
import { BadRequestError } from '../utils/errors';

export class AdminController {
  static getDashboardStats = catchAsync(async (req: Request, res: Response) => {
    const stats = await AppointmentModel.getDashboardStats();
    res.status(200).json({ success: true, data: stats });
  });

  /**
   * CORREÇÃO APLICADA:
   * O método foi alterado para buscar agendamentos dinamicamente do banco de dados,
   * em vez de retornar dados estáticos.
   */
  static getCalendarAppointments = catchAsync(async (req: Request, res: Response) => {
    // 1. Extrai as datas de início e fim da query string.
    const { start, end } = req.query;

    // 2. Valida se as datas foram fornecidas.
    if (!start || !end) {
      throw new BadRequestError('As datas de início (start) e fim (end) são obrigatórias.');
    }

    // 3. Busca os agendamentos no banco de dados, já formatados para o calendário.
    const events = await AppointmentModel.findForCalendar(start as string, end as string);

    // 4. Desabilita o cache para garantir que os dados sejam sempre recentes.
    res.set('Cache-Control', 'no-store');

    // 5. Retorna a lista de agendamentos reais.
    res.status(200).json({ success: true, data: events });
  });
}