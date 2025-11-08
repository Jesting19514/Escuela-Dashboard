import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./libs/mongo.js";
import escuelasRoutes from "./routes/escuelas.routes.js";
import filtrosRoutes from "./routes/filtros.routes.js";
import alumnosRoutes from "./routes/alumnos.routes.js";
import estadisticasRoutes from "./routes/estadisticas.routes.js";
import authRoutes from './routes/user.routes.js';

dotenv.config(); // <── Esto DEBE estar antes de connectDB()

const app = express();
app.use(cors());
app.use(express.json());

// Configurar rutas
app.use("/api/escuelas", escuelasRoutes);
app.use("/api/filtros", filtrosRoutes);
app.use("/api/alumnos", alumnosRoutes);
app.use("/api/estadisticas", estadisticasRoutes);


//Rutas Login
app.use('/api/', authRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ message: "Backend funcionando correctamente", timestamp: new Date().toISOString() });
});

// Iniciar servidor después de conectar a la base de datos
const startServer = async () => {
  try {
    await connectDB();
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`✅ Servidor escuchando en puerto ${PORT}`);
      console.log(`🌐 Backend disponible en: http://localhost:${PORT}`);
      console.log(`📊 Estadísticas disponibles en: http://localhost:${PORT}/api/estadisticas`);
    });
  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

startServer();
