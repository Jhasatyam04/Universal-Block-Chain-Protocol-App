"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CrossChainSwap from "@/components/CrossChainSwap";

export default function SwapPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Cross-Chain Cryptocurrency Swap - SOL, ETH, BNB, Base",
    "description": "Instant cross-chain crypto swaps between Solana (SOL), Ethereum (ETH), BNB Chain (BNB), and Base L2. Low fees, fast transactions, secure decentralized exchange.",
    "url": "https://ubprotocol.com/swap",
    "mainEntity": {
      "@type": "FinancialProduct",
      "name": "UBP Cross-Chain Swap",
      "category": "Cryptocurrency Exchange",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock"
      },
      "featureList": [
        "Solana to Ethereum swaps",
        "Solana to BNB swaps",
        "Solana to Base L2 swaps",
        "Ethereum to Solana swaps",
        "Real-time exchange rates",
        "Low transaction fees",
        "Instant settlement"
      ]
    },
    "breadcrumb": {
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
          "name": "Swap",
          "item": "https://ubprotocol.com/swap"
        }
      ]
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-neutral-900 via-purple-950/20 to-neutral-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
        <Header />
        <main className="flex-1 w-full px-3 sm:px-4 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto space-y-12">
          {}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative bg-gradient-to-br from-purple-900/40 via-violet-900/30 to-indigo-900/40 border border-purple-700/30 rounded-3xl p-8 sm:p-12 md:p-16 text-center overflow-hidden"
          >
            {}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(168,85,247,0.15),transparent_50%)]" />
            
            <div className="relative z-10">
              {}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="inline-flex items-center justify-center w-20 h-20 mb-6 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl shadow-lg shadow-purple-500/50"
              >
                <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </motion.div>

              {}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4"
              >
                Cross-Chain Swap
              </motion.h1>

              {}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-lg sm:text-xl text-neutral-300 mb-3 max-w-3xl mx-auto"
              >
                Seamlessly transfer assets between Solana, Ethereum, BNB Chain, Base L2, and Bitcoin using UBP Apps.
              </motion.p>

              {}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="text-xl sm:text-2xl font-semibold mb-6"
              >
                <span className="text-purple-400">SOL</span>
                <span className="text-neutral-400 mx-2">⇄</span>
                <span className="text-violet-400">ETH</span>
                <span className="text-neutral-400 mx-2">↔</span>
                <span className="text-blue-400">BASE</span>
                <span className="text-neutral-400 mx-2">↔</span>
                <span className="text-yellow-400">BNB</span>
                <span className="text-neutral-400 mx-2">↔</span>
                <span className="text-orange-400">BTC</span>
                <span className="text-neutral-400"> in 120-180 sec.</span>
              </motion.p>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
              >
                <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-green-400">Live on Mainnet</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-neutral-800/50 border border-neutral-700 rounded-full">
                  <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-medium text-neutral-300">120-180 sec avg.</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-neutral-800/50 border border-neutral-700 rounded-full">
                  <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span className="text-sm font-medium text-neutral-300">Fully secured</span>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-gradient-to-br from-neutral-900/50 to-neutral-800/50 border border-neutral-700/50 rounded-3xl p-8 sm:p-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-12">
              How It Works
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-gradient-to-br from-purple-600/20 to-purple-500/10 border border-purple-500/30 rounded-2xl">
                  <span className="text-3xl font-bold text-purple-400">1</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Get Quote</h3>
                <p className="text-sm text-neutral-400">
                  Enter amount and destination UBP swap to get real time pricing
                </p>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-gradient-to-br from-blue-600/20 to-blue-500/10 border border-blue-500/30 rounded-2xl">
                  <span className="text-3xl font-bold text-blue-400">2</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Send SOL</h3>
                <p className="text-sm text-neutral-400">
                  Transfer SOL with the quote ID in memo field
                </p>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-gradient-to-br from-cyan-600/20 to-cyan-500/10 border border-cyan-500/30 rounded-2xl">
                  <span className="text-3xl font-bold text-cyan-400">3</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Auto Swap</h3>
                <p className="text-sm text-neutral-400">
                  Swap mechanism works with CEX for safety and smooth process
                </p>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-gradient-to-br from-green-600/20 to-green-500/10 border border-green-500/30 rounded-2xl">
                  <span className="text-3xl font-bold text-green-400">4</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Receive ETH</h3>
                <p className="text-sm text-neutral-400">
                  ETH arrives at your Ethereum address
                </p>
              </motion.div>
            </div>
          </motion.div>

          {}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <Suspense fallback={
              <div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-4 sm:p-6 md:p-8 text-center">
                <div className="animate-pulse text-neutral-400">Loading swap interface...</div>
              </div>
            }>
              <CrossChainSwap />
            </Suspense>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
