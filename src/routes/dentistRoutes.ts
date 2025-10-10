// Caminho do arquivo: backendmodeloodonto/src/routes/dentistRoutes.ts

import { Router } from 'express';
import { DentistController } from '../controllers/DentistController';
// CORREÇÃO: Usando authenticateToken e requireAdmin
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { validate } from '../middlewares/validators';
import { createDentistSchema, updateDentistSchema } from '../utils/validators';

const router = Router();

router.get('/', DentistController.getAllDentists);

// Usa os middlewares corretos para as rotas de admin
router.use(authenticateToken, requireAdmin);

router.post('/', validate(createDentistSchema), DentistController.createDentist);
router
  .route('/:id')
  .get(DentistController.getDentistById)
  .patch(validate(updateDentistSchema), DentistController.updateDentist)
  .delete(DentistController.deleteDentist);

export default router;