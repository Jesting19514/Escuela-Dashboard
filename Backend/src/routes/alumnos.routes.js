import express from "express";
import {
  getAlumnos,
  getAlumnoById,
  createAlumno,
  updateAlumno,
  deleteAlumno,
  getEscuelas,
  getEstados,
  getMunicipios,
  getCiudades
} from "../controllers/alumnosController.js";

const router = express.Router();

router.get("/", getAlumnos);
router.get("/escuelas", getEscuelas);
router.get("/estados", getEstados);
router.get("/municipios", getMunicipios);
router.get("/ciudades", getCiudades);
router.get("/:id", getAlumnoById);
router.post("/", createAlumno);
router.put("/:id", updateAlumno);
router.delete("/:id", deleteAlumno);

export default router;
