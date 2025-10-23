import mongoose from "mongoose";

const escuelaSchema = new mongoose.Schema({
  nombre: String,
  nivel: Number,
  modalidad: Number,
  direccion: String,
  ubicacion: {
    type: { type: String, enum: ["Point"], required: true },
    coordinates: { type: [Number], required: true },
  },
});

escuelaSchema.index({ ubicacion: "2dsphere" });

export default mongoose.model("Escuela", escuelaSchema);
