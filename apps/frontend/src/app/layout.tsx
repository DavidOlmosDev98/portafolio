import type { Metadata } from "next";
import "./globals.css";
import { cookies, headers } from "next/headers";
import { SessionProvider } from "@/core/session/SessionProvider";
import { LanguageProvider } from "@/core/i18n/LanguageProvider";
import { LOCALE_COOKIE, resolveLocale } from "@/core/i18n/locale";

const title = "David Olmos | Senior Java Backend Engineer";
const description =
  "Explore David Olmos’s Java, Spring Boot and AWS projects in OlmosOS, an interactive Linux-inspired portfolio.";
const socialImage = {
  url: "/olmosos-preview.png",
  width: 1200,
  height: 630,
  alt: "David Olmos, Senior Java Backend Engineer. OlmosOS Enterprise 8.",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.devdavidolmos.com"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "OlmosOS", title, description, images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: Readonly<RootLayoutProps>) {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);
  const locale = resolveLocale(cookieStore.get(LOCALE_COOKIE)?.value, requestHeaders.get("accept-language"));
  return (
    <html lang={locale}>
      <body><LanguageProvider initialLocale={locale}><SessionProvider>{children}</SessionProvider></LanguageProvider></body>
    </html>
  );
}