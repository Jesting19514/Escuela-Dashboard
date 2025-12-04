"use client";
import ProtectedRoute from "../../components/ProtectedRoute";
import useSWR from "swr";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import HeroSection from "../../components/home/HeroSection";
import StatsSection from "../../components/home/StatsSection";
import AboutSection from "../../components/home/AboutSection";

const fetcher = (url) => fetch(url).then((r) => r.json());

export default function HomePage() {
  // URL del backend - ajusta el puerto según tu configuración
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
  const { data: estadisticas, isLoading, error } = useSWR(`${backendUrl}/api/estadisticas`, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000
  });

  return (
    <ProtectedRoute>
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* 🔹 HEADER */}
      <Header title="Sistema de Gestión" />

      {/* 🔹 HERO SECTION */}
      <HeroSection />

      {/* 🔹 STATISTICS */}
      <StatsSection 
        estadisticas={estadisticas} 
        isLoading={isLoading} 
        error={error} 
      />

      {/* 🔹 ABOUT */}
      

      {/* 🔹 FOOTER */}
      <Footer/>
    </div>
    </ProtectedRoute>
  );
}
