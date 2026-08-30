"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { explorerUrlToUbp } from "@/lib/explorerToUbp";

export default function UbpWallet() {
  const { connection } = useConnection();
  const { publicKey, connected, disconnect } = useWallet();
  const { setVisible } = useWalletModal();

  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  
  const walletUbp = publicKey ? `ubp:sol/address/${publicKey.toString()}` : null;

  
  useEffect(() => {
    if (connected && publicKey) {
      setLoading(true);
      connection
        .getBalance(publicKey)
        .then((lamports) => {
          setBalance(lamports / LAMPORTS_PER_SOL);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching balance:", error);
          setLoading(false);
        });
    } else {
      setBalance(null);
    }
  }, [connected, publicKey, connection]);

  const handleCopyUbp = () => {
    if (walletUbp) {
      navigator.clipboard.writeText(walletUbp);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyAddress = () => {
    if (publicKey) {
      navigator.clipboard.writeText(publicKey.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!connected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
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
            UBP Wallet
          </h3>
          <p className="text-sm text-neutral-400 mb-6">
            Connect your wallet to send and receive SOL using UBP format.
          </p>

          <button
            onClick={() => setVisible(true)}
            className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
          >
            Connect Wallet
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm relative overflow-hidden"
    >
      {}
      <div className="absolute bottom-0 left-0 w-40 h-40 opacity-10">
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
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>
      </div>

      <div className="relative">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-neutral-100">UBP Wallet</h3>
          <button
            onClick={disconnect}
            className="px-4 py-2 text-sm bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded-lg transition-colors"
          >
            Disconnect
          </button>
        </div>

        {}
        <div className="mb-6 p-4 bg-neutral-900 rounded-lg border border-neutral-700">
          <p className="text-xs text-neutral-400 mb-1">Balance</p>
          <p className="text-2xl font-bold text-neutral-100">
            {loading ? "..." : balance !== null ? `${balance.toFixed(4)} SOL` : "0.0000 SOL"}
          </p>
        </div>

        {}
        <div className="mb-6 p-4 bg-neutral-900 rounded-lg border border-neutral-700">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div className="flex-1">
              <p className="text-xs text-neutral-400 mb-1">Your UBP Address</p>
              <code className="text-sm font-mono text-neutral-100 break-all">
                {walletUbp}
              </code>
            </div>
            <button
              onClick={handleCopyUbp}
              className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors flex-shrink-0 text-neutral-200"
            >
              {copied ? "Copied!" : "Copy UBP"}
            </button>
          </div>
          <div className="flex items-start justify-between gap-4 mt-3 pt-3 border-t border-neutral-700">
            <div className="flex-1">
              <p className="text-xs text-neutral-400 mb-1">Wallet Address</p>
              <code className="text-sm font-mono text-neutral-100 break-all">
                {publicKey?.toString()}
              </code>
            </div>
            <button
              onClick={handleCopyAddress}
              className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 rounded transition-colors flex-shrink-0 text-neutral-200"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {}
        <div className="space-y-3">
          <p className="text-xs text-neutral-400 mb-2">Quick Actions</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                const element = document.getElementById("ubp-pay");
                if (element) {
                  element.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className="px-4 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors text-center"
            >
              Send SOL
            </button>
            <a
              href={`https://solscan.io/account/${publicKey?.toString()}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 border border-neutral-600 text-neutral-300 rounded-lg font-medium hover:bg-neutral-700 transition-colors text-center"
            >
              View on Solscan
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

