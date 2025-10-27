import mongoose from "mongoose";

export const getEstadisticas = async (req, res) => {
  try {
    // Obtener estadísticas de alumnos
    const totalAlumnos = await mongoose.connection.db.collection("alumnos").countDocuments();
    
    // Alumnos por status
    const alumnosRealizando = await mongoose.connection.db.collection("alumnos").countDocuments({
      status: "Realizando"
    });
    
    const alumnosTerminados = await mongoose.connection.db.collection("alumnos").countDocuments({
      status: "Terminado"
    });
    
    const alumnosCancelados = await mongoose.connection.db.collection("alumnos").countDocuments({
      status: "Cancelado"
    });
    
    // Obtener estadísticas de escuelas
    const totalEscuelas = await mongoose.connection.db.collection("escuelas").countDocuments();
    
    // Obtener carreras únicas
    const carrerasUnicas = await mongoose.connection.db.collection("alumnos").distinct("carrera");
    const totalCarreras = carrerasUnicas.length;
    
    // Obtener alumnos por carrera (nivel educativo)
    const alumnosPorCarrera = await mongoose.connection.db.collection("alumnos").aggregate([
      {
        $group: {
          _id: "$carrera",
          total: { $sum: 1 },
          realizando: {
            $sum: { $cond: [{ $eq: ["$status", "Realizando"] }, 1, 0] }
          },
          terminados: {
            $sum: { $cond: [{ $eq: ["$status", "Terminado"] }, 1, 0] }
          },
          cancelados: {
            $sum: { $cond: [{ $eq: ["$status", "Cancelado"] }, 1, 0] }
          }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]).toArray();
    
    // Obtener alumnos por status con detalles
    const alumnosPorStatus = await mongoose.connection.db.collection("alumnos").aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]).toArray();
    
    // Obtener escuelas por estado
    const escuelasPorEstado = await mongoose.connection.db.collection("escuelas").aggregate([
      {
        $group: {
          _id: "$NOM_ENT",
          count: { $sum: 1 }
        }
      },
      {
        $match: {
          _id: { $ne: null }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]).toArray();
    
    // Obtener escuelas por municipio
    const escuelasPorMunicipio = await mongoose.connection.db.collection("escuelas").aggregate([
      {
        $group: {
          _id: "$NOM_MUN",
          count: { $sum: 1 }
        }
      },
      {
        $match: {
          _id: { $ne: null }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]).toArray();
    
    // Obtener distribución de alumnos por escuela (top 10)
    const alumnosPorEscuela = await mongoose.connection.db.collection("alumnos").aggregate([
      {
        $group: {
          _id: "$escuelaServicio",
          count: { $sum: 1 },
          realizando: {
            $sum: { $cond: [{ $eq: ["$status", "Realizando"] }, 1, 0] }
          }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]).toArray();
    
    // Actividad reciente (últimos 30 días)
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);
    
    const actividadReciente = await mongoose.connection.db.collection("alumnos").countDocuments({
      createdAt: { $gte: hace30Dias }
    });

    const estadisticas = {
      resumen: {
        totalAlumnos,
        alumnosRealizando,
        alumnosTerminados,
        alumnosCancelados,
        totalEscuelas,
        totalCarreras,
        actividadReciente
      },
      alumnosPorCarrera,
      alumnosPorStatus,
      escuelasPorEstado,
      escuelasPorMunicipio,
      alumnosPorEscuela
    };

    res.json(estadisticas);
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};
