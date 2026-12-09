import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DataSphere | Ciencia de Datos",
  description: "Aprende, analiza y construye proyectos de Ciencia de Datos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}