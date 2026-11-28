import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mi Billetera - Finanzas Personales",
  description: "Control de ingresos, gastos y cuentas personales",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full antialiased dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      </head>
      <body className="min-h-full flex flex-col bg-[#0B0F17] text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
