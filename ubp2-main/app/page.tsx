"use client";

import { Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import UbpProfile from "@/components/UbpProfile";
import FAQ from "@/components/FAQ";
import ProblemStatement from "@/components/ProblemStatement";

function MainContent() {

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "UBP - Universal Blockchain Protocol",
    "applicationCategory": "FinanceApplication",
    "description": "Cross-chain cryptocurrency swaps between Solana, Ethereum, and Base L2. Instant crypto payments and blockchain URL shortening.",
    "url": "https://ubprotocol.com",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "Cross-chain crypto swaps (SOL, ETH, Base)",
      "Instant cryptocurrency payments",
      "Blockchain URL shortening",
      "Multi-chain wallet support",
      "Decentralized protocol"
    ],
    "operatingSystem": "Web Browser",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1250"
    }
  };

  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "UBP Protocol",
    "url": "https://ubprotocol.com",
    "logo": "https://ubprotocol.com/logo.png",
    "description": "Universal Blockchain Protocol - The HTTP of Web3",
    "sameAs": [
      "https://twitter.com/UBProtocol",
      "https://github.com/ubprotocol"
    ]
  };

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://ubprotocol.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Cross-Chain Swap",
        "item": "https://ubprotocol.com/swap"
      }
    ]
  };

  return (
    <div className="min-h-screen flex flex-col">
      {}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
        <Header />
        <main className="flex-1 w-full px-3 sm:px-4 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
            <Hero />

            {}
            <ProblemStatement />

            {}
            <div id="get-started" className="space-y-4 sm:space-y-6">
              <Suspense fallback={<div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-4 sm:p-6 md:p-8">Loading...</div>}>
                <UbpProfile />
              </Suspense>
            </div>

            {}
            <FAQ />
          </div>
        </main>
        <Footer />
      </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-900" />}>
      <MainContent />
    </Suspense>
  );
}
