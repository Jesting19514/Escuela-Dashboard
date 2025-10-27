"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function MunicipiosChart({ data, isLoading }) {
  if (isLoading || !data) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="text-gray-400">Cargando datos...</div>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    municipio: item._id || "Sin especificar",
    escuelas: item.count
  }));

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 30, left: 100, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" tick={{ fontSize: 12, fill: "#6B7280" }} />
          <YAxis
            dataKey="municipio"
            type="category"
            tick={{ fontSize: 11, fill: "#6B7280" }}
            width={90}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
            }}
            formatter={(value) => [`${value} escuelas`, "Cantidad"]}
          />
          <Bar dataKey="escuelas" fill="#6B7280" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

