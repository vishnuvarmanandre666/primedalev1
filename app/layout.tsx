import type { Metadata, Viewport } from "next";
import { Jost, Playfair_Display } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Playfair_Display({ variable: "--display", subsets: ["latin"] });
const body = Jost({ variable: "--body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Primedale Properties",
  description: "Off-plan homes and investment property across Dubai, with flexible developer payment plans and support from first call to handover.",
  robots: { index: false }, // Demo only: remove when the real site goes live
};
export const viewport: Viewport = { themeColor: "#041833" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
