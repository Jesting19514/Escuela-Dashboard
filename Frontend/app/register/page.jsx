"use client";

import Header from "../../components/Header";
import Footer from "../../components/Footer";


export default function HomePage() {
  // URL del backend - ajusta el puerto según tu configuración
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";


  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* HEADER */}
      <Header title="Registrar Usuario" />

   <main className="flex-1 flex items-center justify-center px-4 py-8">
    <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6">

        test
    </div>
    </main>

      {/* FOOTER */}
      <Footer/>
    </div>
  );
}
