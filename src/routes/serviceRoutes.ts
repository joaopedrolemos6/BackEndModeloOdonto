// Caminho do arquivo: backendmodeloodonto/src/routes/serviceRoutes.ts

import { Router } from 'express';
import { ServiceController } from '../controllers/ServiceController';
// CORREÇÃO: Usando authenticateToken e requireAdmin
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { validate } from '../middlewares/validators';
import { createServiceSchema, updateServiceSchema } from '../utils/validators';

const router = Router();

router.get('/', ServiceController.getAllServices);
router.get('/:id', ServiceController.getServiceById);

// Usa os middlewares corretos para as rotas de admin
router.use(authenticateToken, requireAdmin);

router.post('/', validate(createServiceSchema), ServiceController.createService);
router
  .route('/:id')
  .patch(validate(updateServiceSchema), ServiceController.updateService)
  .delete(ServiceController.deleteService);

export default router;