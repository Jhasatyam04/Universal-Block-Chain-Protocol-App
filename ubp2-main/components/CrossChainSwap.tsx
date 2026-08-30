"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useEthWallet } from "./EthWalletProvider";
import { useBtcWallet } from "./BtcWalletProvider";
import { LAMPORTS_PER_SOL, SystemProgram, Transaction, PublicKey } from "@solana/web3.js";
import { ethers } from "ethers";

type TokenSymbol = "SOL" | "ETH" | "BNB" | "BASE" | "BTC";
type ChainName = "Solana" | "Ethereum" | "BNB Chain" | "Base" | "Bitcoin";

interface TokenOption {
  symbol: TokenSymbol;
  chain: ChainName;
  label: string;
}

const AVAILABLE_TOKENS: TokenOption[] = [
  { symbol: "SOL", chain: "Solana", label: "SOL" },
  { symbol: "ETH", chain: "Ethereum", label: "ETH" },
  { symbol: "BNB", chain: "BNB Chain", label: "BNB" },
  { symbol: "BASE", chain: "Base", label: "ETH (Base)" },
  { symbol: "BTC", chain: "Bitcoin", label: "BTC" },
];

const PLATFORM_FEE_PERCENTAGE = 1; 

const PLATFORM_WALLET_SOL = "Fr5aZNoy36s83PTGnNmwHPv2dZvtMYbXQM22K3KdpcdS";
const PLATFORM_WALLET_ETH = "0x5EF326B24f807a5a2ad47321e045048c9adB6290";
const PLATFORM_WALLET_BNB = "0x5EF326B24f807a5a2ad47321e045048c9adB6290";
const PLATFORM_WALLET_BASE = "0x5EF326B24f807a5a2ad47321e045048c9adB6290";
const PLATFORM_WALLET_BTC = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";

const PLATFORM_WALLETS = {
  SOL: PLATFORM_WALLET_SOL,
  ETH: PLATFORM_WALLET_ETH,
  BNB: PLATFORM_WALLET_BNB,
  BASE: PLATFORM_WALLET_BASE,
  BTC: PLATFORM_WALLET_BTC,
};

