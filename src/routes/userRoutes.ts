// Caminho do arquivo: backendmodeloodonto/src/routes/userRoutes.ts

import { Router } from 'express';
// CORREÇÃO: Usando authenticateToken e requireAdmin
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { UserController } from '../controllers/UserController';
import { validate } from '../middlewares/validators';
import { updateMeSchema } from '../utils/validators';

const router = Router();

// Aplica o middleware de autenticação correto
router.use(authenticateToken);

router.get('/me', UserController.getMe);
router.patch('/me', validate(updateMeSchema), UserController.updateMe);
router.delete('/me', UserController.deleteMe);

// Aplica o middleware de autorização correto
router.use(requireAdmin);

router.route('/').get(UserController.getAllUsers);
router.route('/:id').get(UserController.getUser).delete(UserController.deleteUser);

export default router;