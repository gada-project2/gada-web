import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
const inter = Inter({ subsets: ["latin"], weight: ["400","500","600"], variable: "--font-inter", display: "swap" });
export const metadata: Metadata = {
  title: { default: "gada — let's gather", template: "%s · gada" },
  description: "Discover, attend and host gadarings safely. Let's gather.",
  metadataBase: new URL("https://gadaapp.com"),
  openGraph: { title: "gada", description: "Let's gather.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#0E9F6E" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={inter.variable}><body><Providers>{children}</Providers></body></html>);
}
