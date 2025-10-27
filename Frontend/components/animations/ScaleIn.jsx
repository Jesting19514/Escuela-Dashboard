"use client";

import { useEffect, useRef, useState } from "react";

export default function ScaleIn({ 
  children, 
  delay = 0, 
  duration = 600, 
  scale = 0.8,
  className = "" 
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-${duration} ease-out ${
        isVisible
          ? "opacity-100 scale-100"
          : `opacity-0 scale-${Math.round(scale * 100)}`
      } ${className}`}
    >
      {children}
    </div>
  );
}


