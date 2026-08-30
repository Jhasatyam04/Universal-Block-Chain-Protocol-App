"use client";

import { motion } from "framer-motion";

const comingSoonChains = [
  {
    chain: "Ethereum",
    symbol: "ETH",
    icon: "⟠",
    description: "Send SOL to Ethereum addresses using UBP",
    ubpExample: "ubp:eth/pay/0x...",
  },
  {
    chain: "Bitcoin",
    symbol: "BTC",
    icon: "₿",
    description: "Send SOL to Bitcoin addresses using UBP",
    ubpExample: "ubp:btc/pay/bc1q...",
  },
  {
    chain: "Binance Smart Chain",
    symbol: "BNB",
    icon: "◉",
    description: "Send SOL to BSC addresses using UBP",
    ubpExample: "ubp:bnb/pay/0x...",
  },
  {
    chain: "Polygon",
    symbol: "MATIC",
    icon: "⬟",
    description: "Send SOL to Polygon addresses using UBP",
    ubpExample: "ubp:matic/pay/0x...",
  },
];

export default function UbpPayComingSoon() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm relative overflow-hidden"
    >
      {}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          <motion.ellipse
            cx="50"
            cy="50"
            rx="45"
            ry="25"
            fill="none"
            stroke="#6b7280"
            strokeWidth="0.5"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>
      </div>

      <div className="relative">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-neutral-100 mb-2">
            Cross-Chain UBP Pay
          </h3>
          <p className="text-sm text-neutral-400 mb-2">
            The future of blockchain payments. Send SOL to any chain using UBP format.
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-900/30 border border-yellow-800 rounded-lg">
            <span className="text-xs font-medium text-yellow-400">Coming Soon</span>
          </div>
        </div>

        <div className="space-y-4">
          {comingSoonChains.map((chain, index) => (
            <motion.div
              key={chain.chain}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
              className="p-4 bg-neutral-900/50 rounded-lg border border-neutral-700/50 hover:border-neutral-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="text-2xl flex-shrink-0">{chain.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-neutral-100">
                        {chain.chain}
                      </h4>
                      <span className="text-xs text-neutral-500">({chain.symbol})</span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-2">
                      {chain.description}
                    </p>
                    <code className="text-xs font-mono text-neutral-500 bg-neutral-800 px-2 py-1 rounded">
                      {chain.ubpExample}
                    </code>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span className="text-xs px-2 py-1 bg-neutral-700 text-neutral-400 rounded">
                    Soon
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-neutral-900/50 rounded-lg border border-neutral-700/50">
          <p className="text-xs text-neutral-400 text-center">
            <span className="text-neutral-300 font-medium">Vision:</span> One protocol, all chains. 
            Send SOL to Bitcoin, Ethereum, or any blockchain using a single UBP format.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

