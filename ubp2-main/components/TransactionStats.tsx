"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface TransactionStats {
  total_transactions: number;
  total_volume: {
    SOL: number;
    USD: number;
  };
  current_prices: {
    SOL: number;
  };
  successful_transactions: number;
  failed_transactions: number;
  pending_transactions: number;
  recent_24h: {
    transactions: number;
    volume_sol: number;
    volume_usd: number;
  };
}

export default function TransactionStats() {
  const [stats, setStats] = useState<TransactionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
    
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats/transactions');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to fetch stats`);
      }
      
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setStats(data.stats);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching stats:', err);
      setError(err.message || 'Failed to fetch stats. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm">
        <div className="animate-pulse">
          <div className="h-6 bg-neutral-700 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-neutral-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-neutral-800/80 border border-red-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm">
        <p className="text-red-400">Failed to load statistics: {error}</p>
      </div>
    );
  }

  if (!stats) return null;

  const successRate = stats.total_transactions > 0
    ? ((stats.successful_transactions / stats.total_transactions) * 100).toFixed(1)
    : '0';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-6 md:p-8 shadow-lg backdrop-blur-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-neutral-100">UBP Transaction Statistics</h3>
        <button
          onClick={fetchStats}
          className="text-sm text-neutral-400 hover:text-neutral-200 transition-all duration-150 px-3 py-1.5 rounded-lg border border-neutral-600 hover:border-neutral-500 hover:bg-neutral-700/50 active:scale-95 active:bg-neutral-600/50"
          title="Refresh stats"
        >
          Refresh
        </button>
      </div>

      {}
      <div className="mb-6 bg-gradient-to-r from-green-900/30 to-emerald-900/30 border-2 border-green-500/50 rounded-xl p-6 text-center">
        <div className="text-sm text-green-400 mb-2 uppercase tracking-wide font-semibold">Total Transaction Volume</div>
        <div className="text-5xl font-bold text-green-400 mb-2">
          ${stats.total_volume.USD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="text-sm text-neutral-400">
          {stats.total_volume.SOL.toLocaleString()} SOL
        </div>
        {stats.current_prices && (
          <div className="text-xs text-neutral-500 mt-2">
            Current price: SOL ${stats.current_prices.SOL.toFixed(2)}
          </div>
        )}
      </div>

      {}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard
          label="Total Transactions"
          value={stats.total_transactions.toLocaleString()}
          subtext={`${stats.successful_transactions} confirmed`}
          color="blue"
        />
        <StatCard
          label="Success Rate"
          value={`${successRate}%`}
          subtext={`${stats.failed_transactions} failed`}
          color="green"
        />
        <StatCard
          label="Total Volume (SOL)"
          value={stats.total_volume.SOL.toLocaleString()}
          subtext="Solana Network"
          color="purple"
        />
      </div>

      {stats.pending_transactions > 0 && (
        <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <p className="text-sm text-yellow-400">
            ⏳ {stats.pending_transactions} transaction{stats.pending_transactions !== 1 ? 's' : ''} pending confirmation
          </p>
        </div>
      )}
    </motion.div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  subtext: string;
  color: 'blue' | 'green' | 'purple' | 'yellow';
}

function StatCard({ label, value, subtext, color }: StatCardProps) {
  const colorClasses = {
    blue: 'border-blue-500/30 bg-blue-900/10',
    green: 'border-green-500/30 bg-green-900/10',
    purple: 'border-purple-500/30 bg-purple-900/10',
    yellow: 'border-yellow-500/30 bg-yellow-900/10',
  };

  const textClasses = {
    blue: 'text-blue-400',
    green: 'text-green-400',
    purple: 'text-purple-400',
    yellow: 'text-yellow-400',
  };

  return (
    <div className={`border rounded-lg p-4 ${colorClasses[color]}`}>
      <div className="text-xs text-neutral-400 mb-1 uppercase tracking-wide">{label}</div>
      <div className={`text-2xl font-bold ${textClasses[color]} mb-1`}>{value}</div>
      <div className="text-xs text-neutral-500">{subtext}</div>
    </div>
  );
}
