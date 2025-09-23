// src/routes/dentistRoutes.ts

import { Router } from 'express';
import DentistController from '@/controllers/DentistController';
import { authenticateToken, requireAdmin } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/errorHandler';

const router = Router();

// --- Rotas Públicas ---
// Qualquer pessoa pode ver a lista de dentistas e seus detalhes

// GET /api/v1/dentists -> Listar todos os dentistas ativos
router.get('/', DentistController.getAllDentists);

// GET /api/v1/dentists/:id -> Obter um dentista específico
router.get('/:id', DentistController.getDentistById);

// GET /api/v1/dentists/:id/availability -> Obter disponibilidade de um dentista
router.get('/:id/availability', DentistController.getDentistAvailability);


// --- Rotas Protegidas (Apenas Admin) ---
router.use(authenticateToken, requireAdmin);

// POST /api/v1/dentists -> Criar novo dentista
router.post('/', validateContentType, DentistController.createDentist);

// PUT /api/v1/dentists/:id -> Atualizar um dentista
router.put('/:id', validateContentType, DentistController.updateDentist);

// DELETE /api/v1/dentists/:id -> Desativar um dentista
router.delete('/:id', DentistController.deleteDentist);

export default router;