import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const sans = Schibsted_Grotesk({ variable: "--font-sans", subsets: ["latin", "latin-ext"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin", "latin-ext"] });

const description =
  "Full-stack and AI engineer in Ankara. 10+ client products shipped with Next.js, TypeScript, PostgreSQL and LLMs.";

export const metadata = {
  metadataBase: new URL("https://www.firatkil.com"),
  title: "Fırat Kıl · Full-stack and AI engineer",
  description,
  authors: [{ name: "Fırat Kıl" }],
  openGraph: {
    title: "Fırat Kıl · Full-stack and AI engineer",
    description,
    url: "/",
    siteName: "Fırat Kıl",
    type: "website",
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
