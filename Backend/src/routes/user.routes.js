import { Router } from 'express';
import { login, register, logout, profile, updateProfile, listUsers, updateUserAdmin, deleteUserAdmin } from '../controllers/auth.controller.js';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js'; // 👈 IMPORTANTE

import { validateSchema } from '../middlewares/validateSchema.js';
import { registerSchema, loginSchema } from "../schemas/auth.schemas.js";

const router = Router();

// SOLO ADMIN PUEDE REGISTRAR USUARIOS
router.post(
  '/register',
  authRequired,
  isAdmin,
  validateSchema(registerSchema),
  register
);

router.post('/login', validateSchema(loginSchema), login);
router.post('/logout', logout);

router.get('/profile', authRequired, profile);
router.put('/profile', authRequired, updateProfile);
router.get('/users', authRequired, isAdmin, listUsers);
router.put('/users/:id', authRequired, isAdmin, updateUserAdmin);
router.delete('/users/:id', authRequired, isAdmin, deleteUserAdmin);

export default router;
