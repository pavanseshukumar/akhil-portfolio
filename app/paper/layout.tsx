import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const title = "Akhil Ram · Machine Learning Engineer";
const description =
  "Machine learning engineer in Chennai. Models that read engineering documents: OCR, knowledge graphs, search and question answering.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: "akhil-ram",
  authors: [{ name: "Akhil Ram" }],
  keywords: ["Akhil Ram", "machine learning engineer", "NLP", "OCR", "knowledge graphs", "BERT", "information retrieval", "Chennai"],
  alternates: { canonical: "/paper" },
  openGraph: {
    type: "profile",
    url: "/paper",
    siteName: "akhil-ram",
    title,
    description,
    locale: "en_IN",
    firstName: "Akhil",
    lastName: "Ram",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#1733b8",
};

export default function RootLayout({ children }: LayoutProps<"/paper">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
