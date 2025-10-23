import { Router } from "express";
import { getFiltros } from "../controllers/filtrosController.js";

const router = Router();

router.get("/", getFiltros);

export default router;
