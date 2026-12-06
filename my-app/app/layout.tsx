import type { Metadata } from "next";
import { Arvo, Geist, Geist_Mono, Instrument_Serif, Inter, Roboto } from "next/font/google";
import SiteHeader from "@/components/site-header";
import PageTransition from "@/components/motion/PageTransition";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  weight: ["400", "500"],
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["500", "700"],
  subsets: ["latin"],
  display: "block",
});

const arvo = Arvo({
  variable: "--font-arvo",
  weight: "700",
  subsets: ["latin"],
  display: "block",
});

export const metadata: Metadata = {
  title: "Sunil Kumar Reddy — Designer & Developer",
  description: "Selected design and development work by Sunil Kumar Reddy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${inter.variable} ${roboto.variable} ${arvo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
