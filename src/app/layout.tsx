import type { Metadata } from "next";
import { Manrope, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  subsets: ["latin"],
});

const sourceCodePro = Source_Code_Pro({
  weight: ["400", "500"],
  variable: "--font-source-code-pro",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Personal Assessment — Welcome",
  description:
    "A simple assessment of your current situation, interests, skills, and areas for development.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF9FB] text-[#1A1C1D] font-sans selection:bg-[#05243B]/15 selection:text-[#1A1C1D]">
        {children}
      </body>
    </html>
  );
}
