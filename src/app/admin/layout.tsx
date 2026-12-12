import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { LogoSprite } from "@/components/brand/logo";
import { Toaster } from "@/components/ui/sonner";
import "@/styles/admin.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Gestionale | Cinderella's", template: "%s | Cinderella's" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="it" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <LogoSprite />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
