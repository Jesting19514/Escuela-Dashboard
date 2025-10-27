"use client";

import { useEffect, useRef, useState } from "react";

export default function SlideIn({ 
  children, 
  direction = "left", 
  delay = 0, 
  duration = 600, 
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

  const getTransform = () => {
    switch (direction) {
      case "left":
        return isVisible ? "translate-x-0" : "-translate-x-8";
      case "right":
        return isVisible ? "translate-x-0" : "translate-x-8";
      case "up":
        return isVisible ? "translate-y-0" : "-translate-y-8";
      case "down":
        return isVisible ? "translate-y-0" : "translate-y-8";
      default:
        return isVisible ? "translate-x-0" : "-translate-x-8";
    }
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-${duration} ease-out ${
        isVisible ? "opacity-100" : "opacity-0"
      } ${getTransform()} ${className}`}
    >
      {children}
    </div>
  );
}


