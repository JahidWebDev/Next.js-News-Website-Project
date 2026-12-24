import { Noto_Serif_Bengali, Geist_Mono } from "next/font/google";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

const bangla = Noto_Serif_Bengali({
  variable: "--font-geist-sans",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "News Portal Next js",
  description: "Next.js News Website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${bangla.variable} ${geistMono.variable}`}>
      <body
        className={`${bangla.className} min-h-screen flex flex-col bg-gray-100`}
      >
        <Header />

        <main className="flex-1">{children}</main>

        <Footer />
      </body>
    </html>
  );
}