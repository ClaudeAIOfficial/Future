import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { WalletModal } from "@/components/wallet-modal";

export const metadata: Metadata = {
  title: "FutureCast — Trade what happens next",
  description:
    "Discover, create, and trade prediction markets around stocks, crypto, economic events, and Robinhood Chain projects.",
};

export const viewport: Viewport = {
  themeColor: "#050607",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@400..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-[100dvh] font-sans">
        <Providers>
          <Nav />
          <main className="min-h-[100dvh]">{children}</main>
          <Footer />
          <WalletModal />
        </Providers>
      </body>
    </html>
  );
}
