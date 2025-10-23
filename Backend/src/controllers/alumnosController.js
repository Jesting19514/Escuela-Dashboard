import Alumno from "../models/Alumno.js";
import mongoose from "mongoose";

export const getAlumnos = async (req, res) => {
  try {
    const {
      matricula,
      nombre,
      carrera,
      escuelaServicio,
      status,
      q,
      page = 1,
      limit = 20,
    } = req.query;

    // Construcción del filtro
    const filtro = {};

    if (matricula) filtro.matricula = { $regex: matricula, $options: "i" };
    if (nombre) filtro.nombre = { $regex: nombre, $options: "i" };
    if (carrera) filtro.carrera = { $regex: carrera, $options: "i" };
    if (escuelaServicio) filtro.escuelaServicio = { $regex: escuelaServicio, $options: "i" };
    if (status) filtro.status = status;
    
    // Búsqueda general
    if (q) {
      filtro.$or = [
        { matricula: { $regex: q, $options: "i" } },
        { nombre: { $regex: q, $options: "i" } },
        { carrera: { $regex: q, $options: "i" } },
        { escuelaServicio: { $regex: q, $options: "i" } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    // Contar total
    const total = await Alumno.countDocuments(filtro);

    // Obtener alumnos paginados
    const alumnos = await Alumno.find(filtro)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      total,
      results: alumnos,
    });
  } catch (error) {
    console.error("❌ Error al obtener alumnos:", error);
    res.status(500).json({ message: "Error al obtener alumnos" });
  }
};

export const getAlumnoById = async (req, res) => {
  try {
    const { id } = req.params;
    const alumno = await Alumno.findById(id);
    
    if (!alumno) {
      return res.status(404).json({ message: "Alumno no encontrado" });
    }
    
    res.json(alumno);
  } catch (error) {
    console.error("❌ Error al obtener alumno:", error);
    res.status(500).json({ message: "Error al obtener alumno" });
  }
};

export const createAlumno = async (req, res) => {
  try {
    const alumno = new Alumno(req.body);
    await alumno.save();
    res.status(201).json(alumno);
  } catch (error) {
    console.error("❌ Error al crear alumno:", error);
    res.status(500).json({ message: "Error al crear alumno" });
  }
};

export const updateAlumno = async (req, res) => {
  try {
    const { id } = req.params;
    const alumno = await Alumno.findByIdAndUpdate(id, req.body, { new: true });
    
    if (!alumno) {
      return res.status(404).json({ message: "Alumno no encontrado" });
    }
    
    res.json(alumno);
  } catch (error) {
    console.error("❌ Error al actualizar alumno:", error);
    res.status(500).json({ message: "Error al actualizar alumno" });
  }
};

export const deleteAlumno = async (req, res) => {
  try {
    const { id } = req.params;
    const alumno = await Alumno.findByIdAndDelete(id);
    
    if (!alumno) {
      return res.status(404).json({ message: "Alumno no encontrado" });
    }
    
    res.json({ message: "Alumno eliminado correctamente" });
  } catch (error) {
    console.error("❌ Error al eliminar alumno:", error);
    res.status(500).json({ message: "Error al eliminar alumno" });
  }
};

export const getEscuelas = async (req, res) => {
  try {
    const { nombre, estado, municipio, ciudad, matricula } = req.query;
    
    // Conexión directa a la colección de escuelas
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);
    
    // Construcción del filtro
    const filtro = {};
    
    if (nombre) filtro.NOMBRECT = { $regex: nombre, $options: "i" };
    if (estado) filtro.NOM_ENT = { $regex: `^${estado}$`, $options: "i" };
    if (municipio) filtro.NOM_MUN = { $regex: `^${municipio}$`, $options: "i" };
    if (ciudad) filtro.NOM_LOC = { $regex: ciudad, $options: "i" };
    if (matricula) filtro.CCT = { $regex: matricula, $options: "i" };
    
    // Obtener escuelas con proyección para solo nombre y ubicación
    const escuelas = await col
      .find(filtro, {
        projection: {
          NOMBRECT: 1,
          NOM_ENT: 1,
          NOM_MUN: 1,
          NOM_LOC: 1,
          CCT: 1,
          _id: 1
        }
      })
      .limit(100) // Limitar resultados para performance
      .toArray();
    
    res.json(escuelas);
  } catch (error) {
    console.error("❌ Error al obtener escuelas:", error);
    res.status(500).json({ message: "Error al obtener escuelas" });
  }
};

export const getEstados = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);
    
    const estados = await col.distinct("NOM_ENT");
    res.json(estados.sort());
  } catch (error) {
    console.error("❌ Error al obtener estados:", error);
    res.status(500).json({ message: "Error al obtener estados" });
  }
};

export const getMunicipios = async (req, res) => {
  try {
    const { estado } = req.query;
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);
    
    const filtro = estado ? { NOM_ENT: estado } : {};
    const municipios = await col.distinct("NOM_MUN", filtro);
    res.json(municipios.sort());
  } catch (error) {
    console.error("❌ Error al obtener municipios:", error);
    res.status(500).json({ message: "Error al obtener municipios" });
  }
};

export const getCiudades = async (req, res) => {
  try {
    const { estado, municipio } = req.query;
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);
    
    const filtro = {};
    if (estado) filtro.NOM_ENT = estado;
    if (municipio) filtro.NOM_MUN = municipio;
    
    const ciudades = await col.distinct("NOM_LOC", filtro);
    res.json(ciudades.sort());
  } catch (error) {
    console.error("❌ Error al obtener ciudades:", error);
    res.status(500).json({ message: "Error al obtener ciudades" });
  }
};
