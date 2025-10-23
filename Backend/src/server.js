import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./libs/mongo.js";
import escuelasRoutes from "./routes/escuelas.routes.js";
import filtrosRoutes from "./routes/filtros.routes.js";
import alumnosRoutes from "./routes/alumnos.routes.js";

dotenv.config(); // <── Esto DEBE estar antes de connectDB()

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/escuelas", escuelasRoutes);
app.use("/api/filtros", filtrosRoutes);
app.use("/api/alumnos", alumnosRoutes);

app.listen(process.env.PORT || 4000, () => {
  console.log(`✅ Servidor escuchando en puerto ${process.env.PORT || 4000}`);
});
