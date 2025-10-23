import { Router } from "express";
import escuelasRoutes from "./escuelas.routes.js";
import filtrosRoutes from "./filtros.routes.js";

const router = Router();

router.use("/escuelas", escuelasRoutes);
router.use("/filtros", filtrosRoutes);

export default router;
