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
  metadataBase: new URL("https://assessment-public.vercel.app"),
  title: "Personal Assessment",
  description:
    "Discover what actually energizes you—and where it can take you.",
  openGraph: {
    title: "Personal Assessment",
    description:
      "Discover what actually energizes you—and where it can take you.",
    url: "https://assessment-public.vercel.app",
    siteName: "Personal Assessment",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Personal Assessment",
    description:
      "Discover what actually energizes you—and where it can take you.",
  },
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
