import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Women's Dress Store — Koleksi Dress Wanita Elegan & Modern",
  description:
    "Temukan berbagai pilihan dress wanita yang feminin, nyaman, dan elegan untuk acara kasual hingga pesta spesial.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased selection:bg-rose-200 selection:text-rose-950">
        {children}
      </body>
    </html>
  );
}
