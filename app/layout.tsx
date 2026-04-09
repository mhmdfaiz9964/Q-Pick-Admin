import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Q-Pick | Admin Control Center",
  description: "Enterprise-grade ride-hailing management platform for Q-Pick. Professional monitoring, driver dispatch, and customer support dashboard.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/logo.png",
  },
  viewport: "width=device-width, initial-scale=1",
  robots: "noindex, nofollow", // Keep admin panel private
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col bg-[#f8fafc]`}>
        {children}
      </body>
    </html>
  );
}
