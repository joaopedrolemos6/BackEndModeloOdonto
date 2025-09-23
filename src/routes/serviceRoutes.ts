// src/routes/serviceRoutes.ts

import { Router } from 'express';
import ServiceController from '@/controllers/ServiceController';
import { authenticateToken, requireAdmin } from '@/middlewares/auth';
import { validateContentType } from '@/middlewares/errorHandler';

const router = Router();

// --- Rotas Públicas ---
// GET /api/v1/services -> Listar todos os serviços ativos
router.get('/', ServiceController.getAllServices);

// GET /api/v1/services/:id -> Obter um serviço específico
router.get('/:id', ServiceController.getServiceById);

// --- Rotas Protegidas (Apenas Admin) ---
router.use(authenticateToken, requireAdmin);

// POST /api/v1/services -> Criar um novo serviço
router.post('/', validateContentType, ServiceController.createService);

// PUT /api/v1/services/:id -> Atualizar um serviço
router.put('/:id', validateContentType, ServiceController.updateService);

// DELETE /api/v1/services/:id -> Desativar um serviço
router.delete('/:id', ServiceController.deleteService);

export default router;