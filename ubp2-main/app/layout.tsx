import type { Metadata } from "next";
import "./globals.css";
import { SolanaWalletProvider } from "@/components/SolanaWalletProvider";
import BnbWalletProvider from "@/components/BnbWalletProvider";
import EthWalletProvider from "@/components/EthWalletProvider";
import { BtcWalletProvider } from "@/components/BtcWalletProvider";
import AIAssistant from "@/components/AIAssistant";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: {
    default: "UBP - Universal Blockchain Protocol | Cross-Chain Crypto Swaps & Payments",
    template: "%s | UBP Protocol"
  },
  description: "UBP (Universal Blockchain Protocol) - Simplify crypto with cross-chain swaps (SOL, ETH, BNB), instant payments, and blockchain URL shortening. The HTTP of Web3. Fast, secure, decentralized.",
  keywords: [
    "blockchain",
    "cryptocurrency",
    "cross-chain swap",
    "crypto swap",
    "SOL to ETH",
    "ETH to BNB",
    "Solana",
    "Ethereum",
    "BNB Chain",
    "crypto payments",
    "DeFi",
    "Web3",
    "blockchain protocol",
    "crypto exchange",
    "decentralized finance",
    "wallet",
    "Bitcoin",
    "UBP protocol",
    "blockchain URL",
    "crypto transfer"
  ],
  authors: [{ name: "UBP Protocol Team" }],
  creator: "UBP Protocol",
  publisher: "UBP Protocol",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://ubprotocol.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "UBP - Universal Blockchain Protocol | Cross-Chain Crypto Swaps",
    description: "Simplify crypto with cross-chain swaps between SOL, ETH, and BNB. Instant payments, blockchain URL shortening, and more. The HTTP of Web3.",
    url: 'https://ubprotocol.com',
    siteName: 'UBP Protocol',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'UBP Protocol - Universal Blockchain Protocol',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "UBP - Universal Blockchain Protocol | Cross-Chain Swaps",
    description: "Cross-chain crypto swaps (SOL, ETH, BNB), instant payments, and blockchain URL shortening. The HTTP of Web3.",
    creator: '@UBProtocol',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
  verification: {
    
    
    
    
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-neutral-900 text-neutral-100 antialiased min-h-screen">
        <SmoothScroll />
        <BtcWalletProvider>
          <EthWalletProvider>
            <BnbWalletProvider>
              <SolanaWalletProvider>{children}</SolanaWalletProvider>
            </BnbWalletProvider>
          </EthWalletProvider>
        </BtcWalletProvider>
        <AIAssistant />
      </body>
    </html>
  );
}

