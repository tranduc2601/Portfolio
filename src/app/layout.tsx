import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { portfolioData } from "@/content/portfolio.data";
import {
  buildPortfolioJsonLd,
  resolveSiteUrl,
  serializeJsonLdSafe,
} from "@/lib/structured-data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteTitle = `${portfolioData.profile.name} — ${portfolioData.profile.role}`;
const siteDescription = portfolioData.profile.headline;

export const metadata: Metadata = {
  metadataBase: new URL(resolveSiteUrl()),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: "website",
    url: "/",
    siteName: portfolioData.profile.name,
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const siteUrl = resolveSiteUrl();
  const jsonLd = serializeJsonLdSafe(
    buildPortfolioJsonLd(portfolioData, siteUrl)
  );

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#07080b] text-[#f4f3ef]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
        {children}
      </body>
    </html>
  );
}
