// app/layout.tsx

import type { Metadata } from "next";
import { Inter } from "next/font/google"; 
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/lib/providers";
import { ApplicationShell } from "@/components/layout/ApplicationShell";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" , display: 'swap',});

export const metadata: Metadata = {
  title: "Scent Haven | Fragrance Store",
  description: "Discover fragrances at Scent Haven.",
};

/**
 * Root layout component for the entire application.
 * Wraps all pages with necessary HTML structure, providers, Header, and Footer.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable
        )}
      >
        <Providers>
          <ApplicationShell>{children}</ApplicationShell>
        </Providers>

        {/* Sonner toaster should be placed outside the main layout */}
        <Toaster richColors position="top-center" />
        

      </body>
    </html>
  );
}