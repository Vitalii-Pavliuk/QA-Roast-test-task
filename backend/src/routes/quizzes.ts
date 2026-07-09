import { Router } from 'express';
import { quizController } from '../controllers/quizController';

const router = Router();

router.post('/', quizController.create);
router.get('/', quizController.list);
router.get('/:id', quizController.getOne);
router.delete('/:id', quizController.remove);

export default router;
