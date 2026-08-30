"use client";

import { motion } from "framer-motion";

export default function ProblemStatement() {
  return (
    <section id="how-it-works" className="w-full py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 max-w-4xl mx-auto leading-tight">
            "We predict weather but can't send BTC without a cryptic spell code"
          </h2>
          <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto">
            The blockchain world is fragmented. Different formats, different explorers, different conventions. It's time for a universal standard.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-gradient-to-br from-red-900/20 to-red-900/5 border border-red-800/30 rounded-2xl p-8 text-center"
          >
            <div className="text-5xl md:text-6xl font-black text-red-400 mb-3">
              $2.8B+
            </div>
            <div className="text-sm md:text-base text-neutral-300 font-medium mb-2">
              Lost to Wrong Addresses
            </div>
            <div className="text-xs text-neutral-500">
              Annual losses from sending crypto to incorrect addresses globally
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-gradient-to-br from-orange-900/20 to-orange-900/5 border border-orange-800/30 rounded-2xl p-8 text-center"
          >
            <div className="text-5xl md:text-6xl font-black text-orange-400 mb-3">
              95%
            </div>
            <div className="text-sm md:text-base text-neutral-300 font-medium mb-2">
              User Confusion Rate
            </div>
            <div className="text-xs text-neutral-500">
              Users struggle with multiple blockchain address formats and conventions
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-gradient-to-br from-yellow-900/20 to-yellow-900/5 border border-yellow-800/30 rounded-2xl p-8 text-center"
          >
            <div className="text-5xl md:text-6xl font-black text-yellow-400 mb-3">
              100+
            </div>
            <div className="text-sm md:text-base text-neutral-300 font-medium mb-2">
              Different Formats
            </div>
            <div className="text-xs text-neutral-500">
              Active blockchain networks each with unique address and transaction formats
            </div>
          </motion.div>
        </div>

        {/* The Problem Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 bg-neutral-900/50 border border-neutral-800 rounded-2xl p-8 md:p-12"
        >
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-6">The Problem</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center mt-1">
                  <span className="text-red-400">✕</span>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">Inconsistent Formats</h4>
                  <p className="text-sm text-neutral-400">Bitcoin uses bc1q..., Ethereum uses 0x..., Solana uses base58. Each format is unique and incompatible.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center mt-1">
                  <span className="text-red-400">✕</span>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">Explorer Fragmentation</h4>
                  <p className="text-sm text-neutral-400">Each chain has its own explorer with different URL structures - Solscan, Etherscan, BscScan, etc.</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center mt-1">
                  <span className="text-red-400">✕</span>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">Costly Mistakes</h4>
                  <p className="text-sm text-neutral-400">Sending to wrong chain = permanent loss. No undo button in crypto.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-center mt-1">
                  <span className="text-red-400">✕</span>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">Developer Friction</h4>
                  <p className="text-sm text-neutral-400">Building cross-chain apps requires handling dozens of different formats and conventions.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
