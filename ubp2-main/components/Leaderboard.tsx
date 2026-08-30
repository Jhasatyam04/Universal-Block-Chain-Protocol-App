"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface LeaderboardEntry {
  address: string;
  total: number;
  count: number;
  asset: string;
  twitter_handle: string | null;
  display_name: string;
  first_transaction_at: string;
  last_transaction_at: string;
}

interface LeaderboardData {
  type: "recipients" | "senders";
  leaderboard: LeaderboardEntry[];
}

export default function Leaderboard() {
  const [sendersData, setSendersData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
    
    const interval = setInterval(fetchLeaderboard, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      console.log('[Leaderboard] Fetching leaderboard data...');
      
      
      const sendersRes = await fetch("/api/leaderboard?type=senders&limit=1000");

      console.log('[Leaderboard] Senders response status:', sendersRes.status);

      if (!sendersRes.ok) {
        const errorData = await sendersRes.json().catch(() => ({ error: 'Unknown error' }));
        console.error('[Leaderboard] Senders error:', errorData);
        throw new Error(errorData.error || `HTTP ${sendersRes.status}: Failed to fetch senders`);
      }

      const senders = await sendersRes.json();

      console.log('[Leaderboard] Senders data:', JSON.stringify(senders, null, 2));
      console.log('[Leaderboard] Senders leaderboard length:', senders?.leaderboard?.length);

      if (senders.error) {
        throw new Error(senders.error);
      }

      setSendersData(senders);
      setError(null);
      console.log('[Leaderboard] Data loaded successfully');
    } catch (err: any) {
      console.error("Error fetching leaderboard:", err);
      setError(err.message || "Failed to fetch leaderboard. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address: string) => {
    if (address.length <= 12) return address;
    return `${address.slice(0, 6)}...${address.slice(-6)}`;
  };

  const getRankEmoji = (rank: number) => {
    if (rank === 0) return "🥇";
    if (rank === 1) return "🥈";
    if (rank === 2) return "🥉";
    return `#${rank + 1}`;
  };

  const currentData = sendersData;

  if (loading && !currentData) {
    return (
      <div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm">
        <div className="animate-pulse">
          <div className="h-6 bg-neutral-700 rounded w-1/3 mb-6"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-neutral-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !currentData) {
    return (
      <div className="bg-neutral-800/80 border border-red-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm">
        <p className="text-red-400">Failed to load leaderboard: {error}</p>
        <button
          onClick={fetchLeaderboard}
          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-neutral-100">Top Senders</h3>
        <button
          onClick={fetchLeaderboard}
          className="text-sm text-neutral-400 hover:text-neutral-200 transition-all duration-150 px-3 py-1.5 rounded-lg border border-neutral-600 hover:border-neutral-500 hover:bg-neutral-700/50 active:scale-95 active:bg-neutral-600/50"
          title="Refresh leaderboard"
        >
          Refresh
        </button>
      </div>

      {}
      {loading && currentData ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-neutral-700 rounded"></div>
          ))}
        </div>
      ) : currentData && currentData.leaderboard.length > 0 ? (
        <>
          <div className="space-y-3">
            {currentData.leaderboard.slice(0, showAll ? undefined : 10).map((entry, index) => (
              <motion.div
                key={entry.address}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  index < 3
                    ? "bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-yellow-500/30"
                    : "bg-neutral-900/50 border-neutral-700"
                }`}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="text-2xl font-bold text-neutral-300 flex-shrink-0 w-10">
                    {getRankEmoji(index)}
                  </div>
                  <div className="flex-1 min-w-0">
                    {entry.twitter_handle ? (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-100 text-lg">
                          @{entry.twitter_handle.substring(0, 2)}***
                        </span>
                        <span className="text-xs text-neutral-500">
                          {entry.display_name}
                        </span>
                      </div>
                    ) : (
                      <div className="font-semibold text-neutral-100 text-lg">
                        {entry.display_name || formatAddress(entry.address)}
                      </div>
                    )}
                    <div className="text-xs text-neutral-500 mt-1">
                      {entry.count} transaction{entry.count !== 1 ? "s" : ""} • Since {new Date(entry.first_transaction_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-lg font-bold text-blue-400">
                    {entry.total.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 4,
                    })}{" "}
                    {entry.asset}
                  </div>
                  <div className="text-xs text-neutral-400 mt-1">
                    Last: {new Date(entry.last_transaction_at).toLocaleDateString()}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          {}
          {currentData.leaderboard.length > 10 && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              onClick={() => setShowAll(!showAll)}
              className="w-full mt-4 py-3 px-4 bg-neutral-900/50 hover:bg-neutral-800/50 border border-neutral-700 hover:border-neutral-600 rounded-lg text-neutral-300 hover:text-neutral-100 transition-all duration-200 font-medium"
            >
              {showAll ? (
                <>Show Less</>
              ) : (
                <>Show All ({currentData.leaderboard.length} Senders)</>
              )}
            </motion.button>
          )}
        </>
      ) : (
        <div className="text-center py-8 text-neutral-400">
          <p>No senders yet.</p>
          <p className="text-sm mt-2">Be the first to make a payment!</p>
        </div>
      )}
    </motion.div>
  );
}

