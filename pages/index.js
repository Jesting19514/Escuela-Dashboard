"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Mapa = dynamic(() => import("../components/Mapa"), { ssr: false });

export default function Home() {
    const [escuelas, setEscuelas] = useState([]);
    const [selectedEscuela, setSelectedEscuela] = useState(null);
    const [search, setSearch] = useState("");
    const [estadoFilter, setEstadoFilter] = useState("");
    const [municipioFilter, setMunicipioFilter] = useState("");

    // Traer las primeras 100 escuelas desde la API
    useEffect(() => {
        fetch("/api/escuelas")
            .then((r) => r.json())
            .then((data) => {
                setEscuelas(data);
            })
            .catch((err) => console.error("Error al cargar escuelas:", err));
    }, []);

    // Lista de estados únicos
    const estados = Array.from(new Set(escuelas.map((e) => e.NOM_ENT))).sort();

    // Lista de municipios únicos según el estado seleccionado
    const municipios = estadoFilter
        ? Array.from(
            new Set(
                escuelas
                    .filter((e) => e.NOM_ENT === estadoFilter)
                    .map((e) => e.NOM_MUN)
            )
        ).sort()
        : [];

    // Filtrar escuelas por estado, municipio y buscador
    const filteredEscuelas = escuelas
        .filter((e) => (estadoFilter ? e.NOM_ENT === estadoFilter : true))
        .filter((e) => (municipioFilter ? e.NOM_MUN === municipioFilter : true))
        .filter((e) => e.NOMBRECT.toLowerCase().includes(search.toLowerCase()));

    return (
        <div style={{ padding: 20 }}>
            <h1>Mapa de Escuelas</h1>

            <div style={{ display: "flex", gap: "20px" }}>
                {/* Panel izquierdo: filtros + buscador + lista */}
                <div
                    style={{
                        maxHeight: "70vh",
                        overflowY: "scroll",
                        width: "250px",
                        border: "1px solid #ccc",
                        padding: "10px",
                    }}
                >
                    <h3>Filtrar</h3>

                    {/* Filtro por estado */}
                    <select
                        value={estadoFilter}
                        onChange={(e) => {
                            setEstadoFilter(e.target.value);
                            setMunicipioFilter(""); // resetear municipio al cambiar estado
                        }}
                        style={{
                            width: "100%",
                            padding: "5px",
                            marginBottom: "10px",
                            boxSizing: "border-box",
                        }}
                    >
                        <option value="">Todos los estados</option>
                        {estados.map((estado, i) => (
                            <option key={i} value={estado}>
                                {estado}
                            </option>
                        ))}
                    </select>

                    {/* Filtro por municipio */}
                    <select
                        value={municipioFilter}
                        onChange={(e) => setMunicipioFilter(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "5px",
                            marginBottom: "10px",
                            boxSizing: "border-box",
                        }}
                        disabled={!estadoFilter} // solo habilitado si hay estado seleccionado
                    >
                        <option value="">Todos los municipios</option>
                        {municipios.map((mun, i) => (
                            <option key={i} value={mun}>
                                {mun}
                            </option>
                        ))}
                    </select>

                    {/* Buscador por nombre */}
                    <input
                        type="text"
                        placeholder="Buscar escuela..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "5px",
                            marginBottom: "10px",
                            boxSizing: "border-box",
                        }}
                    />

                    {/* Lista de escuelas */}
                    <ul style={{ listStyle: "none", padding: 0 }}>
                        {filteredEscuelas.map((e) =>
                            e.location ? (
                                <li
                                    key={e._id}
                                    style={{
                                        padding: "5px",
                                        cursor: "pointer",
                                        borderBottom: "1px solid #eee",
                                    }}
                                    onClick={() => setSelectedEscuela(e)}
                                >
                                    {e.NOMBRECT}
                                </li>
                            ) : (
                                <li key={e._id} style={{ color: "#999" }}>
                                    {e.NOMBRECT} (sin coordenadas)
                                </li>
                            )
                        )}
                    </ul>
                </div>

                {/* Mapa */}
                <div style={{ flex: 1 }}>
                    <Mapa selectedEscuela={selectedEscuela} />
                </div>
            </div>
        </div>
    );
}