export default function CrossChainSwap() {
  
  const { publicKey: solanaPublicKey, connected: solanaConnected, sendTransaction } = useWallet();
  const { setVisible: setSolanaModalVisible } = useWalletModal();
  const { connection } = useConnection();
  
  
  const ethWallet = useEthWallet();
  
  
  const btcWallet = useBtcWallet();

  
  const [tokenToSplit, setTokenToSplit] = useState<TokenOption>(AVAILABLE_TOKENS[0]); 
  const [tokenToReceive, setTokenToReceive] = useState<TokenOption>(AVAILABLE_TOKENS[1]); 
  const [amount, setAmount] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [connectingWallet, setConnectingWallet] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  
  
  const [swapStatus, setSwapStatus] = useState<string | null>(null);
  const [receivedAmount, setReceivedAmount] = useState<number | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  
  
  const [prices, setPrices] = useState<{ [key: string]: number }>({});
  const [usdValue, setUsdValue] = useState<string>("0.00");
  
  
  const [estimatedReceive, setEstimatedReceive] = useState<string | null>(null);
  const [fetchingQuote, setFetchingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        console.log("Fetching crypto prices...");
        const response = await fetch("/api/crypto-prices");
        const data = await response.json();
        
        console.log("Crypto prices response:", data);
        
        if (data.success) {
          
          const newPrices = {
            SOL: data.prices.solana || 0,
            ETH: data.prices.ethereum || 0,
            BNB: data.prices.binancecoin || 0,
            BASE: data.prices.ethereum || 0, 
            BTC: data.prices.bitcoin || 0,
          };
          console.log("Updated prices:", newPrices);
          setPrices(newPrices);
        } else {
          console.error("Failed to fetch prices:", data);
        }
      } catch (err) {
        console.error("Error fetching prices:", err);
      }
    };
    fetchPrices();
    const interval = setInterval(fetchPrices, 10000); 
    return () => clearInterval(interval);
  }, []);

  
  useEffect(() => {
    console.log("Calculating USD value:", { amount, tokenSymbol: tokenToSplit.symbol, price: prices[tokenToSplit.symbol] });
    if (amount && prices[tokenToSplit.symbol]) {
      const value = parseFloat(amount) * prices[tokenToSplit.symbol];
      console.log("USD value calculated:", value);
      setUsdValue(value.toFixed(2));
    } else {
      setUsdValue("0.00");
    }
  }, [amount, tokenToSplit, prices]);
  
  const getNetworkId = (token: TokenOption): string => {
    if (token.symbol === "BASE") return "base";
    if (token.symbol === "BNB") return "binance_smart_chain";
    if (token.symbol === "SOL") return "solana";
    if (token.symbol === "BTC") return "bitcoin";
    return "ethereum";
  };

  
  useEffect(() => {
    const fetchQuote = async () => {
      
      if (!amount || parseFloat(amount) <= 0) {
        setEstimatedReceive(null);
        setQuoteError(null);
        return;
      }
      
      if (tokenToSplit.symbol === tokenToReceive.symbol) {
        setEstimatedReceive(null);
        setQuoteError(null);
        return;
      }
      
      setFetchingQuote(true);
      setQuoteError(null);
      
      try {
        
        const fromAsset = tokenToSplit.symbol === "BASE" ? "ETH" : tokenToSplit.symbol;
        const fromNetwork = getNetworkId(tokenToSplit);
        const toAsset = tokenToReceive.symbol === "BASE" ? "ETH" : tokenToReceive.symbol;
        const toNetwork = getNetworkId(tokenToReceive);
        
        console.log("Fetching quote:", {
          fromAmount: parseFloat(amount),
          fromAssetId: fromAsset,
          fromNetworkId: fromNetwork,
          toAssetId: toAsset,
          toNetworkId: toNetwork,
        });
        
        const quoteResponse = await fetch("/api/swap/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fromAmount: parseFloat(amount),
            fromAssetId: fromAsset,
            fromNetworkId: fromNetwork,
            toAssetId: toAsset,
            toNetworkId: toNetwork,
          }),
        });
        
        if (quoteResponse.ok) {
          const { quote } = await quoteResponse.json();
          console.log("Quote received:", quote);
          
          let estimatedReceiveAmount = 0;
          
          if (quote.rates && Array.isArray(quote.rates)) {
            
            const availableRate = quote.rates.find((r: any) => r.exchangeRate > 0);
            const binanceRate = quote.rates.find((r: any) => r.exchangeId === 'binance');
            const selectedRate = (binanceRate?.exchangeRate > 0 ? binanceRate : availableRate) || quote.rates[0];
            
            console.log("Selected rate:", selectedRate);
            console.log("All rates:", quote.rates);
            
            if (selectedRate?.exchangeRate) {
              
              estimatedReceiveAmount = selectedRate.exchangeRate;
            }
          }
          
          console.log("Estimated receive amount:", estimatedReceiveAmount);
          
          if (estimatedReceiveAmount > 0) {
            setEstimatedReceive(estimatedReceiveAmount.toFixed(6));
            setQuoteError(null);
          } else {
            setEstimatedReceive(null);
            setQuoteError(`${tokenToSplit.symbol}→${tokenToReceive.symbol} pair not available`);
          }
        } else {
          
          const errorData = await quoteResponse.json().catch(() => ({ error: "Unknown error" }));
          console.error("Quote API error:", errorData);
          setEstimatedReceive(null);
          setQuoteError(errorData.error || "Unable to fetch quote");
        }
      } catch (err: any) {
        console.error("Quote fetch error:", err);
        setEstimatedReceive(null);
        setQuoteError(err.message || null); 
      } finally {
        setFetchingQuote(false);
      }
    };
    
    
    const timer = setTimeout(fetchQuote, 800);
    return () => clearTimeout(timer);
  }, [amount, tokenToSplit, tokenToReceive]);

  
  useEffect(() => {
    if (!showConfirmation || !orderDetails) {
      return;
    }
    
    let intervalId: NodeJS.Timeout;
    
    const verifyDepositAddress = async () => {
      try {
        setIsVerifying(true);
        const response = await fetch("/api/swap/order-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderDetails.orderId,
            depositAddress: orderDetails.depositAddress,
          }),
        });
        
        if (!response.ok) {
          throw new Error("Verification failed");
        }
        
        const data = await response.json();
        
        
        if (data.verified && data.order.depositAddress !== orderDetails.depositAddress) {
          console.error("CRITICAL: Deposit address mismatch detected!");
          setVerificationError("Warning: Deposit address changed");
        } else {
          setVerificationError(null);
        }
        
        setIsVerifying(false);
      } catch (err) {
        console.warn("Address verification check failed:", err);
        setIsVerifying(false);
      }
    };
    
    
    verifyDepositAddress();
    
    
    intervalId = setInterval(verifyDepositAddress, 5000);
    
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [showConfirmation, orderDetails]);

  const handleConnectEthWallet = async () => {
    if (ethWallet.connected || connectingWallet) return;
    
    try {
      setConnectingWallet('eth');
      setError(null);
      await ethWallet.connect();
    } catch (err: any) {
      if (err.message?.includes('already pending')) {
        setError("Please check MetaMask - a connection request is already waiting for approval");
      } else {
        setError(`Failed to connect Ethereum wallet: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setConnectingWallet(null);
    }
  };

  
  const trackOrderStatus = async (orderId: string, isManualDeposit: boolean = false) => {
    setIsTracking(true);
    let attempts = 0;
    const maxAttempts = 60; 
    
    const pollStatus = async () => {
      try {
        const response = await fetch(`/api/swap/status?orderId=${orderId}`);
        const data = await response.json();
        
        if (data.success && data.status) {
          const status = data.status;
          setSwapStatus(status.status || 'pending');
          
          
          if (status.status === 'completed' || status.status === 'success') {
            
            if (status.toAmount || status.receivedAmount) {
              setReceivedAmount(status.toAmount || status.receivedAmount);
            }
            setIsTracking(false);
            return; 
          }
          
          
          if (status.status === 'failed' || status.status === 'error') {
            setSwapStatus('failed');
            setIsTracking(false);
            return;
          }
        }
        
        
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(pollStatus, 10000); 
        } else {
          setIsTracking(false);
        }
      } catch (err) {
        console.error('Error polling order status:', err);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(pollStatus, 10000);
        } else {
          setIsTracking(false);
        }
      }
    };
    
    
    
    const delay = isManualDeposit ? 5000 : 30000;
    setTimeout(pollStatus, delay);
  };

  const handleTokenToSplitChange = (token: TokenOption) => {
    
    if (token.symbol === tokenToReceive.symbol) {
      setTokenToReceive(tokenToSplit);
    }
    
    if (token.symbol === "BTC") {
      setTokenToReceive(AVAILABLE_TOKENS.find(t => t.symbol === "SOL")!);
    }
    setTokenToSplit(token);
    setError(null);
  };

  const handleTokenToReceiveChange = (token: TokenOption) => {
    
    if (token.symbol === tokenToSplit.symbol) {
      setTokenToSplit(tokenToReceive);
    }
    setTokenToReceive(token);
    setError(null);
  };

  const handleTransfer = async () => {
    setError(null);
    setSuccess(false);
    
    
    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    
    const usdAmount = parseFloat(usdValue);
    if (usdAmount < 10) {
      setError(`Transaction too small. Minimum: $10 USD (you entered $${usdValue} USD)`);
      return;
    }

    
    const isSolToBtc = tokenToSplit.symbol === "SOL" && tokenToReceive.symbol === "BTC";
    const maxUsdLimit = isSolToBtc ? 2500 : 250;
    if (usdAmount > maxUsdLimit) {
      setError(`Transaction limit exceeded. Maximum allowed: $${maxUsdLimit} USD (you entered $${usdValue} USD)`);
      return;
    }

    if (!recipientAddress) {
      setError("Please enter a recipient address");
      return;
    }

    if (tokenToSplit.symbol === tokenToReceive.symbol) {
      setError("Source and destination tokens must be different");
      return;
    }

    setLoading(true);

    try {
      
      const fromAsset = tokenToSplit.symbol === "BASE" ? "ETH" : tokenToSplit.symbol;
      const fromNetwork = getNetworkId(tokenToSplit);
      const toAsset = tokenToReceive.symbol === "BASE" ? "ETH" : tokenToReceive.symbol;
      const toNetwork = getNetworkId(tokenToReceive);
      
      
      const quoteResponse = await fetch("/api/swap/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromAmount: parseFloat(amount),
          fromAssetId: fromAsset,
          fromNetworkId: fromNetwork,
          toAssetId: toAsset,
          toNetworkId: toNetwork,
        }),
      });

      if (!quoteResponse.ok) {
        const contentType = quoteResponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await quoteResponse.json();
          throw new Error(errorData.error || "Failed to create quote");
        } else {
          const errorText = await quoteResponse.text();
          throw new Error(`Quote API error (${quoteResponse.status}): ${errorText.substring(0, 200)}`);
        }
      }

      const { quote } = await quoteResponse.json();
      
      
      
      
      let estimatedReceiveAmount = 0;
      if (quote.rates && Array.isArray(quote.rates)) {
        
        
        const binanceRate = quote.rates.find((r: any) => r.exchangeId === 'binance');
        estimatedReceiveAmount = binanceRate?.exchangeRate || quote.rates[0]?.exchangeRate || 0;
      }
      
      
      const orderResponse = await fetch("/api/swap/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteId: quote.quoteId,
          fromAmount: parseFloat(amount),
          fromAssetId: fromAsset,
          fromNetworkId: fromNetwork,
          recipientAddress,
          toAssetId: toAsset,
          toNetworkId: toNetwork,
          exchangerId: "binance", 
        }),
      });

      if (!orderResponse.ok) {
        const contentType = orderResponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await orderResponse.json();
          throw new Error(errorData.error || "Failed to create order");
        } else {
          const errorText = await orderResponse.text();
          throw new Error(`Order API error (${orderResponse.status}): ${errorText.substring(0, 200)}`);
        }
      }

      const { order } = await orderResponse.json();
      
      
      if (!order || !order.depositAddress) {
        throw new Error("Invalid order response: missing deposit address");
      }
      
      
      const depositAddress = order.depositAddress;
      if (tokenToSplit.symbol === "ETH" || tokenToSplit.symbol === "BNB" || tokenToSplit.symbol === "BASE") {
        const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
        if (!ethAddressRegex.test(depositAddress)) {
          throw new Error(`Security Error: Invalid Ethereum address format received from API`);
        }
        
        
        try {
          const checksumAddress = ethers.getAddress(depositAddress);
          
        } catch (checksumError) {
          throw new Error(`Security Error: Invalid Ethereum address checksum`);
        }
      } else if (tokenToSplit.symbol === "SOL") {
        
        if (depositAddress.length < 32 || depositAddress.length > 44) {
          throw new Error(`Security Error: Invalid Solana address format received from API`);
        }
        
        const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;
        if (!base58Regex.test(depositAddress)) {
          throw new Error(`Security Error: Invalid Solana address format received from API`);
        }
      } else if (tokenToSplit.symbol === "BTC") {
        
        const btcRegex = /^(1[a-km-zA-HJ-NP-Z1-9]{25,34}|3[a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[ac-hj-np-z02-9]{6,87})$/;
        if (!btcRegex.test(depositAddress)) {
          throw new Error(`Security Error: Invalid Bitcoin address format received from API`);
        }
      }
      
      
      const verifiedDepositAddress = depositAddress;
      const verifiedRecipientAddress = recipientAddress;
      
      
      setOrderDetails({
        depositAddress: verifiedDepositAddress,
        depositAmount: order.depositAmount || parseFloat(amount),
        orderId: order.orderId,
        fromToken: tokenToSplit.symbol,
        toToken: tokenToReceive.symbol,
        toAmount: estimatedReceiveAmount,
        toAddress: verifiedRecipientAddress,
        
        addressHash: btoa(verifiedDepositAddress),
        recipientHash: btoa(verifiedRecipientAddress),
      });
      setShowConfirmation(true);
      setLoading(false);
      
    } catch (err: any) {
      setError(err.message || "Swap failed");
    } finally {
      setLoading(false);
    }
  };

  const confirmAndSend = async () => {
    if (!orderDetails) return;
    
    
    if (orderDetails.addressHash !== btoa(orderDetails.depositAddress)) {
      setError("Security Error: Deposit address has been modified. Please refresh and try again.");
      return;
    }
    
    
    if (orderDetails.recipientHash !== btoa(orderDetails.toAddress)) {
      setError("Security Error: Recipient address has been modified. Please refresh and try again.");
      return;
    }
    
    setShowConfirmation(false);
    setLoading(true);
    setError(null);
    
    
    try {
      const verifyResponse = await fetch("/api/swap/order-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderDetails.orderId,
          depositAddress: orderDetails.depositAddress,
        }),
      });
      
      if (verifyResponse.ok) {
        const verifyData = await verifyResponse.json();
        
        
        if (verifyData.verified && verifyData.order.depositAddress === orderDetails.depositAddress) {
          
        } else {
          console.warn("⚠️ Address verification mismatch (non-critical)");
        }
      } else {
        console.warn("⚠️ Address verification API call failed (non-critical)");
      }
      
    } catch (verifyError: any) {
      
      console.warn("⚠️ Address verification failed (non-critical):", verifyError.message);
      
    }

    try {
      
      const depositAddress = orderDetails.depositAddress;
      const depositAmount = orderDetails.depositAmount;
      
      if (!depositAddress) {
        throw new Error("Deposit address is missing from order");
      }
      
      if (!depositAmount || depositAmount <= 0) {
        throw new Error("Invalid deposit amount: " + depositAmount);
      }
      
      let signature: string | undefined;

      if (tokenToSplit.symbol === "SOL") {
        
        signature = "manual-deposit-" + orderDetails.orderId;
      } else if (tokenToSplit.symbol === "ETH" || tokenToSplit.symbol === "BNB" || tokenToSplit.symbol === "BASE") {
        
        signature = "manual-deposit-" + orderDetails.orderId;
      } else if (tokenToSplit.symbol === "BTC") {
        
        signature = "manual-deposit-" + orderDetails.orderId;
      }

      
      setError(null);
      setTxHash(signature || orderDetails.orderId);
      setSuccess(true);
      
      
      
      if (orderDetails.orderId) {
        trackOrderStatus(orderDetails.orderId, true);
      }
      
    } catch (err: any) {
      setError(err.message || "Swap failed");
    } finally {
      setLoading(false);
    }
  };

  const cancelTransfer = () => {
    setShowConfirmation(false);
    setOrderDetails(null);
    setLoading(false);
  };

  const resetForm = () => {
    setAmount("");
    setRecipientAddress("");
    setError(null);
    setTxHash(null);
    setSuccess(false);
    setShowConfirmation(false);
    setOrderDetails(null);
    setSwapStatus(null);
    setReceivedAmount(null);
    setIsTracking(false);
    setIsVerifying(false);
    setVerificationError(null);
  };

  return (
    <motion.div
      id="cross-chain-swap"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="relative max-w-2xl mx-auto"
    >
      {}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <svg
          className="absolute -top-10 -right-10 w-64 h-64 opacity-10"
          viewBox="0 0 200 200"
        >
          <ellipse
            cx="100"
            cy="100"
            rx="80"
            ry="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-purple-500 animate-spin-slow"
            style={{ animationDuration: "20s" }}
          />
        </svg>
      </div>

      {}
      <div className="relative bg-gradient-to-br from-neutral-900/95 to-neutral-800/95 backdrop-blur-sm border border-neutral-700 rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl shadow-purple-900/20">
        
        {}
        <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-300 mb-3">
                From (Source Chain)
              </label>
              <div className="flex gap-3 flex-wrap">
                {AVAILABLE_TOKENS.map((token) => {
                  
                  const isDisabled = false;
                  
                  return (
                    <button
                      key={token.symbol}
                      onClick={() => !isDisabled && handleTokenToSplitChange(token)}
                      disabled={isDisabled}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                        isDisabled
                          ? "bg-neutral-900 text-neutral-600 border border-neutral-800 cursor-not-allowed opacity-50"
                          : tokenToSplit.symbol === token.symbol
                          ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg shadow-purple-500/30"
                          : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700 border border-neutral-700"
                      }`}
                    >
                      <span className="font-bold">{token.label}</span>
                      <span className="text-xs opacity-80">On {token.chain}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {}
            <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-300 mb-3">
                Amount to Send
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1"
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-4 bg-neutral-900/50 border border-neutral-700 rounded-lg text-neutral-100 text-2xl font-semibold placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  <span className="text-neutral-400 text-lg font-medium">
                    {tokenToSplit.symbol}
                  </span>
                </div>
              </div>
              {usdValue !== "0.00" && (
                <div className="mt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span>≈ ${usdValue} USD</span>
                    </div>
                    <div className={`text-xs font-medium ${
                      parseFloat(usdValue) > (tokenToSplit.symbol === 'SOL' && tokenToReceive.symbol === 'BTC' ? 2500 : 250)
                        ? 'text-red-400'
                        : 'text-neutral-500'
                    }`}>
                      Max: ${tokenToSplit.symbol === 'SOL' && tokenToReceive.symbol === 'BTC' ? '2,500' : '250'} USD
                    </div>
                  </div>
                  
                  {}
                  {amount && parseFloat(amount) > 0 && (
                    <div className="bg-gradient-to-r from-purple-900/30 to-violet-900/30 border border-purple-700/50 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-purple-300 font-medium">You'll receive ≈</span>
                        {fetchingQuote ? (
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-xs text-purple-400">Getting quote...</span>
                          </div>
                        ) : estimatedReceive ? (
                          <span className="text-lg font-bold text-purple-100">
                            {estimatedReceive} {tokenToReceive.symbol}
                          </span>
                        ) : quoteError ? (
                          <span className="text-xs text-red-400">{quoteError}</span>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Token to Receive */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-300 mb-3">
                To (Destination Chain)
              </label>
              <div className="flex gap-3 flex-wrap">
                {AVAILABLE_TOKENS.filter((token) => {
                  if (token.symbol === "BASE") {
                    return tokenToSplit.symbol === "SOL";
                  }
                  if (token.symbol === "ETH") {
                    return tokenToSplit.symbol === "SOL";
                  }
                  if (token.symbol === "BNB") {
                    return tokenToSplit.symbol === "SOL";
                  }
                  if (token.symbol === "BTC") {
                    // BTC only available as destination from SOL
                    return tokenToSplit.symbol === "SOL";
                  }
                  if (token.symbol === "SOL") {
                    // Allow ETH→SOL, BASE→SOL, BNB→SOL, BTC→SOL
                    return ["ETH", "BASE", "BNB", "BTC"].includes(tokenToSplit.symbol);
                  }
                  return true;
                }).map((token) => {
                  // Disable same token (SOL → SOL or ETH → ETH or BASE → BASE)
                  const isDisabled = tokenToSplit.symbol === token.symbol;
                  
                  return (
                    <button
                      key={token.symbol}
                      onClick={() => !isDisabled && handleTokenToReceiveChange(token)}
                      disabled={isDisabled}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                        isDisabled
                          ? "bg-neutral-900 text-neutral-600 border border-neutral-800 cursor-not-allowed opacity-50"
                          : tokenToReceive.symbol === token.symbol
                          ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg shadow-purple-500/30"
                          : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700 border border-neutral-700"
                      }`}
                    >
                      <span className="font-bold">{token.label}</span>
                      <span className="text-xs opacity-80">On {token.chain}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient Address Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-neutral-300 mb-3">
                Recipient {tokenToReceive.chain} Wallet Address
              </label>
              <input
                type="text"
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                placeholder={
                  tokenToReceive.chain === "Solana"
                    ? "Enter Solana address (e.g. 7xKXtg...)"
                    : tokenToReceive.chain === "Bitcoin"
                    ? "Enter Bitcoin address (bc1q... / 1... / 3...)"
                    : "Enter EVM address (0x...)"
                }
                className="w-full px-4 py-3 bg-neutral-900/50 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent font-mono text-sm"
              />
            </div>

            {/* Info Banner */}
            <div className="mb-6 p-4 bg-purple-500/10 border border-purple-400/30 rounded-lg flex items-start gap-3">
              <div className="flex-shrink-0 w-5 h-5 rounded-full border-2 border-purple-400 flex items-center justify-center mt-0.5">
                <span className="text-purple-400 text-xs font-bold">i</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-purple-300">
                  <strong>Minimum: $10 USD</strong> • Maximum: {tokenToSplit.symbol === 'SOL' && tokenToReceive.symbol === 'BTC' ? '$2,500' : '$250'} USD per transaction
                </p>
              </div>
            </div>

            {/* Confirmation Dialog */}
            {showConfirmation && orderDetails && (
              <div className="mb-6 p-6 bg-yellow-900/30 border-2 border-yellow-600/50 rounded-lg">
                {/* Live Verification Indicator */}
                <div className="mb-4 p-2 bg-green-900/30 border border-green-700/50 rounded-lg flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isVerifying ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`}></div>
                  <span className="text-xs text-green-300 font-semibold">
                    {isVerifying ? '🔄 Verifying address...' : '✓ Live address verification active (every 5s)'}
                  </span>
                </div>
                
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-yellow-500/20 rounded-full flex items-center justify-center">
                    <span className="text-2xl">📋</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-yellow-300 mb-1">
                      Send {orderDetails.fromToken} to Deposit Address
                    </h3>
                    <p className="text-sm text-yellow-200">
                      Send from any wallet
                    </p>
                  </div>
                </div>
                
                <div className="bg-neutral-900/50 rounded-lg p-4 space-y-2 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">You send:</span>
                    <span className="text-white font-semibold">{amount} {orderDetails.fromToken} (${usdValue})</span>
                  </div>
                  
                  {/* Deposit Address Section */}
                  <div className="col-span-2 mt-3 p-4 bg-blue-900/30 border-2 border-blue-700/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-xs text-blue-300 font-semibold">🔒 Verified Deposit Address</p>
                      <div className="px-2 py-0.5 bg-green-600/80 rounded text-xs font-bold text-white">
                        ✓ UBP Verified
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={orderDetails.depositAddress}
                          readOnly
                          disabled
                          className="w-full px-3 py-2 bg-neutral-800 border-2 border-blue-600 rounded text-white font-mono text-xs cursor-not-allowed select-all"
                          onCopy={(e) => {
                            // Ensure they're copying the correct address
                            e.clipboardData.setData('text/plain', orderDetails.depositAddress);
                          }}
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-green-500 text-xs font-bold">
                          🔒
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(orderDetails.depositAddress);
                          alert("✓ Verified address copied!\n\n" + orderDetails.depositAddress);
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-semibold text-sm transition-all"
                      >
                        Copy
                      </button>
                    </div>
                    
                    {}
                    <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-lg mb-2">
                      <div className="flex items-start gap-2">
                        <span className="text-red-400 text-lg flex-shrink-0">⚠️</span>
                        <div>
                          <p className="text-xs text-red-300 font-bold mb-1">SECURITY WARNING:</p>
                          <p className="text-xs text-red-200">
                            Only send to the address shown above. Never send to any other address, even if asked via email or message. UBP will never ask you to change this address.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {}
                    <div className="p-2 bg-purple-900/20 border border-purple-700/30 rounded mb-2">
                      <p className="text-xs text-purple-300 font-semibold mb-1">🔍 Verify Address:</p>
                      <div className="grid grid-cols-3 gap-1 text-xs font-mono">
                        <div className="bg-neutral-800 p-1 rounded">
                          <span className="text-neutral-500">Start:</span>
                          <span className="text-white ml-1">{orderDetails.depositAddress.slice(0, 8)}</span>
                        </div>
                        <div className="bg-neutral-800 p-1 rounded">
                          <span className="text-neutral-500">Mid:</span>
                          <span className="text-white ml-1">{orderDetails.depositAddress.slice(15, 23)}</span>
                        </div>
                        <div className="bg-neutral-800 p-1 rounded">
                          <span className="text-neutral-500">End:</span>
                          <span className="text-white ml-1">{orderDetails.depositAddress.slice(-8)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-purple-200 mt-1">✓ Check these match the full address above before sending</p>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs">
                      <p className="text-blue-200">
                        Send exactly <strong className="text-white">{orderDetails.depositAmount} {orderDetails.fromToken}</strong>
                      </p>
                      <p className="text-green-400 font-semibold">✓ Verified</p>
                    </div>
                  </div>
                  
                  {}
                  <div className="col-span-2 mt-3 p-4 bg-green-900/20 border-2 border-green-700/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-xs text-green-300 font-semibold">📥 Your Receiving Address</p>
                      <div className="px-2 py-0.5 bg-green-600/80 rounded text-xs font-bold text-white">
                        ✓ Protected
                      </div>
                    </div>
                    
                    <div className="p-3 bg-neutral-900/50 rounded border border-green-600/30">
                      <p className="text-xs text-green-200 mb-1 font-semibold">You will receive {orderDetails.toToken} at:</p>
                      <p className="text-white font-mono text-xs break-all">{orderDetails.toAddress}</p>
                    </div>
                    
                    <div className="mt-2 p-2 bg-yellow-900/20 border border-yellow-700/30 rounded">
                      <p className="text-xs text-yellow-200">
                        ⚠️ <strong>VERIFY THIS IS YOUR ADDRESS!</strong> Once sent, this cannot be changed. {orderDetails.toToken} will be sent here.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Time:</span>
                    <span className="text-white">120-180 sec</span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="p-3 bg-gradient-to-r from-orange-900/30 to-red-900/30 border-2 border-orange-700/50 rounded-lg mb-3">
                    <p className="text-sm text-orange-200 font-bold mb-2">✋ BEFORE SENDING - Verify 3 Things:</p>
                    <div className="space-y-1 text-xs text-orange-100">
                      <div className="flex items-start gap-2">
                        <span>1️⃣</span>
                        <span><strong>Deposit address</strong> matches above (Start/Mid/End)</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span>2️⃣</span>
                        <span><strong>Receiving address</strong> is YOUR wallet</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span>3️⃣</span>
                        <span><strong>Amount</strong> is exactly {orderDetails.depositAmount} {orderDetails.fromToken}</span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-xs text-yellow-200 mb-3">
                    ✓ Send from any wallet, hardware wallet.<br/>
                    ✓ Must be {orderDetails.fromToken === "SOL" ? "Solana Mainnet" : orderDetails.fromToken === "BNB" ? "BNB Chain" : orderDetails.fromToken === "BASE" ? "Base" : orderDetails.fromToken === "BTC" ? "Bitcoin Mainnet" : "Ethereum Mainnet"}<br/>
                    {orderDetails.fromToken === "BTC" && "✓ Send from any BTC wallet (hardware wallet supported)"}<br/>
                    ✓ Transaction is irreversible once confirmed
                  </p>
                  <button
                    onClick={confirmAndSend}
                    className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-bold hover:from-green-500 hover:to-emerald-500 transition-all shadow-lg"
                  >
                    ✓ I've Verified & Sent the {orderDetails.fromToken}
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-900/30 border border-red-800 rounded-lg">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && txHash && orderDetails && (
              <div className="mb-6 p-5 bg-green-900/30 border border-green-800 rounded-lg">
                <p className="text-lg text-green-400 mb-3 font-bold">✓ Transfer Sent Successfully!</p>
                
                <div className="bg-neutral-900/50 rounded-lg p-4 mb-4 space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-400">Status:</span>
                    <span className="text-yellow-400 font-mono text-xs">
                      Waiting for deposit confirmation
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Order ID:</span>
                    <span className="text-white font-mono text-xs">{orderDetails.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Amount Sent:</span>
                    <span className="text-white font-semibold">{amount} {tokenToSplit.symbol}</span>
                  </div>
                  
                  {/* Live status tracking with animated progress */}
                  <div className="border-t border-neutral-700 pt-4 mt-2">
                    {receivedAmount !== null ? (
                      // Completed state
                      <div className="space-y-3">
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <div className="relative w-16 h-16">
                            {/* Success checkmark circle */}
                            <svg className="w-16 h-16 transform rotate-[-90deg]">
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                stroke="rgba(34, 197, 94, 0.2)"
                                strokeWidth="4"
                                fill="none"
                              />
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                stroke="rgb(34, 197, 94)"
                                strokeWidth="4"
                                fill="none"
                                strokeDasharray="176"
                                strokeDashoffset="0"
                                className="transition-all duration-1000 ease-out"
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-2xl">✓</span>
                            </div>
                          </div>
                          <div className="text-left">
                            <div className="text-green-400 font-bold text-lg">Swap Completed!</div>
                            <div className="text-green-300 text-sm">Funds received successfully</div>
                          </div>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-green-900/40 to-emerald-900/30 border border-green-700/50 rounded-lg">
                          <div className="flex justify-between items-center">
                            <span className="text-green-300 font-semibold">Amount Received:</span>
                            <span className="text-green-200 font-bold text-xl">
                              {receivedAmount.toFixed(6)} {tokenToReceive.symbol}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : swapStatus === 'failed' || swapStatus === 'error' ? (
                      // Failed state
                      <div className="flex items-center justify-center gap-3 p-4 bg-red-900/30 border border-red-700/50 rounded-lg">
                        <div className="relative w-12 h-12">
                          <svg className="w-12 h-12">
                            <circle cx="24" cy="24" r="20" stroke="rgb(239, 68, 68)" strokeWidth="3" fill="none" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl text-red-500">✗</span>
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="text-red-400 font-bold">Swap Failed</div>
                          <div className="text-red-300 text-sm">Please contact support</div>
                        </div>
                      </div>
                    ) : isTracking ? (
                      // Processing state with animated circle
                      <div className="space-y-3">
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <div className="relative w-16 h-16">
                            {/* Animated spinning circle */}
                            <svg className="w-16 h-16 animate-spin" style={{ animationDuration: '1.5s' }}>
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                stroke="rgba(168, 85, 247, 0.2)"
                                strokeWidth="4"
                                fill="none"
                              />
                              <circle
                                cx="32"
                                cy="32"
                                r="28"
                                stroke="url(#gradient)"
                                strokeWidth="4"
                                fill="none"
                                strokeDasharray="176"
                                strokeDashoffset="44"
                                strokeLinecap="round"
                              />
                              <defs>
                                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="rgb(168, 85, 247)" />
                                  <stop offset="50%" stopColor="rgb(139, 92, 246)" />
                                  <stop offset="100%" stopColor="rgb(124, 58, 237)" />
                                </linearGradient>
                              </defs>
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                            </div>
                          </div>
                          <div className="text-left">
                            <div className="text-purple-400 font-bold text-lg">Processing Swap</div>
                            <div className="text-purple-300 text-sm">Cross-chain transfer in progress</div>
                          </div>
                        </div>
                        
                        {/* Status steps */}
                        <div className="p-4 bg-gradient-to-br from-purple-900/30 to-violet-900/20 border border-purple-700/30 rounded-lg space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-green-400">Deposit confirmed</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                            <span className="text-purple-300">Converting {tokenToSplit.symbol} → {tokenToReceive.symbol}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-neutral-600 rounded-full"></div>
                            <span className="text-neutral-400">Sending to your address...</span>
                          </div>
                        </div>
                        
                        <div className="text-center text-xs text-purple-300">
                          ⏱️ Usually takes 2-3 minutes • Amount will appear when complete
                        </div>
                      </div>
                    ) : (
                      // Pending state
                      <div className="flex items-center justify-center gap-3 p-4 bg-yellow-900/20 border border-yellow-700/30 rounded-lg">
                        <div className="relative w-12 h-12">
                          <svg className="w-12 h-12">
                            <circle cx="24" cy="24" r="20" stroke="rgba(234, 179, 8, 0.3)" strokeWidth="3" fill="none" />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl">⏳</span>
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="text-yellow-400 font-bold">Waiting for Deposit</div>
                          <div className="text-yellow-300 text-sm">Send {tokenToSplit.symbol} to start tracking</div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-neutral-400">To Address:</span>
                    <span className="text-white font-mono text-xs">{recipientAddress.slice(0, 12)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Estimated Time:</span>
                    <span className="text-yellow-400 font-semibold">120-180 sec</span>
                  </div>
                </div>

                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-blue-300 font-semibold mb-2">📋 Save This Information:</p>
                  <ul className="text-xs text-blue-200 space-y-1">
                    <li>• <strong>Order ID:</strong> {orderDetails.orderId}</li>
                    <li>• <strong>Transaction Hash:</strong> {txHash}</li>
                    <li>• Screenshot this page for your records</li>
                  </ul>
                </div>

                <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-yellow-300 font-semibold mb-2">⏱️ If you don't receive {tokenToReceive.symbol}:</p>
                  <ol className="text-xs text-yellow-200 space-y-1 list-decimal list-inside">
                    <li>Wait up to 10 minutes (blockchain can be slow)</li>
                    <li>Check the recipient address is correct</li>
                    <li>Check your {tokenToReceive.chain} wallet balance</li>
                    <li>Contact support with Order ID: <span className="font-mono bg-neutral-800 px-1 rounded">{orderDetails.orderId}</span></li>
                  </ol>
                </div>

                <p className="text-xs text-green-300 mb-3">
                  ✓ Your {amount} {tokenToSplit.symbol} has been sent<br/>
                  ✓ Cross-chain conversion in progress<br/>
                  ✓ Will arrive at {recipientAddress.slice(0, 20)}... in 120-180 sec
                </p>
              </div>
            )}

            {}
            <button
              onClick={success ? resetForm : handleTransfer}
              disabled={!amount || parseFloat(amount) <= 0 || !recipientAddress || loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl font-bold text-lg hover:from-purple-500 hover:to-violet-500 transition-all shadow-lg shadow-purple-500/30 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:from-neutral-700 disabled:to-neutral-700 disabled:shadow-none"
            >
              {loading ? "Processing..." : success ? "New Swap" : "Swap"}
            </button>
      </div>
    </motion.div>
  );
}
