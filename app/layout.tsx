import "../styles/globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Login App",
  description: "Login profesional con Next.js y Tailwind",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
      </body>
    </html>
  );
}