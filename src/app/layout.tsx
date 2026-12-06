import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Bitter } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const bitter = Bitter({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "LukiJob — Conectamos talento técnico con empresas reales",
  description: "Encuentra empresas alineadas con tu perfil profesional y postúlate directamente en sus portales oficiales.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${jakarta.variable} ${bitter.variable}`}>
      <body className="font-sans antialiased bg-white text-neutral-900">
        {children}
        <Analytics/>
        
      </body>
    </html>
  );
}
