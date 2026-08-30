"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { explorerUrlToUbp } from "@/lib/explorerToUbp";

export default function ExplorerToUbpForm() {
  const [urlInput, setUrlInput] = useState("");
  const [ubpOutput, setUbpOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUbpOutput(null);

    try {
      const ubp = explorerUrlToUbp(urlInput);
      setUbpOutput(ubp);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid explorer URL");
    }
  };

  const handleCopy = () => {
    if (ubpOutput) {
      navigator.clipboard.writeText(ubpOutput);
      
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm relative overflow-hidden"
    >
      {}
      <div className="absolute bottom-0 left-0 w-32 h-32 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          <motion.ellipse
            cx="50"
            cy="50"
            rx="40"
            ry="20"
            fill="none"
            stroke="#6b7280"
            strokeWidth="0.5"
            animate={{ rotate: [120, 480] }}
            transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>
      </div>
      
      <div className="relative">
        <h3 className="text-xl font-semibold text-neutral-100 mb-2">
          Explorer URL → UBP
        </h3>
        <p className="text-sm text-neutral-400 mb-6">
          Convert Solscan, Etherscan, BscScan, PolygonScan, or Mempool links into UBP.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://solscan.io/account/ABC123... or https://solscan.io/address/ABC123..."
              className="w-full px-4 py-3 border border-neutral-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
            />
          </div>

          <button
            type="submit"
            disabled={!urlInput.trim()}
            className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Convert to UBP
          </button>
        </form>

        {ubpOutput && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-neutral-900 rounded-lg border border-neutral-700"
          >
            <div className="flex items-start justify-between gap-4">
              <code className="text-sm font-mono text-neutral-100 break-all flex-1">
                {ubpOutput}
              </code>
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors flex-shrink-0 text-neutral-200"
              >
                Copy
              </button>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-red-900/30 border border-red-800 rounded-lg"
          >
            <p className="text-sm text-red-400">{error}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

