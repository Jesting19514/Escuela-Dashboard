"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function CarrerasChart({ data, isLoading }) {
  if (isLoading || !data) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="text-gray-400">Cargando datos...</div>
      </div>
    );
  }

  const chartData = data.map((item) => ({
    nombre: item._id.length > 20 ? item._id.substring(0, 20) + "..." : item._id,
    nombreCompleto: item._id,
    "Realizando": item.realizando || 0,
    "Terminados": item.terminados || 0,
    "Cancelados": item.cancelados || 0,
    total: item.total
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-gray-900 mb-2">{data.nombreCompleto}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs text-gray-600">
              <span style={{ color: entry.color }}>●</span> {entry.name}: {entry.value}
            </p>
          ))}
          <p className="text-xs text-gray-900 font-bold mt-1 pt-1 border-t">
            Total: {data.total}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="nombre"
            tick={{ fontSize: 11, fill: "#6B7280" }}
            angle={-15}
            textAnchor="end"
            height={60}
          />
          <YAxis tick={{ fontSize: 12, fill: "#6B7280" }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: "12px" }}
            iconType="circle"
          />
          <Bar dataKey="Realizando" stackId="a" fill="#6B7280" />
          <Bar dataKey="Terminados" stackId="a" fill="#1F2937" />
          <Bar dataKey="Cancelados" stackId="a" fill="#D1D5DB" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

