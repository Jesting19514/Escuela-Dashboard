import { Router } from "express";
import { getEstadisticas } from "../controllers/estadisticasController.js";

const router = Router();

router.get("/", getEstadisticas);

export default router;

