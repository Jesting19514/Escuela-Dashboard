"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import FadeIn from "../animations/FadeIn";

export default function Pagination({ 
  currentPage, 
  totalPages, 
  goToPage, 
  goToNextPage, 
  goToPrevPage, 
  data 
}) {
  if (totalPages <= 1) return null;

  return (
    <FadeIn delay={0} duration={600}>
      <div className="mt-8 bg-gradient-to-r from-gray-50 to-blue-50 border border-gray-200 rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="font-semibold">Página {currentPage} de {totalPages}</span>
            <span className="text-gray-400">•</span>
            <span className="font-medium">{data?.total?.toLocaleString() ?? 0} alumnos total</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevPage}
              disabled={currentPage === 1}
              className="p-3 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent hover:scale-105 shadow-sm hover:shadow-md"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            {/* Botones de páginas */}
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:scale-105 ${
                      currentPage === pageNum
                        ? "bg-blue-600 text-white shadow-lg"
                        : "text-gray-600 hover:text-gray-900 hover:bg-white shadow-sm hover:shadow-md"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className="p-3 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent hover:scale-105 shadow-sm hover:shadow-md"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}


