import { Router } from 'express';
import { login, logout, register, profile } from '../controllers/auth.controller.js';
import { authRequired } from '../middlewares/validateToken.js';

const router = Router();

// Register Route
router.post('/register', register);

// Login Route
router.post('/login', login);

//Ruta para cerrar sesion
router.post('/logout', logout);

//Ruta para obtener el perfil del usuario
router.get('/profile', authRequired, profile);
 
export default router;