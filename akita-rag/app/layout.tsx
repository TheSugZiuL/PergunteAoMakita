import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "Pergunte ao Makita",
  description: "Chat RAG em tom comico inspirado no universo AkitaOnRails",
  icons: {
    icon: "/AkitaT1000.png",
    shortcut: "/AkitaT1000.png",
    apple: "/AkitaT1000.png"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
