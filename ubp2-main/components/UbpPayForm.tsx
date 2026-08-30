"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { parseUbpPay, UbpPayRequest } from "@/lib/ubpPay";
import { parseUbp } from "@/lib/ubpParser";
import { useBnbWallet } from "./BnbWalletProvider";
import { sendBnbTransaction } from "@/lib/bnbTransaction";

interface UbpPayFormProps {
  initialUbp?: string;
}

export default function UbpPayForm({ initialUbp }: UbpPayFormProps) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { setVisible } = useWalletModal();
  const bnbWallet = useBnbWallet();

  const [ubpInput, setUbpInput] = useState(initialUbp || "");
  const [payRequest, setPayRequest] = useState<any | null>(null); 
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [txSignature, setTxSignature] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  
  
  const [isAddressUbp, setIsAddressUbp] = useState(false);
  const [addressRecipient, setAddressRecipient] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [memoInput, setMemoInput] = useState("");

  const handleLoadPaymentFromInput = async (input: string) => {
    setError(null);
    setPayRequest(null);
    setTxSignature(null);
    setPaymentId(null);
    setIsAddressUbp(false);
    setAddressRecipient("");
    setAmountInput("");
    setMemoInput("");

    
    const twitterMatch = input.trim().match(/^ubp:twitter\/@?(.+)$/i);
    if (!twitterMatch) {
      setError("Invalid UBP format. Please use: ubp:twitter/@handle");
      return;
    }

    const handle = twitterMatch[1];
    try {
      
      const response = await fetch(`/api/profiles/get?handle=${handle}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          setError(`Twitter handle @${handle} not found. User needs to create a UBP profile first.`);
        } else {
          setError(`Failed to resolve Twitter handle`);
        }
        return;
      }
      
      const data = await response.json();
      const profile = data.profile;
      
      console.log('🔵 Profile data:', profile);
      
      if (profile) {
        
        let recipientAddress = profile.wallet_address || null;
        
        console.log('🔵 Initial address from profile.wallet_address:', recipientAddress);
        console.log('🔵 Profile wallets:', profile.wallets);
        console.log('🔵 BNB wallet connected?', bnbWallet.connected);
        console.log('🔵 BNB wallet account:', bnbWallet.account);
        
        
        if (profile.wallets && Array.isArray(profile.wallets) && profile.wallets.length > 0) {
          
          if (bnbWallet.connected && bnbWallet.account) {
            const bnbWalletData = profile.wallets.find((w: any) => 
              w.network === 'bnb-mainnet' || w.network === 'bnb-testnet'
            );
            console.log('🔵 Found BNB wallet in profile:', bnbWalletData);
            if (bnbWalletData) {
              recipientAddress = bnbWalletData.wallet_address;
              console.log('✅ Using BNB wallet address:', recipientAddress);
            }
          }
          
          if (!recipientAddress && profile.wallets[0]) {
            recipientAddress = profile.wallets[0].wallet_address;
            console.log('🔵 Using first wallet:', recipientAddress);
          }
        }
        
        console.log('🔵 Final recipient address:', recipientAddress);
        
        if (recipientAddress) {
          setIsAddressUbp(true);
          setAddressRecipient(recipientAddress);
          setUbpInput(input);
        } else {
          setError(`Twitter handle @${handle} has no wallet connected.`);
        }
      } else {
        setError(`Twitter handle @${handle} not found. User needs to create a UBP profile first.`);
      }
    } catch (err) {
      console.error('Error resolving handle:', err);
      setError("Failed to resolve Twitter handle");
    }
  };

  
  useEffect(() => {
    if (initialUbp && initialUbp.trim()) {
      handleLoadPaymentFromInput(initialUbp);
    }
    
  }, [initialUbp]);

  const handleLoadPayment = (e: React.FormEvent) => {
    e.preventDefault();
    handleLoadPaymentFromInput(ubpInput);
  };

  const handleCreatePaymentFromAddress = () => {
    setError(null);
    
    
    const amount = parseFloat(amountInput);
    if (isNaN(amount) || amount <= 0) {
      setError("Amount must be a positive number");
      return;
    }

    console.log('🔵 Creating payment for address:', addressRecipient);
    console.log('🔵 Is BNB address (0x...):', /^0x[a-fA-F0-9]{40}$/.test(addressRecipient));

    
    if (/^0x[a-fA-F0-9]{40}$/.test(addressRecipient)) {
      console.log('✅ Creating BNB payment request');
      const paymentRequest = {
        chain: "bnb",
        type: "pay",
        recipient: addressRecipient,
        amount,
        asset: "BNB",
        memo: memoInput.trim() || undefined,
      };
      setPayRequest(paymentRequest);
      setIsAddressUbp(false);
      return;
    }

    
    console.log('✅ Creating SOL payment request');
    const paymentRequest: UbpPayRequest = {
      chain: "sol",
      type: "pay",
      recipient: addressRecipient,
      amount,
      asset: "SOL",
      memo: memoInput.trim() || undefined,
    };

    setPayRequest(paymentRequest);
    setIsAddressUbp(false);
  };

  const handleSendPayment = async () => {
    if (!payRequest) {
      return;
    }

    console.log('🔵 Payment request:', payRequest);
    console.log('🔵 Chain:', payRequest.chain);
    console.log('🔵 BNB wallet connected:', bnbWallet.connected);
    console.log('🔵 Phantom wallet connected:', connected);

    setSending(true);
    setError(null);
    let createdPaymentId: string | null = null;

    try {
      
      if (payRequest.chain === "bnb") {
        console.log('✅ Using BNB payment flow with MetaMask');
        if (!bnbWallet.connected) {
          await bnbWallet.connect();
        }
        if (!bnbWallet.account) {
          throw new Error("Please connect MetaMask to send BNB");
        }

        
        const createResponse = await fetch("/api/payments/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: bnbWallet.account,
            recipient: payRequest.recipient,
            amount: payRequest.amount,
            asset: payRequest.asset,
            memo: payRequest.memo,
            ubp_string: ubpInput || undefined,
            network: "bnb-mainnet",
          }),
        });

        if (!createResponse.ok) {
          throw new Error("Failed to create payment record");
        }

        const createData = await createResponse.json();
        createdPaymentId = createData.payment.id;
        setPaymentId(createdPaymentId);

        
        const result = await sendBnbTransaction({
          from: bnbWallet.account,
          to: payRequest.recipient,
          amountBnb: payRequest.amount,
          chainId: bnbWallet.chainId || undefined,
        });

        if (!result.success) {
          throw new Error(result.error || "BNB transaction failed");
        }

        
        await fetch(`/api/payments/${createdPaymentId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transaction_signature: result.txHash,
            status: result.blockNumber ? "confirmed" : "submitted",
          }),
        });

        setTxSignature(result.txHash || null);
        alert("✅ BNB payment sent: " + result.txHash);
        return;
      }

      
      if (!publicKey || !connected) {
        throw new Error("Please connect Phantom wallet to send SOL");
      }

      
      const createResponse = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: publicKey.toString(),
          recipient: payRequest.recipient,
          amount: payRequest.amount,
          asset: payRequest.asset,
          memo: payRequest.memo,
          ubp_string: ubpInput || undefined,
        }),
      });

      if (!createResponse.ok) {
        throw new Error("Failed to create payment record");
      }

      const createData = await createResponse.json();
      createdPaymentId = createData.payment.id;
      setPaymentId(createdPaymentId);

      
      const recipientPubkey = new PublicKey(payRequest.recipient);

      
      const transaction = new Transaction();

      
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: recipientPubkey,
          lamports: payRequest.amount * LAMPORTS_PER_SOL,
        })
      );

      
      if (payRequest.memo) {
        const memoInstruction = new TransactionInstruction({
          keys: [],
          programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"),
          data: Buffer.from(payRequest.memo, "utf-8"),
        });
        transaction.add(memoInstruction);
      }

      
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;

      
      const signature = await sendTransaction(transaction, connection);

      
      const confirmation = await connection.confirmTransaction(signature, "confirmed");

      
      const signatureStatus = await connection.getSignatureStatus(signature);
      const slot = signatureStatus?.value?.slot;

      
      await fetch(`/api/payments/${createdPaymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transaction_signature: signature,
          blockhash: blockhash,
          slot: slot,
          status: "confirmed",
        }),
      });

      setTxSignature(signature);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to send payment";
      setError(errorMessage);

      
      if (createdPaymentId) {
        try {
          await fetch(`/api/payments/${createdPaymentId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status: "failed",
              error_message: errorMessage,
            }),
          });
        } catch (updateError) {
          console.error("Failed to update payment status:", updateError);
        }
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      id="ubp-pay"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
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
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
          <motion.circle
            cx="95"
            cy="50"
            r="1.5"
            fill="#9ca3af"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>
      </div>
      
      <div className="relative">
        <h3 className="text-xl font-semibold text-neutral-100 mb-2">
          UBP Pay (Solana)
        </h3>
        <p className="text-sm text-neutral-400 mb-6">
          Enter <code className="font-mono text-xs bg-neutral-900 px-1 py-0.5 rounded text-neutral-200">ubp:twitter/@alice</code> to send SOL to anyone with a UBP profile.
        </p>

        {!payRequest && !isAddressUbp ? (
          <form onSubmit={handleLoadPayment} className="space-y-4">
            <div>
              <input
                type="text"
                value={ubpInput}
                onChange={(e) => setUbpInput(e.target.value)}
                placeholder="ubp:twitter/@alice"
                className="w-full px-4 py-3 border border-neutral-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
              />
            </div>

            <button
              type="submit"
              disabled={!ubpInput.trim()}
              className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Load payment
              </button>
          </form>
        ) : isAddressUbp ? (
          <div className="space-y-4">
            {}
            <div className="p-4 bg-neutral-900 rounded-lg border border-neutral-700">
              <p className="text-xs text-neutral-400 mb-2">Recipient Address</p>
              <p className="text-sm font-mono text-neutral-100 break-all">
                {addressRecipient}
              </p>
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Amount (SOL) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                step="0.000000001"
                min="0"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="0.1"
                className="w-full px-4 py-3 border border-neutral-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-2">Memo (optional)</label>
              <input
                type="text"
                value={memoInput}
                onChange={(e) => setMemoInput(e.target.value)}
                placeholder="Payment memo"
                className="w-full px-4 py-3 border border-neutral-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent bg-neutral-900 text-neutral-100 placeholder-neutral-500"
              />
            </div>

            <button
              onClick={handleCreatePaymentFromAddress}
              disabled={!amountInput.trim()}
              className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create payment
            </button>

            <button
              onClick={() => {
                setIsAddressUbp(false);
                setAddressRecipient("");
                setAmountInput("");
                setMemoInput("");
                setError(null);
              }}
              className="w-full px-6 py-3 border border-neutral-600 text-neutral-300 rounded-lg font-medium hover:bg-neutral-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : payRequest ? (
          <div className="space-y-4">
            {}
            <div className="space-y-3 p-4 bg-neutral-900 rounded-lg border border-neutral-700">
              <div>
                <p className="text-xs text-neutral-400 mb-1">Chain</p>
                <p className="text-sm font-medium text-neutral-100">
                  Solana (mainnet)
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-400 mb-1">Recipient</p>
                <p className="text-sm font-mono text-neutral-100 break-all">
                  {payRequest.recipient}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-400 mb-1">Amount</p>
                <p className="text-sm font-medium text-neutral-100">
                  {payRequest.amount} {payRequest.asset}
                </p>
              </div>
              {payRequest.memo && (
                <div>
                  <p className="text-xs text-neutral-400 mb-1">Memo</p>
                  <p className="text-sm text-neutral-100">{payRequest.memo}</p>
                </div>
              )}
            </div>

            {}
            {!connected ? (
              <button
                onClick={() => setVisible(true)}
                className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors"
              >
                Connect Phantom
              </button>
            ) : (
              <button
                onClick={handleSendPayment}
                disabled={sending}
                className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? "Sending..." : "Send payment"}
              </button>
            )}

            {}
            <button
              onClick={() => {
                setPayRequest(null);
                setTxSignature(null);
                setPaymentId(null);
                setError(null);
              }}
              className="w-full px-6 py-3 border border-neutral-600 text-neutral-300 rounded-lg font-medium hover:bg-neutral-700 transition-colors"
            >
              Edit payment
            </button>
          </div>
        ) : null}

        {}
        {txSignature && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-green-900/30 border border-green-800 rounded-lg"
          >
            <p className="text-sm font-medium text-green-400 mb-2">
              Payment sent!
            </p>
            {paymentId && (
              <p className="text-xs text-green-300 mb-2">
                Payment ID: <span className="font-mono">{paymentId}</span>
              </p>
            )}
            <a
              href={`https://solscan.io/tx/${txSignature}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-mono text-green-300 hover:underline break-all"
            >
              View on Solscan
            </a>
          </motion.div>
        )}

        {}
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

