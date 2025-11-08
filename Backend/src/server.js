import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { connectDB } from "./libs/mongo.js";

import escuelasRoutes from "./routes/escuelas.routes.js";
import filtrosRoutes from "./routes/filtros.routes.js";
import alumnosRoutes from "./routes/alumnos.routes.js";
import estadisticasRoutes from "./routes/estadisticas.routes.js";
import authRoutes from "./routes/user.routes.js";

dotenv.config(); // antes de connectDB()

const app = express();

// 👉 CORS con credenciales para el front en :3000
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));

app.use(cookieParser());      // 👉 para leer req.cookies.token
app.use(express.json());

// Rutas API
app.use("/api/escuelas", escuelasRoutes);
app.use("/api/filtros", filtrosRoutes);
app.use("/api/alumnos", alumnosRoutes);
app.use("/api/estadisticas", estadisticasRoutes);

// Rutas de auth (login/register/profile/logout)
app.use("/api", authRoutes);

// Healthcheck
app.get("/", (req, res) => {
  res.json({ message: "Backend funcionando correctamente", timestamp: new Date().toISOString() });
});

// 404 opcional en JSON
app.use((req, res) => res.status(404).json({ error: "Not found" }));

// Arranque
const startServer = async () => {
  try {
    await connectDB();
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`✅ Servidor escuchando en puerto ${PORT}`);
      console.log(`🌐 Backend: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
