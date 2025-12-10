import { Router } from "express";
import { getEscuelas, createEscuela, updateEscuela, deleteEscuela } from "../controllers/escuelasController.js";

const router = Router();

// Ruta principal para obtener escuelas
router.get("/", getEscuelas);
router.post("/", createEscuela);
router.put("/:id", updateEscuela);
router.delete("/:id", deleteEscuela);

export default router;
