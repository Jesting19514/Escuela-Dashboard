import { Router } from 'express';
import { login, register, logout, profile, updateProfile } from '../controllers/auth.controller.js';
import { authRequired } from '../middlewares/validateToken.js';

import { validateSchema } from '../middlewares/validateSchema.js';
import { registerSchema, loginSchema } from "../schemas/auth.schemas.js";

const router = Router();

router.post('/register', validateSchema(registerSchema), register);
router.post('/login', validateSchema(loginSchema), login);
router.post('/logout', logout);

//Obtener perfil
router.get('/profile', authRequired, profile);

// Actualizar perfil
router.put('/profile', authRequired, updateProfile);

export default router;
