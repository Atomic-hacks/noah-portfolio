import type { Metadata } from "next";
import { Geist, Geist_Mono, Michroma } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The display face, exposed as a variable so every heading can reach it
// through the `font-display` utility instead of importing the font object
// into each client component.
const michroma = Michroma({
  variable: "--font-michroma",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Noah | Portfolio",
  description: "Noah’s personal portfolio.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${michroma.variable} h-full antialiased`}
    >
      {/* The pager owns the viewport: sections are fixed and Observer drives
          them, so the document itself never scrolls. Each slide now carries its
          own background, so bg-black is only the base the shaders sit on. */}
      <body className="relative h-full overflow-hidden bg-black font-sans">
        {children}
      </body>
    </html>
  );
}
