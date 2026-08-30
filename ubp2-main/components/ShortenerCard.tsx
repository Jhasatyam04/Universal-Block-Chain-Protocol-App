"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { parseUbp } from "@/lib/ubpParser";
import { resolveToExplorerUrl } from "@/lib/ubpResolver";

export default function ShortenerCard() {
  const [ubpInput, setUbpInput] = useState("");
  const [shortCode, setShortCode] = useState<string | null>(null);
  const [shortUrl, setShortUrl] = useState<string | null>(null);
  const [ubps, setUbps] = useState<string | null>(null);
  const [shortenError, setShortenError] = useState<string | null>(null);
  const [shortenLoading, setShortenLoading] = useState(false);

  const [expandInput, setExpandInput] = useState("");
  const [expandedUbp, setExpandedUbp] = useState<string | null>(null);
  const [expandError, setExpandError] = useState<string | null>(null);
  const [expandLoading, setExpandLoading] = useState(false);

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    setShortenError(null);
    setShortCode(null);
    setShortUrl(null);
    setUbps(null);
    setShortenLoading(true);

    try {
      
      if (!ubpInput.trim().startsWith("ubp:")) {
        setShortenError("UBP must start with 'ubp:'");
        setShortenLoading(false);
        return;
      }

      
      try {
        parseUbp(ubpInput.trim());
      } catch (parseError) {
        setShortenError(
          parseError instanceof Error ? parseError.message : "Invalid UBP format"
        );
        setShortenLoading(false);
        return;
      }

      
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ubp: ubpInput.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setShortenError(data.error || "Failed to shorten UBP");
        setShortenLoading(false);
        return;
      }

      
      setShortCode(data.code);
      setShortUrl(data.shortUrl);
      setUbps(data.ubps);
    } catch (error) {
      setShortenError("Network error. Please try again.");
    } finally {
      setShortenLoading(false);
    }
  };

  const handleExpand = async (e: React.FormEvent) => {
    e.preventDefault();
    setExpandError(null);
    setExpandedUbp(null);
    setExpandLoading(true);

    try {
      let code = expandInput.trim();

      
      if (code.startsWith("http://") || code.startsWith("https://")) {
        try {
          const url = new URL(code);
          const pathParts = url.pathname.split("/");
          const codeIndex = pathParts.indexOf("s");
          if (codeIndex !== -1 && pathParts[codeIndex + 1]) {
            code = pathParts[codeIndex + 1];
          } else {
            setExpandError("Invalid short URL format");
            setExpandLoading(false);
            return;
          }
        } catch {
          setExpandError("Invalid URL format");
          setExpandLoading(false);
          return;
        }
      }

      
      if (code.startsWith("ubps:")) {
        code = code.slice(5);
      }

      if (!code) {
        setExpandError("Please provide a short code or URL");
        setExpandLoading(false);
        return;
      }

      
      const response = await fetch(`/api/expand?code=${encodeURIComponent(code)}`);
      const data = await response.json();

      if (!response.ok) {
        setExpandError(data.error || "Short code not found");
        setExpandLoading(false);
        return;
      }

      
      setExpandedUbp(data.ubp);
    } catch (error) {
      setExpandError("Network error. Please try again.");
    } finally {
      setExpandLoading(false);
    }
  };

  const handleResolveExpanded = () => {
    if (!expandedUbp) return;

    try {
      const parsed = parseUbp(expandedUbp);
      const explorerUrl = resolveToExplorerUrl(parsed);

      if (explorerUrl) {
        window.location.href = explorerUrl;
      } else {
        setExpandError("Cannot resolve this UBP to an explorer");
      }
    } catch (error) {
      setExpandError(
        error instanceof Error ? error.message : "Invalid UBP format"
      );
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm relative overflow-hidden"
    >
      {}
      <div className="absolute bottom-0 right-0 w-32 h-32 opacity-10">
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
            transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>
      </div>

      <div className="relative space-y-8">
        {}
        <div>
          <h3 className="text-xl font-semibold text-neutral-100 mb-2">
            UBP Shortener
          </h3>
          <p className="text-sm text-neutral-400">
            Turn any UBP link into a short UBP-S code and URL.
          </p>
        </div>

        {}
        <div className="space-y-4">
          <form onSubmit={handleShorten} className="space-y-4">
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Full UBP
              </label>
              <input
                type="text"
                value={ubpInput}
                onChange={(e) => setUbpInput(e.target.value)}
                placeholder="ubp:sol/address/ABC123..."
                className="w-full px-4 py-3 border border-neutral-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
              />
            </div>

            <motion.button
              type="submit"
              disabled={shortenLoading || !ubpInput.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {shortenLoading ? "Shortening..." : "Shorten"}
            </motion.button>
          </form>

          {}
          {shortCode && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3 p-4 bg-neutral-900 rounded-lg border border-neutral-700"
            >
              <div>
                <p className="text-xs text-neutral-400 mb-1">Short code:</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono text-neutral-100 flex-1">
                    {shortCode}
                  </code>
                  <button
                    onClick={() => handleCopy(shortCode)}
                    className="px-3 py-1 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors text-neutral-200"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {shortUrl && (
                <div>
                  <p className="text-xs text-neutral-400 mb-1">Short URL:</p>
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono text-neutral-100 break-all flex-1">
                      {shortUrl}
                    </code>
                    <button
                      onClick={() => handleCopy(shortUrl)}
                      className="px-3 py-1 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors text-neutral-200"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}

              {ubps && (
                <div>
                  <p className="text-xs text-neutral-400 mb-1">UBP-S:</p>
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono text-neutral-100 flex-1">
                      {ubps}
                    </code>
                    <button
                      onClick={() => handleCopy(ubps)}
                      className="px-3 py-1 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors text-neutral-200"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {shortenError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 bg-red-900/30 border border-red-800 rounded-lg"
            >
              <p className="text-sm text-red-400">{shortenError}</p>
            </motion.div>
          )}
        </div>

        {}
        <div className="h-px bg-neutral-700" />

        {}
        <div className="space-y-4">
          <form onSubmit={handleExpand} className="space-y-4">
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Short code or URL
              </label>
              <input
                type="text"
                value={expandInput}
                onChange={(e) => setExpandInput(e.target.value)}
                placeholder="X7f9Q or https://.../s/X7f9Q or ubps:X7f9Q"
                className="w-full px-4 py-3 border border-neutral-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
              />
            </div>

            <motion.button
              type="submit"
              disabled={expandLoading || !expandInput.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {expandLoading ? "Expanding..." : "Expand"}
            </motion.button>
          </form>

          {}
          {expandedUbp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3 p-4 bg-neutral-900 rounded-lg border border-neutral-700"
            >
              <div>
                <p className="text-xs text-neutral-400 mb-1">Full UBP:</p>
                <div className="flex items-start gap-2">
                  <code className="text-sm font-mono text-neutral-100 break-all flex-1">
                    {expandedUbp}
                  </code>
                  <button
                    onClick={() => handleCopy(expandedUbp)}
                    className="px-3 py-1 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors text-neutral-200 flex-shrink-0"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <motion.button
                onClick={handleResolveExpanded}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full px-6 py-3 border border-neutral-600 text-neutral-300 rounded-lg font-medium hover:bg-neutral-700 transition-colors"
              >
                Resolve this UBP now
              </motion.button>
            </motion.div>
          )}

          {expandError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 bg-red-900/30 border border-red-800 rounded-lg"
            >
              <p className="text-sm text-red-400">{expandError}</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

