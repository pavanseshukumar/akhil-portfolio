import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Instrument_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: "variable",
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
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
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
  themeColor: "#0e0d0c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.setAttribute('data-js','')" }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
