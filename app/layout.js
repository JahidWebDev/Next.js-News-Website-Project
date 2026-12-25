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
  metadataBase: new URL("https://infomailbd.com"),
  title: {
    default: "Infomail BD - সর্বশেষ বাংলা সংবাদ",
    template: "%s | Infomail BD",
  },
  description:
    "Infomail BD-তে পড়ুন বাংলাদেশ ও বিশ্বের সর্বশেষ খবর। জাতীয়, রাজনীতি, অর্থনীতি, খেলা, বিনোদন ও প্রযুক্তির আপডেট প্রতিদিন।",
  openGraph: {
    title: "Infomail BD - সর্বশেষ বাংলা সংবাদ",
    description: "বাংলাদেশ ও বিশ্বের সর্বশেষ খবর পড়ুন Infomail BD-তে।",
    url: "/",
    siteName: "Infomail BD",
    locale: "bn_BD",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="bn"
      className={`${bangla.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className={`${bangla.className} min-h-screen flex flex-col bg-gray-100`}
        suppressHydrationWarning
      >
        <Header />

        <main className="flex-1">{children}</main>

        <Footer />
      </body>
    </html>
  );
}