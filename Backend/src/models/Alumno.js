import mongoose from "mongoose";

const alumnoSchema = new mongoose.Schema({
  matricula: {
    type: String,
    required: true,
    unique: true
  },
  nombre: {
    type: String,
    required: true
  },
  carrera: {
    type: String,
    required: true
  },
  escuelaServicio: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["Realizando", "Terminado", "Cancelado"],
    default: "Realizando"
  },
  fechaInicio: {
    type: Date,
    default: Date.now
  },
  fechaFin: {
    type: Date
  },
  observaciones: {
    type: String
  }
}, {
  timestamps: true
});

export default mongoose.model("Alumno", alumnoSchema);

