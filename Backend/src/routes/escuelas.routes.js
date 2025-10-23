import { Router } from "express";
import { getEscuelas } from "../controllers/escuelasController.js";

const router = Router();

// Ruta principal para obtener escuelas
router.get("/", getEscuelas);

export default router;
