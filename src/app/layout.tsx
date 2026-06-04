import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/BottomNav";
import { cn } from "@/lib/utils";
import "./globals.css";

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Linguist — English Learn",
  description: "A personal English vocabulary practice app",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7fafe" },
    { media: "(prefers-color-scheme: dark)", color: "#10141d" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(jetBrainsMono.variable, "h-full w-full")}>
      <body className="min-h-full w-full overflow-x-clip">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
