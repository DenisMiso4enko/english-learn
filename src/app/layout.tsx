import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/layout/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Слова — English Learn",
  description: "Приложение для изучения английских слов",
};

export const viewport: Viewport = {
  themeColor: "#6366f1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <div className="min-h-dvh bg-background">
          <main className="mx-auto max-w-lg px-4 pb-24 pt-4 safe-top">
            {children}
          </main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
