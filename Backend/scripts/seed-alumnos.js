import mongoose from "mongoose";
import Alumno from "../src/models/Alumno.js";
import dotenv from "dotenv";

dotenv.config();

const alumnosEjemplo = [
  {
    matricula: "2024001",
    nombre: "María González Pérez",
    carrera: "Educación Primaria",
    escuelaServicio: "ESCUELA PRIMARIA BENITO JUAREZ",
    status: "Realizando",
    fechaInicio: new Date("2024-01-15"),
    observaciones: "Excelente desempeño académico"
  },
  {
    matricula: "2024002",
    nombre: "Carlos Rodríguez López",
    carrera: "Educación Preescolar",
    escuelaServicio: "JARDIN DE NIÑOS MARIA MONTESSORI",
    status: "Realizando",
    fechaInicio: new Date("2024-01-20"),
    observaciones: "Muy creativo con los niños"
  },
  {
    matricula: "2024003",
    nombre: "Ana Martínez Silva",
    carrera: "Educación Especial",
    escuelaServicio: "CENTRO DE ATENCION MULTIPLE CAM",
    status: "Terminado",
    fechaInicio: new Date("2023-08-15"),
    fechaFin: new Date("2024-01-15"),
    observaciones: "Servicio social completado exitosamente"
  },
  {
    matricula: "2024004",
    nombre: "Luis Hernández García",
    carrera: "Educación Física",
    escuelaServicio: "ESCUELA SECUNDARIA TECNICA NUM. 1",
    status: "Realizando",
    fechaInicio: new Date("2024-02-01"),
    observaciones: "Especialista en deportes"
  },
  {
    matricula: "2024005",
    nombre: "Sofia Ramírez Torres",
    carrera: "Educación Primaria",
    escuelaServicio: "ESCUELA PRIMARIA EMILIANO ZAPATA",
    status: "Cancelado",
    fechaInicio: new Date("2024-01-10"),
    observaciones: "Cancelado por motivos personales"
  },
  {
    matricula: "2024006",
    nombre: "Diego Morales Cruz",
    carrera: "Educación Preescolar",
    escuelaServicio: "JARDIN DE NIÑOS LOS PINOS",
    status: "Realizando",
    fechaInicio: new Date("2024-02-15"),
    observaciones: "Muy paciente con los niños pequeños"
  },
  {
    matricula: "2024007",
    nombre: "Valentina Castro Ruiz",
    carrera: "Educación Especial",
    escuelaServicio: "CENTRO DE ATENCION MULTIPLE CAM NUM. 2",
    status: "Realizando",
    fechaInicio: new Date("2024-01-25"),
    observaciones: "Especializada en autismo"
  },
  {
    matricula: "2024008",
    nombre: "Roberto Jiménez Vega",
    carrera: "Educación Física",
    escuelaServicio: "ESCUELA PRIMARIA MIGUEL HIDALGO",
    status: "Terminado",
    fechaInicio: new Date("2023-09-01"),
    fechaFin: new Date("2024-01-30"),
    observaciones: "Implementó programa de activación física"
  }
];

async function seedAlumnos() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado a MongoDB");

    // Limpiar datos existentes
    await Alumno.deleteMany({});
    console.log("🗑️ Datos anteriores eliminados");

    // Insertar datos de ejemplo
    await Alumno.insertMany(alumnosEjemplo);
    console.log("✅ Datos de ejemplo insertados");

    console.log(`📊 Total de alumnos creados: ${alumnosEjemplo.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error al insertar datos:", error);
    process.exit(1);
  }
}

seedAlumnos();
