"use client";

import { motion } from "framer-motion";

export default function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="w-full"
    >
      <div className="relative w-full bg-gradient-to-br from-neutral-800/90 via-neutral-800/70 to-neutral-800/90 border border-neutral-700/50 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-16 lg:p-20 shadow-2xl backdrop-blur-sm overflow-hidden group">
        {}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        
        {}
        <div className="absolute inset-0 overflow-hidden opacity-10 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice">
            <motion.ellipse
              cx="400"
              cy="200"
              rx="300"
              ry="120"
              fill="none"
              stroke="#6b7280"
              strokeWidth="1.5"
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 50,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{ transformOrigin: "400px 200px" }}
            />
            <motion.ellipse
              cx="400"
              cy="200"
              rx="260"
              ry="100"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="1"
              animate={{
                rotate: [120, 480],
              }}
              transition={{
                duration: 40,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{ transformOrigin: "400px 200px" }}
            />
            <motion.circle
              cx="700"
              cy="200"
              r="3"
              fill="#60a5fa"
              animate={{
                rotate: [0, 360],
              }}
              transition={{
                duration: 25,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{ transformOrigin: "400px 200px" }}
            />
          </svg>
        </div>
        
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black text-white mb-3 sm:mb-4 tracking-tight leading-tight">
              Universal Blockchain Protocol
            </h1>
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-500/20 border border-blue-400/30 rounded-full mb-4 sm:mb-6">
              <span className="text-xs sm:text-sm md:text-base font-semibold text-blue-300">The "http://" of the Blockchain World</span>
            </div>
          </motion.div>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="text-base sm:text-lg md:text-2xl text-neutral-300 leading-relaxed mb-6 sm:mb-8 max-w-3xl mx-auto"
          >
            A simple, human-readable format that unifies blockchain navigation across <span className="text-white font-semibold">all networks</span>. 
            One link format, infinite possibilities.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href="/swap"
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold text-lg hover:from-purple-500 hover:to-violet-500 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105"
            >
              Try Cross Chain
            </a>
            <a
              href="#ubp-pay"
              className="px-8 py-4 bg-white text-neutral-900 rounded-xl font-bold text-lg hover:bg-neutral-100 transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              Try UBP Pay
            </a>
            <a
              href="/whitepaper"
              className="px-8 py-4 bg-neutral-700/50 border border-neutral-600 text-neutral-100 rounded-xl font-semibold text-lg hover:bg-neutral-700 transition-all backdrop-blur-sm"
            >
              Read Whitepaper
            </a>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

