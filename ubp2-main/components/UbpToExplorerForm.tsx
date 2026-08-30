"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { parseUbp } from "@/lib/ubpParser";
import { resolveToExplorerUrl } from "@/lib/ubpResolver";

export default function UbpToExplorerForm() {
  const [ubpInput, setUbpInput] = useState("");
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResolvedUrl(null);
    setLoading(true);

    try {
      
      const parsed = parseUbp(ubpInput);
      
      
      const url = resolveToExplorerUrl(parsed);
      
      if (!url) {
        setError("Unsupported chain/type in this resolver.");
        setLoading(false);
        return;
      }

      setResolvedUrl(url);
      
      
      setTimeout(() => {
        window.location.href = url;
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid UBP format");
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm relative overflow-hidden"
    >
      {}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          <motion.ellipse
            cx="50"
            cy="50"
            rx="40"
            ry="20"
            fill="none"
            stroke="#6b7280"
            strokeWidth="0.5"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>
      </div>
      
      <div className="relative">
        <h3 className="text-xl font-semibold text-neutral-100 mb-2">
          UBP → Explorer
        </h3>
        <p className="text-sm text-neutral-400 mb-6">
          Paste <code className="font-mono text-xs bg-neutral-900 px-1 py-0.5 rounded text-neutral-200">ubp:&lt;chain&gt;/&lt;type&gt;/&lt;value&gt;</code> and we'll open the right explorer.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={ubpInput}
              onChange={(e) => setUbpInput(e.target.value)}
              placeholder="ubp:sol/address/ABC123..."
              className="w-full px-4 py-3 border border-neutral-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !ubpInput.trim()}
            className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Resolving..." : "Resolve"}
          </button>
        </form>

        {resolvedUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-neutral-900 rounded-lg border border-neutral-700"
          >
            <p className="text-xs text-neutral-400 mb-2">Resolved URL:</p>
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-mono text-blue-400 hover:underline break-all"
            >
              {resolvedUrl}
            </a>
            <p className="text-xs text-neutral-500 mt-2">Redirecting...</p>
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

