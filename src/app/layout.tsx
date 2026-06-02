// =====================================================
// Root Layout — fonts, metadata, providers
// =====================================================
import type { Metadata } from "next";
import { Tiro_Devanagari_Hindi } from "next/font/google";
import localFont from "next/font/local";
import { Toaster } from "react-hot-toast";
import SupabaseProvider from "@/components/providers/SupabaseProvider";
import "./globals.css";

// Display font — Yatra One (Indian heritage feel)
// Falls back gracefully if not available
const displayFont = {
  variable: "--font-display",
};

// Body font — Nunito (clean, readable)
const nunitoFont = {
  variable: "--font-body",
};

// Hindi font — Tiro Devanagari
const hindiFont = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari"],
  variable: "--font-hindi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BharatSeva AI — India's Scheme Intelligence Platform",
  description: "Find government schemes you're eligible for in seconds. Powered by AI. Available in Hindi & English.",
  keywords: ["government schemes", "PM Kisan", "Ayushman Bharat", "India welfare", "sarkari yojana"],
  openGraph: {
    title: "BharatSeva AI",
    description: "Find government schemes you're eligible for in seconds",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hindiFont.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Yatra+One&family=Nunito:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-bharat-navy text-bharat-white antialiased">
      <SupabaseProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#142850",
              color: "#f5f5f0",
              border: "1px solid rgba(255,153,51,0.3)",
              borderRadius: "12px",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#138808", secondary: "#f5f5f0" } },
            error:   { iconTheme: { primary: "#ef4444", secondary: "#f5f5f0" } },
          }}
        />
        {children}
        </SupabaseProvider>
      </body>
    </html>
  );
}
