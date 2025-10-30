import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Mochi-OS Dashboard",
  description: "A modern dashboard interface powered by Mochi-OS"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="top-center"
              expand={false}
              theme="system"
              toastOptions={{
                className:
                  "rounded-2xl border border-border bg-background text-foreground shadow-xl",
                duration: 4000
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
