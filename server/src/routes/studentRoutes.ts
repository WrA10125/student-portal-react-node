import { Router } from 'express';
import { register, login, getAllStudents, updateStudent, deleteStudent } from '../controllers/studentController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes (Require JWT token)
router.get('/students', authenticate as any, getAllStudents);
router.put('/student/:id', authenticate as any, updateStudent);
router.delete('/student/:id', authenticate as any, deleteStudent);

export default router;
