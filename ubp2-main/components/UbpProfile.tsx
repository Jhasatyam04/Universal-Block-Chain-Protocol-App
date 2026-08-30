"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { useBnbWallet } from "./BnbWalletProvider";
import { useEthWallet } from "./EthWalletProvider";
import { useBtcWallet } from "./BtcWalletProvider";

function getMetaMaskProvider(): any {
  if (typeof window === 'undefined') return null;
  if (!window.ethereum) return null;
  if (window.ethereum.providers?.length) {
    return window.ethereum.providers.find((p: any) => p.isMetaMask) || null;
  }
  if (window.ethereum.isMetaMask) {
    return window.ethereum;
  }
  return null;
}

type NetworkType = 'solana' | 'bnb' | 'eth' | 'btc' | 'base';

interface Profile {
  id: string;
  twitter_handle: string;
  wallet_address: string;
  network: string;
  created_at: string;
}

function niceAddr(a: string): string {
  return a ? (a.slice(0, 4) + '…' + a.slice(-4)) : '-';
}

function resolveUBPLink(s: string): string | null {
  s = s.trim();
  if (!s) return null;
  
  if (s.startsWith('ubp:')) {
    const parts = s.split(':')[1].split('/');
    if (parts.length >= 2 && parts[0].toLowerCase() === 'twitter') {
      let handle = parts[1];
      if (handle.startsWith('@')) handle = handle.slice(1);
      return handle.toLowerCase();
    }
  } else if (s.startsWith('@')) {
    return s.slice(1).toLowerCase();
  }
  return null;
}

export default function UbpProfile() {
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction, disconnect } = useWallet();
  const { setVisible } = useWalletModal();
  const bnbWallet = useBnbWallet();
  const ethWallet = useEthWallet();
  const btcWallet = useBtcWallet();
  const searchParams = useSearchParams();

  const [selectedNetwork, setSelectedNetwork] = useState<NetworkType>('solana');
  const [twitterHandle, setTwitterHandle] = useState("");
  const [isTwitterAuthenticated, setIsTwitterAuthenticated] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [ubpInput, setUbpInput] = useState("");
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const [resolvedHandle, setResolvedHandle] = useState<string | null>(null);
  const [resolvedNetwork, setResolvedNetwork] = useState<string | null>(null);
  const [sendAmount, setSendAmount] = useState("");
  const [currencyMode, setCurrencyMode] = useState<'CRYPTO' | 'USD'>('USD'); 
  const [cryptoPrices, setCryptoPrices] = useState<{
    btc: number;
    eth: number;
    bnb: number;
    sol: number;
    base: number;
  }>({ btc: 100000, eth: 4000, bnb: 700, sol: 200, base: 4000 });
  const [pricesLoading, setPricesLoading] = useState(true);
  const [log, setLog] = useState('Loading...');
  const [sending, setSending] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [loadingProfiles, setLoadingProfiles] = useState(false);

  useEffect(() => {
    setLog(`${new Date().toLocaleTimeString()} — Demo loaded — Multi-chain support (Solana, BNB, Ethereum, Bitcoin & Base)\n\nStatus: idle`);
  }, []);

  useEffect(() => {
    const fetchCryptoPrices = async () => {
      try {
        setPricesLoading(true);
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana&vs_currencies=usd');
        const data = await response.json();
        console.log('Live crypto prices fetched:', data);
        setCryptoPrices({
          btc: data.bitcoin?.usd || 100000,
          eth: data.ethereum?.usd || 4000,
          bnb: data.binancecoin?.usd || 700,
          sol: data.solana?.usd || 200,
          base: data.ethereum?.usd || 4000, 
        });
        setPricesLoading(false);
      } catch (error) {
        console.error('Error fetching crypto prices:', error);
        
        setCryptoPrices({ btc: 100000, eth: 4000, bnb: 700, sol: 200, base: 4000 });
        setPricesLoading(false);
      }
    };
    
    fetchCryptoPrices();
    
    const interval = setInterval(fetchCryptoPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  
  const getCurrentWalletAddress = (): string | null => {
    if (selectedNetwork === 'solana') {
      return publicKey?.toString() || null;
    } else if (selectedNetwork === 'bnb') {
      return bnbWallet.account;
    } else if (selectedNetwork === 'eth') {
      return ethWallet.account;
    } else if (selectedNetwork === 'btc') {
      return btcWallet.account;
    } else if (selectedNetwork === 'base') {
      return ethWallet.account; 
    }
    return null;
  };

  const isWalletConnected = selectedNetwork === 'solana' ? connected : 
                           selectedNetwork === 'bnb' ? bnbWallet.connected :
                           selectedNetwork === 'eth' ? ethWallet.connected :
                           selectedNetwork === 'btc' ? btcWallet.connected :
                           selectedNetwork === 'base' ? ethWallet.connected :
                           false;

  
  const loadUserProfiles = async () => {
    try {
      setLoadingProfiles(true);
      
      
      const walletAddress = getCurrentWalletAddress();
      if (!walletAddress) {
        setProfiles([]);
        return;
      }
      
      
      const response = await fetch(`/api/profiles/list?wallet_address=${encodeURIComponent(walletAddress)}&limit=100`);
      if (!response.ok) throw new Error('Failed to load profiles');
      
      const data = await response.json();
      console.log('👤 Your profiles:', data.profiles);
      
      setProfiles(data.profiles || []);
    } catch (error) {
      console.error('Error loading profiles:', error);
      setLog(`${new Date().toLocaleTimeString()} — Error loading profiles\n\n${log}`);
    } finally {
      setLoadingProfiles(false);
    }
  };

  
  useEffect(() => {
    
    const storedAuth = localStorage.getItem('twitter_authenticated');
    const storedHandle = localStorage.getItem('twitter_handle');
    
    if (storedAuth === 'true' && storedHandle) {
      setIsTwitterAuthenticated(true);
      setTwitterHandle(storedHandle);
    }
    
    
    loadUserProfiles();
  }, [publicKey, bnbWallet.account, ethWallet.account, btcWallet.account, selectedNetwork]); 

  
  useEffect(() => {
    const twitterAuth = searchParams?.get('twitter_auth');
    const username = searchParams?.get('username');
    const error = searchParams?.get('error');
    const errorMessage = searchParams?.get('message');
    
    if (twitterAuth === 'success' && username) {
      setTwitterHandle('@' + username);
      setIsTwitterAuthenticated(true);
      
      
      localStorage.setItem('twitter_authenticated', 'true');
      localStorage.setItem('twitter_handle', '@' + username);
      
      
      fetch(`/api/profiles/get?handle=${username}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.profile && !connected) {
            
            setTimeout(() => {
              setVisible(true);
            }, 500);
          }
        })
        .catch(err => console.error('Error checking for existing profile:', err));
      
      setLog((prevLog) => `${new Date().toLocaleTimeString()} — Twitter authenticated: @${username}\n\n${prevLog}`);
      
      window.history.replaceState({}, '', window.location.pathname);
    } else if (error) {
      const errorMsg = errorMessage || error;
      setLog((prevLog) => `${new Date().toLocaleTimeString()} — Twitter auth error: ${errorMsg}\n\n${prevLog}`);
      alert(`Twitter authentication failed: ${errorMsg}\n\nPlease check:\n1. Callback URL is registered in Twitter Developer Portal\n2. Redirect URI matches exactly\n3. App has OAuth 2.0 enabled`);
      
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [searchParams]);

  const handleClaimProfile = async () => {
    console.log('🔵 handleClaimProfile called');
    const handleRaw = twitterHandle.trim();
    console.log('🔵 Twitter handle:', handleRaw);
    console.log('🔵 Network:', selectedNetwork);
    console.log('🔵 Wallet connected:', isWalletConnected);
    
    const walletAddress = getCurrentWalletAddress();
    console.log('🔵 Wallet address:', walletAddress);
    
    if (!handleRaw) {
      alert('Enter a twitter handle (e.g. @kishan).');
      return;
    }
    if (!isWalletConnected || !walletAddress) {
      alert('Connect wallet first to link your wallet.');
      return;
    }

    const handle = handleRaw.startsWith('@') ? handleRaw.slice(1) : handleRaw;
    
    
    const networkString = selectedNetwork === 'solana' ? 'solana' : 
                         selectedNetwork === 'bnb' ? 'bnb-mainnet' :
                         selectedNetwork === 'eth' ? 'eth-mainnet' :
                         selectedNetwork === 'btc' ? 'btc-mainnet' :
                         selectedNetwork === 'base' ? 'base-mainnet' :
                         'solana';
    
    try {
      console.log('🔵 Calling API with:', {
        twitter_handle: handle,
        wallet_address: walletAddress,
        network: networkString
      });
      
      const response = await fetch('/api/profiles/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          twitter_handle: handle,
          wallet_address: walletAddress,
          network: networkString
        })
      });

      console.log('🔵 API Response status:', response.status);

      if (!response.ok) {
        const error = await response.json();
        console.error('❌ API Error:', error);
        if (response.status === 409) {
          
          if (error.error?.includes('already connected')) {
            alert('This wallet is already connected to @' + handle);
          } else {
            alert('This Twitter handle is already claimed. If this is your handle, make sure you\'re authenticated with the same Twitter account.');
          }
        } else {
          alert('Failed to claim profile: ' + error.error);
        }
        return;
      }

      const data = await response.json();
      console.log('✅ Profile action:', data);
      
      
      if (data.action === 'wallet_added') {
        setLog(`${new Date().toLocaleTimeString()} — Wallet added: @${handle} → ${walletAddress} (${selectedNetwork})\n\n${log}`);
        alert(`✅ ${selectedNetwork === 'solana' ? 'Solana' : 'BNB'} wallet connected to @${handle}!\n\nYou can now receive payments on both networks.`);
      } else {
        setLog(`${new Date().toLocaleTimeString()} — Profile claimed: @${handle} → ${walletAddress} (${selectedNetwork})\n\n${log}`);
        alert('✅ Profile claimed: @' + handle);
      }
      
      
      await loadUserProfiles();
    } catch (error) {
      console.error('❌ Error claiming profile:', error);
      alert('Failed to claim profile. Please try again.');
    }
  };

  const handleResolve = async () => {
    const handle = resolveUBPLink(ubpInput);
    console.log('🔵 Resolving handle:', handle);
    
    if (!handle) {
      setResolvedAddress(null);
      setResolvedHandle(null);
      setResolvedNetwork(null);
      setLog(`${new Date().toLocaleTimeString()} — Invalid UBP format. Try: ubp:twitter/@handle\n\n${log}`);
      return;
    }

    
    const queryNetwork = selectedNetwork === 'solana' ? 'solana' : 
                        selectedNetwork === 'bnb' ? 'bnb-mainnet' :
                        selectedNetwork === 'eth' ? 'eth-mainnet' :
                        selectedNetwork === 'btc' ? 'btc-mainnet' :
                        selectedNetwork === 'base' ? 'base-mainnet' :
                        'solana';

    try {
      console.log('🔵 Calling API:', `/api/profiles/get?handle=${handle}&network=${queryNetwork}`);
      const response = await fetch(`/api/profiles/get?handle=${handle}&network=${queryNetwork}`);
      console.log('🔵 API Response status:', response.status);
      
      if (!response.ok) {
        if (response.status === 404) {
          const errorData = await response.json().catch(() => ({}));
          setResolvedAddress(null);
          setResolvedHandle(null);
          setResolvedNetwork(null);
          
          
          if (errorData.error?.includes('no') && errorData.error?.includes('wallet')) {
            const networkName = selectedNetwork === 'solana' ? 'Solana' : 
                               selectedNetwork === 'bnb' ? 'BNB Chain' :
                               selectedNetwork === 'eth' ? 'Ethereum' :
                               selectedNetwork === 'btc' ? 'Bitcoin' :
                               selectedNetwork === 'base' ? 'Base' :
                               'this network';
            setLog(`${new Date().toLocaleTimeString()} — @${handle} doesn't have a ${networkName} wallet connected.\n\n${log}`);
          } else {
            setLog(`${new Date().toLocaleTimeString()} — @${handle} not found. Invite them to claim their UBP profile.\n\n${log}`);
          }
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('❌ API Error:', errorData);
          throw new Error('Failed to resolve profile');
        }
        return;
      }

      const data = await response.json();
      console.log('✅ Profile found:', data);
      
      setResolvedAddress(data.wallet.wallet_address);
      setResolvedHandle(handle);
      setResolvedNetwork(data.wallet.network);
      setLog(`${new Date().toLocaleTimeString()} — Resolved ubp:twitter/@${handle} → ${data.wallet.wallet_address} (${data.wallet.network})\n\n${log}`);
    } catch (error) {
      console.error('❌ Error resolving profile:', error);
      setLog(`${new Date().toLocaleTimeString()} — Error resolving profile\n\n${log}`);
    }
  };

  const handleSend = async () => {
    if (!resolvedAddress || !resolvedNetwork) {
      alert('Resolve a UBP handle first.');
      return;
    }
    const amount = Number(sendAmount);
    if (!amount || amount <= 0) {
      alert('Enter a valid amount.');
      return;
    }

    
    const MIN_USD_AMOUNT = 10;
    let amountInUsd = 0;
    
    if (currencyMode === 'USD') {
      amountInUsd = amount;
    } else {
      
      const getCurrentPrice = () => {
        if (resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin') return cryptoPrices.btc;
        if (resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia' || resolvedNetwork === 'ethereum' || resolvedNetwork === 'eth') return cryptoPrices.eth;
        if (resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet' || resolvedNetwork === 'bnb') return cryptoPrices.bnb;
        if (resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base') return cryptoPrices.base;
        return cryptoPrices.sol;
      };
      amountInUsd = amount * getCurrentPrice();
    }
    
    if (amountInUsd < MIN_USD_AMOUNT) {
      alert(`Minimum transaction amount is $${MIN_USD_AMOUNT} USD. Your amount: $${amountInUsd.toFixed(2)} USD`);
      return;
    }

    const walletAddress = getCurrentWalletAddress();
    if (!isWalletConnected || !walletAddress) {
      alert('Connect wallet first.');
      return;
    }

    
    const isSolanaNetwork = resolvedNetwork === 'solana' || resolvedNetwork === 'mainnet' || resolvedNetwork === 'devnet';
    const isBnbNetwork = resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet';
    const isEthNetwork = resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia';
    const isBtcNetwork = resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin';
    const isBaseNetwork = resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base';
    
    if (isSolanaNetwork && selectedNetwork !== 'solana') {
      alert(`This recipient's wallet is on Solana. Switch to Solana network to send.`);
      return;
    }
    if (isBnbNetwork && selectedNetwork !== 'bnb') {
      alert(`This recipient's wallet is on BNB Chain. Switch to BNB Chain network to send.`);
      return;
    }
    if (isEthNetwork && selectedNetwork !== 'eth') {
      alert(`This recipient's wallet is on Ethereum. Switch to Ethereum network to send.`);
      return;
    }
    if (isBtcNetwork && selectedNetwork !== 'btc') {
      alert(`This recipient's wallet is on Bitcoin. Switch to Bitcoin network to send.`);
      return;
    }
    if (isBaseNetwork && selectedNetwork !== 'base') {
      alert(`This recipient's wallet is on Base. Switch to Base network to send.`);
      return;
    }

    try {
      setSending(true);
      
      
      let amountInCrypto = amount;
      if (currencyMode === 'USD') {
        if (selectedNetwork === 'solana') {
          amountInCrypto = amount / cryptoPrices.sol;
        } else if (selectedNetwork === 'bnb') {
          amountInCrypto = amount / cryptoPrices.bnb;
        } else if (selectedNetwork === 'eth') {
          amountInCrypto = amount / cryptoPrices.eth;
        } else if (selectedNetwork === 'btc') {
          amountInCrypto = amount / cryptoPrices.btc;
        } else if (selectedNetwork === 'base') {
          amountInCrypto = amount / cryptoPrices.base;
        }
      }
      
      if (selectedNetwork === 'solana') {
        await sendSolana(amountInCrypto, resolvedAddress);
      } else if (selectedNetwork === 'bnb') {
        await sendBnb(amountInCrypto, resolvedAddress);
      } else if (selectedNetwork === 'eth') {
        await sendEth(amountInCrypto, resolvedAddress);
      } else if (selectedNetwork === 'btc') {
        await sendBtc(amountInCrypto, resolvedAddress);
      } else if (selectedNetwork === 'base') {
        await sendBase(amountInCrypto, resolvedAddress);
      }
      
      setSendAmount("");
    } catch (err: any) {
      console.error(err);
      alert('Transaction failed: ' + (err.message || String(err)));
      setLog(`${new Date().toLocaleTimeString()} — Error: ${err.message || String(err)}\n\n${log}`);
    } finally {
      setSending(false);
    }
  };

  const sendSolana = async (amountSol: number, toAddress: string) => {
    if (!connected || !publicKey) {
      throw new Error('Solana wallet not connected');
    }

    
    const platformFee = amountSol * 0.0025;
    const platformFeeWallet = new PublicKey('ALg4ccxNYm39S6E833J4QkFrydk3mnGPcQzNsMZHxaf1'); 
    
    setLog(`${new Date().toLocaleTimeString()} — Preparing Solana transfer: ${amountSol} SOL → ${toAddress}\n${new Date().toLocaleTimeString()} — Platform fee (0.25%): ${platformFee.toFixed(6)} SOL\n\n${log}`);

    const fromPubkey = publicKey;
    const toPubkey = new PublicKey(toAddress);
    const recipientLamports = Math.round(amountSol * LAMPORTS_PER_SOL);
    const feeLamports = Math.round(platformFee * LAMPORTS_PER_SOL);

    
    const transaction = new Transaction()
      .add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports: recipientLamports,
        })
      )
      .add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey: platformFeeWallet,
          lamports: feeLamports,
        })
      );

    const signature = await sendTransaction(transaction, connection);
    setLog(`${new Date().toLocaleTimeString()} — Submitted tx: ${signature}\n\n${log}`);

    await connection.confirmTransaction(signature, 'confirmed');
    setLog(`${new Date().toLocaleTimeString()} — ✅ Transaction confirmed!\nRecipient: ${amountSol.toFixed(6)} SOL\nPlatform Fee: ${platformFee.toFixed(6)} SOL\nTX: ${signature}\n\n${log}`);
    alert(`Transaction complete!\n\nRecipient: ${amountSol.toFixed(6)} SOL\nPlatform Fee: ${platformFee.toFixed(6)} SOL\n\nTX: ${signature}`);
  };

  const sendBnb = async (amountBnb: number, toAddress: string) => {
    if (!bnbWallet.connected || !bnbWallet.account) {
      throw new Error('BNB wallet not connected');
    }

    
    if (!toAddress || !/^0x[a-fA-F0-9]{40}$/.test(toAddress)) {
      throw new Error('Invalid BNB address format. Must be a valid 0x address.');
    }

    
    const BNB_MAINNET_CHAIN_ID = 56;
    const BNB_TESTNET_CHAIN_ID = 97;
    if (bnbWallet.chainId !== BNB_MAINNET_CHAIN_ID && bnbWallet.chainId !== BNB_TESTNET_CHAIN_ID) {
      setLog(`${new Date().toLocaleTimeString()} — Wrong network detected (Chain ID: ${bnbWallet.chainId}). Attempting to switch to BNB Chain...\n\n${log}`);
      try {
        await bnbWallet.switchToBnbChain();
        setLog(`${new Date().toLocaleTimeString()} — Successfully switched to BNB Chain. Please try sending again.\n\n${log}`);
      } catch (switchError: any) {
        setLog(`${new Date().toLocaleTimeString()} — Failed to auto-switch network: ${switchError.message}\n\n${log}`);
        throw new Error('Please manually switch to BNB Chain in MetaMask, then try again.');
      }
      throw new Error('Network switched to BNB Chain. Please click Send again.');
    }

    
    const platformFee = amountBnb * 0.0025;
    const platformWallet = '0x2113ebC2cB2eb8bf1fE680317084b8848CB2678D';

    setLog(`${new Date().toLocaleTimeString()} — Preparing BNB transfer:\n  Recipient: ${amountBnb.toFixed(6)} BNB → ${toAddress}\n  Platform Fee: ${platformFee.toFixed(6)} BNB\n\n${log}`);

    const provider = getMetaMaskProvider();
    if (!provider) {
      throw new Error('MetaMask not found');
    }

    
    const amountWei = BigInt(Math.floor(amountBnb * 1e18)).toString(16);
    
    
    let gasEstimate = '0x5208'; 
    
    try {
      const estimatedGas = await provider.request({
        method: 'eth_estimateGas',
        params: [{
          from: bnbWallet.account,
          to: toAddress,
          value: '0x' + amountWei,
        }],
      });
      gasEstimate = estimatedGas;
      console.log('Estimated gas:', parseInt(estimatedGas, 16));
    } catch (gasError: any) {
      console.warn('Gas estimation failed, using default:', gasError.message);
      
      if (gasError.message?.toLowerCase().includes('insufficient funds') || 
          gasError.code === -32000) {
        throw new Error('Insufficient BNB balance for this transaction.');
      }
    }

    const txParams = {
      from: bnbWallet.account,
      to: toAddress,
      value: '0x' + amountWei,
      gas: gasEstimate,
    };

    setLog(`${new Date().toLocaleTimeString()} — Requesting wallet approval for recipient transfer...\n\n${log}`);

    let txHash: string;
    try {
      txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      });
    } catch (sendError: any) {
      
      if (sendError.code === 4001) {
        throw new Error('Transaction rejected by user.');
      } else if (sendError.code === -32000) {
        throw new Error('Insufficient BNB balance for this transaction.');
      } else if (sendError.code === -32603) {
        
        const errorMsg = sendError.data?.message || sendError.message || 'Internal JSON-RPC error';
        if (errorMsg.toLowerCase().includes('insufficient funds')) {
          throw new Error('Insufficient BNB balance. Make sure you have enough BNB for the amount + gas fees.');
        }
        throw new Error(`Transaction failed: ${errorMsg}`);
      }
      throw sendError;
    }

    setLog(`${new Date().toLocaleTimeString()} — Recipient transaction submitted: ${txHash}\n\n${log}`);

    
    setLog(`${new Date().toLocaleTimeString()} — Waiting for confirmation...\n\n${log}`);
    
    const maxAttempts = 30; 
    let attempts = 0;
    let confirmed = false;

    while (attempts < maxAttempts && !confirmed) {
      await new Promise(resolve => setTimeout(resolve, 2000)); 
      
      try {
        const receipt = await provider.request({
          method: 'eth_getTransactionReceipt',
          params: [txHash],
        });

        if (receipt) {
          confirmed = true;
          if (receipt.status === '0x1') {
            setLog(`${new Date().toLocaleTimeString()} — ✅ Recipient transaction confirmed! Block: ${parseInt(receipt.blockNumber, 16)}\n\n${log}`);
          } else {
            setLog(`${new Date().toLocaleTimeString()} — ❌ Recipient transaction failed on-chain\n\n${log}`);
            throw new Error('Transaction failed on-chain. Check BscScan for details.');
          }
        }
      } catch (pollError: any) {
        if (confirmed) break;
        console.warn('Poll attempt failed:', pollError.message);
      }
      
      attempts++;
    }

    if (!confirmed) {
      setLog(`${new Date().toLocaleTimeString()} — Transaction pending. Check BscScan for status: ${txHash}\n\n${log}`);
      throw new Error(`Recipient transaction timeout. Check BscScan: https://bscscan.com/tx/${txHash}`);
    }

    
    setLog(`${new Date().toLocaleTimeString()} — Sending platform fee...\n\n${log}`);
    
    const feeWei = BigInt(Math.floor(platformFee * 1e18)).toString(16);
    const feeTxParams = {
      from: bnbWallet.account,
      to: platformWallet,
      value: '0x' + feeWei,
      gas: gasEstimate,
    };

    let feeTxHash: string;
    try {
      feeTxHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [feeTxParams],
      });
    } catch (feeError: any) {
      setLog(`${new Date().toLocaleTimeString()} — ⚠️ Platform fee transaction failed but recipient was paid: ${feeError.message}\n\n${log}`);
      
      alert(`Recipient payment successful!\n\nRecipient TX: ${txHash}\n\nPlatform fee failed - please contact support.\n\nView on BscScan: https://bscscan.com/tx/${txHash}`);
      return txHash;
    }

    setLog(`${new Date().toLocaleTimeString()} — Platform fee submitted: ${feeTxHash}\n\n${log}`);

    
    attempts = 0;
    confirmed = false;
    while (attempts < maxAttempts && !confirmed) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      try {
        const receipt = await provider.request({
          method: 'eth_getTransactionReceipt',
          params: [feeTxHash],
        });

        if (receipt && receipt.status === '0x1') {
          confirmed = true;
          setLog(`${new Date().toLocaleTimeString()} — ✅ Platform fee confirmed!\n\n${log}`);
        }
      } catch (pollError: any) {
        if (confirmed) break;
      }
      
      attempts++;
    }

    setLog(`${new Date().toLocaleTimeString()} — ✅ Complete!\n  Recipient: ${txHash}\n  Platform Fee: ${feeTxHash}\n\n${log}`);
    alert(`Transaction successful!\n\nRecipient: ${amountBnb.toFixed(6)} BNB\nPlatform Fee: ${platformFee.toFixed(6)} BNB\n\nRecipient TX: ${txHash}\nFee TX: ${feeTxHash}\n\nView on BscScan: https://bscscan.com/tx/${txHash}`);

    return txHash;
  };

  const sendEth = async (amountEth: number, toAddress: string) => {
    if (!ethWallet.connected || !ethWallet.account) {
      throw new Error('Ethereum wallet not connected');
    }

    
    if (!toAddress || !/^0x[a-fA-F0-9]{40}$/.test(toAddress)) {
      throw new Error('Invalid Ethereum address format. Must be a valid 0x address.');
    }

    
    const ETH_MAINNET_CHAIN_ID = 1;
    const ETH_SEPOLIA_CHAIN_ID = 11155111;
    if (ethWallet.chainId !== ETH_MAINNET_CHAIN_ID && ethWallet.chainId !== ETH_SEPOLIA_CHAIN_ID) {
      setLog(`${new Date().toLocaleTimeString()} — Wrong network detected (Chain ID: ${ethWallet.chainId}). Attempting to switch to Ethereum...\n\n${log}`);
      try {
        await ethWallet.switchToEthChain();
        setLog(`${new Date().toLocaleTimeString()} — Successfully switched to Ethereum. Please try sending again.\n\n${log}`);
      } catch (switchError: any) {
        setLog(`${new Date().toLocaleTimeString()} — Failed to auto-switch network: ${switchError.message}\n\n${log}`);
        throw new Error('Please manually switch to Ethereum Mainnet in MetaMask, then try again.');
      }
      throw new Error('Network switched to Ethereum. Please click Send again.');
    }

    
    const platformFee = amountEth * 0.0025;
    const platformWallet = '0x2113ebC2cB2eb8bf1fE680317084b8848CB2678D';

    setLog(`${new Date().toLocaleTimeString()} — Preparing ETH transfer:\n  Recipient: ${amountEth.toFixed(6)} ETH → ${toAddress}\n  Platform Fee: ${platformFee.toFixed(6)} ETH\n\n${log}`);

    const provider = getMetaMaskProvider();
    if (!provider) {
      throw new Error('MetaMask not found');
    }

    
    const amountWei = BigInt(Math.floor(amountEth * 1e18)).toString(16);
    
    
    let gasEstimate = '0x5208'; 
    
    try {
      const estimatedGas = await provider.request({
        method: 'eth_estimateGas',
        params: [{
          from: ethWallet.account,
          to: toAddress,
          value: '0x' + amountWei,
        }],
      });
      gasEstimate = estimatedGas;
      console.log('Estimated gas:', parseInt(estimatedGas, 16));
    } catch (gasError: any) {
      console.warn('Gas estimation failed, using default:', gasError.message);
      if (gasError.message?.toLowerCase().includes('insufficient funds') || 
          gasError.code === -32000) {
        throw new Error('Insufficient ETH balance for this transaction.');
      }
    }

    const txParams = {
      from: ethWallet.account,
      to: toAddress,
      value: '0x' + amountWei,
      gas: gasEstimate,
    };

    setLog(`${new Date().toLocaleTimeString()} — Requesting wallet approval for recipient transfer...\n\n${log}`);

    let txHash: string;
    try {
      txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      });
    } catch (sendError: any) {
      if (sendError.code === 4001) {
        throw new Error('Transaction rejected by user.');
      } else if (sendError.code === -32000) {
        throw new Error('Insufficient ETH balance for this transaction.');
      } else if (sendError.code === -32603) {
        const errorMsg = sendError.data?.message || sendError.message || 'Internal JSON-RPC error';
        if (errorMsg.toLowerCase().includes('insufficient funds')) {
          throw new Error('Insufficient ETH balance. Make sure you have enough ETH for the amount + gas fees.');
        }
        throw new Error(`Transaction failed: ${errorMsg}`);
      }
      throw sendError;
    }

    setLog(`${new Date().toLocaleTimeString()} — Recipient transaction submitted: ${txHash}\n\n${log}`);

    
    setLog(`${new Date().toLocaleTimeString()} — Waiting for confirmation...\n\n${log}`);
    
    const maxAttempts = 30;
    let attempts = 0;
    let confirmed = false;

    while (attempts < maxAttempts && !confirmed) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      try {
        const receipt = await provider.request({
          method: 'eth_getTransactionReceipt',
          params: [txHash],
        });

        if (receipt) {
          confirmed = true;
          if (receipt.status === '0x1') {
            setLog(`${new Date().toLocaleTimeString()} — ✅ Recipient transaction confirmed! Block: ${parseInt(receipt.blockNumber, 16)}\n\n${log}`);
          } else {
            setLog(`${new Date().toLocaleTimeString()} — ❌ Recipient transaction failed on-chain\n\n${log}`);
            throw new Error('Transaction failed on-chain. Check Etherscan for details.');
          }
        }
      } catch (pollError: any) {
        if (confirmed) break;
        console.warn('Poll attempt failed:', pollError.message);
      }
      
      attempts++;
    }

    if (!confirmed) {
      setLog(`${new Date().toLocaleTimeString()} — Transaction pending. Check Etherscan for status: ${txHash}\n\n${log}`);
      throw new Error(`Recipient transaction timeout. Check Etherscan: https://etherscan.io/tx/${txHash}`);
    }

    
    setLog(`${new Date().toLocaleTimeString()} — Sending platform fee...\n\n${log}`);
    
    const feeWei = BigInt(Math.floor(platformFee * 1e18)).toString(16);
    const feeTxParams = {
      from: ethWallet.account,
      to: platformWallet,
      value: '0x' + feeWei,
      gas: gasEstimate,
    };

    let feeTxHash: string;
    try {
      feeTxHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [feeTxParams],
      });
    } catch (feeError: any) {
      setLog(`${new Date().toLocaleTimeString()} — ⚠️ Platform fee transaction failed but recipient was paid: ${feeError.message}\n\n${log}`);
      
      alert(`Recipient payment successful!\n\nRecipient TX: ${txHash}\n\nPlatform fee failed - please contact support.\n\nView on Etherscan: https://etherscan.io/tx/${txHash}`);
      return txHash;
    }

    setLog(`${new Date().toLocaleTimeString()} — Platform fee submitted: ${feeTxHash}\n\n${log}`);

    
    attempts = 0;
    confirmed = false;
    while (attempts < maxAttempts && !confirmed) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      try {
        const receipt = await provider.request({
          method: 'eth_getTransactionReceipt',
          params: [feeTxHash],
        });

        if (receipt && receipt.status === '0x1') {
          confirmed = true;
          setLog(`${new Date().toLocaleTimeString()} — ✅ Platform fee confirmed!\n\n${log}`);
        }
      } catch (pollError: any) {
        if (confirmed) break;
      }
      
      attempts++;
    }

    setLog(`${new Date().toLocaleTimeString()} — ✅ Complete!\n  Recipient: ${txHash}\n  Platform Fee: ${feeTxHash}\n\n${log}`);
    alert(`Transaction successful!\n\nRecipient: ${amountEth.toFixed(6)} ETH\nPlatform Fee: ${platformFee.toFixed(6)} ETH\n\nRecipient TX: ${txHash}\nFee TX: ${feeTxHash}\n\nView on Etherscan: https://etherscan.io/tx/${txHash}`);

    return txHash;
  };

  const sendBase = async (amountEth: number, toAddress: string) => {
    if (!ethWallet.connected || !ethWallet.account) {
      throw new Error('MetaMask wallet not connected');
    }

    
    if (!toAddress || !/^0x[a-fA-F0-9]{40}$/.test(toAddress)) {
      throw new Error('Invalid Base address format. Must be a valid 0x address.');
    }

    
    const BASE_MAINNET_CHAIN_ID = 8453;
    const BASE_SEPOLIA_CHAIN_ID = 84532;
    if (ethWallet.chainId !== BASE_MAINNET_CHAIN_ID && ethWallet.chainId !== BASE_SEPOLIA_CHAIN_ID) {
      setLog(`${new Date().toLocaleTimeString()} — Wrong network detected (Chain ID: ${ethWallet.chainId}). Attempting to switch to Base...\n\n${log}`);
      try {
        const provider = getMetaMaskProvider();
        if (!provider) throw new Error('MetaMask not found');
        
        
        try {
          await provider.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x' + BASE_MAINNET_CHAIN_ID.toString(16) }],
          });
        } catch (switchError: any) {
          
          if (switchError.code === 4902) {
            await provider.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: '0x' + BASE_MAINNET_CHAIN_ID.toString(16),
                chainName: 'Base Mainnet',
                nativeCurrency: {
                  name: 'Ethereum',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['https://mainnet.base.org'],
                blockExplorerUrls: ['https://basescan.org'],
              }],
            });
          } else {
            throw switchError;
          }
        }
        setLog(`${new Date().toLocaleTimeString()} — Successfully switched to Base. Please try sending again.\n\n${log}`);
      } catch (switchError: any) {
        setLog(`${new Date().toLocaleTimeString()} — Failed to auto-switch network: ${switchError.message}\n\n${log}`);
        throw new Error('Please manually switch to Base Mainnet in MetaMask, then try again.');
      }
      throw new Error('Network switched to Base. Please click Send again.');
    }

    
    const platformFee = amountEth * 0.0025;
    const platformWallet = '0x2113ebC2cB2eb8bf1fE680317084b8848CB2678D';

    setLog(`${new Date().toLocaleTimeString()} — Preparing Base transfer:\n  Recipient: ${amountEth.toFixed(6)} ETH → ${toAddress}\n  Platform Fee: ${platformFee.toFixed(6)} ETH\n\n${log}`);

    const provider = getMetaMaskProvider();
    if (!provider) {
      throw new Error('MetaMask not found');
    }

    
    const amountWei = BigInt(Math.floor(amountEth * 1e18)).toString(16);
    
    
    let gasEstimate = '0x5208'; 
    
    try {
      const estimatedGas = await provider.request({
        method: 'eth_estimateGas',
        params: [{
          from: ethWallet.account,
          to: toAddress,
          value: '0x' + amountWei,
        }],
      });
      gasEstimate = estimatedGas;
      console.log('Estimated gas:', parseInt(estimatedGas, 16));
    } catch (gasError: any) {
      console.warn('Gas estimation failed, using default:', gasError.message);
      if (gasError.message?.toLowerCase().includes('insufficient funds') || 
          gasError.code === -32000) {
        throw new Error('Insufficient ETH balance for this transaction.');
      }
    }

    const txParams = {
      from: ethWallet.account,
      to: toAddress,
      value: '0x' + amountWei,
      gas: gasEstimate,
    };

    setLog(`${new Date().toLocaleTimeString()} — Requesting wallet approval for recipient transfer...\n\n${log}`);

    let txHash: string;
    try {
      txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      });
    } catch (sendError: any) {
      if (sendError.code === 4001) {
        throw new Error('Transaction rejected by user.');
      } else if (sendError.code === -32000) {
        throw new Error('Insufficient ETH balance for this transaction.');
      } else if (sendError.code === -32603) {
        const errorMsg = sendError.data?.message || sendError.message || 'Internal JSON-RPC error';
        if (errorMsg.toLowerCase().includes('insufficient funds')) {
          throw new Error('Insufficient ETH balance. Make sure you have enough ETH for the amount + gas fees.');
        }
        throw new Error(`Transaction failed: ${errorMsg}`);
      }
      throw sendError;
    }

    setLog(`${new Date().toLocaleTimeString()} — Recipient transaction submitted: ${txHash}\n\n${log}`);

    
    setLog(`${new Date().toLocaleTimeString()} — Waiting for confirmation...\n\n${log}`);
    
    const maxAttempts = 30;
    let attempts = 0;
    let confirmed = false;

    while (attempts < maxAttempts && !confirmed) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      try {
        const receipt = await provider.request({
          method: 'eth_getTransactionReceipt',
          params: [txHash],
        });

        if (receipt) {
          confirmed = true;
          if (receipt.status === '0x1') {
            setLog(`${new Date().toLocaleTimeString()} — ✅ Recipient transaction confirmed! Block: ${parseInt(receipt.blockNumber, 16)}\n\n${log}`);
          } else {
            setLog(`${new Date().toLocaleTimeString()} — ❌ Recipient transaction failed on-chain\n\n${log}`);
            throw new Error('Transaction failed on-chain. Check BaseScan for details.');
          }
        }
      } catch (pollError: any) {
        if (confirmed) break;
        console.warn('Poll attempt failed:', pollError.message);
      }
      
      attempts++;
    }

    if (!confirmed) {
      setLog(`${new Date().toLocaleTimeString()} — Transaction pending. Check BaseScan for status: ${txHash}\n\n${log}`);
      throw new Error(`Recipient transaction timeout. Check BaseScan: https://basescan.org/tx/${txHash}`);
    }

    
    setLog(`${new Date().toLocaleTimeString()} — Sending platform fee...\n\n${log}`);
    
    const feeWei = BigInt(Math.floor(platformFee * 1e18)).toString(16);
    const feeTxParams = {
      from: ethWallet.account,
      to: platformWallet,
      value: '0x' + feeWei,
      gas: gasEstimate,
    };

    let feeTxHash: string;
    try {
      feeTxHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [feeTxParams],
      });
    } catch (feeError: any) {
      setLog(`${new Date().toLocaleTimeString()} — ⚠️ Platform fee transaction failed but recipient was paid: ${feeError.message}\n\n${log}`);
      
      alert(`Recipient payment successful!\n\nRecipient TX: ${txHash}\n\nPlatform fee failed - please contact support.\n\nView on BaseScan: https://basescan.org/tx/${txHash}`);
      return txHash;
    }

    setLog(`${new Date().toLocaleTimeString()} — Platform fee submitted: ${feeTxHash}\n\n${log}`);

    
    attempts = 0;
    confirmed = false;
    while (attempts < maxAttempts && !confirmed) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      try {
        const receipt = await provider.request({
          method: 'eth_getTransactionReceipt',
          params: [feeTxHash],
        });

        if (receipt && receipt.status === '0x1') {
          confirmed = true;
          setLog(`${new Date().toLocaleTimeString()} — ✅ Platform fee confirmed!\n\n${log}`);
        }
      } catch (pollError: any) {
        if (confirmed) break;
      }
      
      attempts++;
    }

    setLog(`${new Date().toLocaleTimeString()} — ✅ Complete!\n  Recipient: ${txHash}\n  Platform Fee: ${feeTxHash}\n\n${log}`);
    alert(`Transaction successful!\n\nRecipient: ${amountEth.toFixed(6)} ETH\nPlatform Fee: ${platformFee.toFixed(6)} ETH\n\nRecipient TX: ${txHash}\nFee TX: ${feeTxHash}\n\nView on BaseScan: https://basescan.org/tx/${txHash}`);

    return txHash;
  };

  const sendBtc = async (amountBtc: number, toAddress: string) => {
    if (!btcWallet.connected || !btcWallet.account) {
      throw new Error('Bitcoin wallet not connected');
    }

    
    
    const isBtcAddress = /^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,62}$/.test(toAddress);
    if (!toAddress || !isBtcAddress) {
      throw new Error('Invalid Bitcoin address format. Must be a valid Bitcoin address (1.., 3.., or bc1..).');
    }

    setLog(`${new Date().toLocaleTimeString()} — Preparing Bitcoin transfer: ${amountBtc} BTC → ${toAddress}\n\n${log}`);

    
    const platformFeePercentage = 0.0025; 
    const XVERSE_MIN_SATS = 1500;
    const minFeeBtc = XVERSE_MIN_SATS / 100000000; 
    
    let platformFeeBtc = amountBtc * platformFeePercentage;
    
    if (platformFeeBtc < minFeeBtc) {
      platformFeeBtc = minFeeBtc;
    }
    
    const totalAmountBtc = amountBtc + platformFeeBtc;
    
    
    const recipientSatoshis = Math.floor(amountBtc * 100000000);
    const platformFeeSatoshis = Math.floor(platformFeeBtc * 100000000);
    const totalSatoshis = recipientSatoshis + platformFeeSatoshis;
    
    
    if (recipientSatoshis < XVERSE_MIN_SATS) {
      throw new Error(`Recipient amount too low. Minimum is ${(XVERSE_MIN_SATS / 100000000).toFixed(8)} BTC ($${((XVERSE_MIN_SATS / 100000000) * cryptoPrices.btc).toFixed(2)} USD)`);
    }
    
    
    const platformFeeWallet = 'bc1q7x44mr857acyskl9da6ynj3ycac9tqj4sx5rhz';
    
    setLog(`${new Date().toLocaleTimeString()} — Platform fee (0.25%): ${platformFeeBtc.toFixed(8)} BTC\n${new Date().toLocaleTimeString()} — Total amount: ${totalAmountBtc.toFixed(8)} BTC\n\n${log}`);
    
    console.log('Bitcoin transaction details:', {
      provider: btcWallet.provider,
      toAddress,
      amountBtc,
      platformFeeBtc,
      totalAmountBtc,
      recipientSatoshis,
      platformFeeSatoshis,
      totalSatoshis,
      fromAddress: btcWallet.account
    });

    try {
      let txId: string;

      if (btcWallet.provider === 'xverse') {
        console.log('Using Xverse wallet for Bitcoin transaction');
        const xverse = (window as any).XverseProviders?.BitcoinProvider;
        
        if (!xverse) {
          throw new Error('Xverse wallet not available. Please ensure Xverse extension is installed and enabled.');
        }
        
        setLog(`${new Date().toLocaleTimeString()} — Building Bitcoin transaction...\n\n${log}`);
        
        
        console.log('Xverse available methods:', Object.keys(xverse));
        console.log('Xverse request method exists:', typeof xverse.request === 'function');
        
        
        const paymentRequest = {
          recipients: [
            {
              address: toAddress,
              amount: recipientSatoshis, 
            },
            {
              address: platformFeeWallet,
              amount: platformFeeSatoshis, 
            }
          ],
        };
        
        console.log('Xverse payment request:', paymentRequest);
        
        setLog(`${new Date().toLocaleTimeString()} — Requesting wallet approval (check Xverse popup)...\n\n${log}`);
        
        try {
          
          console.log('Calling xverse.request("sendTransfer", ...)');
          const response = await xverse.request('sendTransfer', paymentRequest);
          
          console.log('Xverse transaction response:', response);
          txId = response.txid || response.result?.txid;
          
          if (!txId) {
            console.error('No txid in response:', response);
            throw new Error('Transaction response missing transaction ID. Response: ' + JSON.stringify(response));
          }
        } catch (xverseError: any) {
          console.error('Xverse transaction error:', xverseError);
          console.error('Error details:', {
            message: xverseError.message,
            code: xverseError.code,
            stack: xverseError.stack
          });
          
          
          if (xverseError.message?.toLowerCase().includes('cancel') || 
              xverseError.message?.toLowerCase().includes('reject') ||
              xverseError.code === 4001) {
            throw new Error('Transaction cancelled by user');
          }
          
          
          if (xverseError.message?.toLowerCase().includes('popup') || 
              xverseError.message?.toLowerCase().includes('window')) {
            throw new Error('Xverse popup was blocked. Please:\n1. Allow popups for this site\n2. Click the Xverse extension icon\n3. Try again');
          }
          
          throw new Error('Xverse transaction failed: ' + xverseError.message);
        }
      } else if (btcWallet.provider === 'phantom') {
        console.log('Using Phantom wallet for Bitcoin transaction');
        const phantom = (window as any).phantom.bitcoin;
        
        if (!phantom) {
          throw new Error('Phantom Bitcoin wallet not available');
        }
        
        setLog(`${new Date().toLocaleTimeString()} — Requesting wallet approval...\n\n${log}`);
        
        
        
        
        
        alert(
          '⚠️ Phantom Bitcoin Transaction Limitation\n\n' +
          'Phantom\'s Bitcoin wallet currently only supports signing pre-built transactions (PSBT).\n\n' +
          'For sending Bitcoin directly, please use Xverse wallet instead.\n\n' +
          'To switch wallets:\n' +
          '1. Disconnect current wallet\n' +
          '2. Click "Xverse" button\n' +
          '3. Try your transaction again'
        );
        
        throw new Error(
          'Phantom Bitcoin wallet does not support direct sending. ' +
          'Please use Xverse wallet for Bitcoin transactions. ' +
          'Available Phantom methods: ' + Object.keys(phantom).filter(k => !k.startsWith('_')).join(', ')
        );
      } else {
        throw new Error('Unsupported Bitcoin wallet provider');
      }

      setLog(`${new Date().toLocaleTimeString()} — Transaction submitted: ${txId}\n\n${log}`);
      
      
      alert(
        `✅ Bitcoin transaction submitted!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `📤 TRANSACTION BREAKDOWN\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `Recipient Amount: ${amountBtc.toFixed(8)} BTC\n` +
        `Platform Fee (0.25%): ${platformFeeBtc.toFixed(8)} BTC\n` +
        `─────────────────────────────\n` +
        `Total Sent: ${totalAmountBtc.toFixed(8)} BTC\n\n` +
        `Plus network fees (handled by wallet)\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Transaction ID:\n${txId}\n\n` +
        `⏱️ Confirmations: 10-60 minutes\n\n` +
        `🔗 View on Blockchain:\n` +
        `blockchain.com/btc/tx/${txId.substring(0, 20)}...`
      );
      
      setLog(`${new Date().toLocaleTimeString()} — ✅ Transaction broadcasted!\n\nBreakdown:\n- Recipient: ${amountBtc.toFixed(8)} BTC\n- Platform Fee: ${platformFeeBtc.toFixed(8)} BTC\n- Total: ${totalAmountBtc.toFixed(8)} BTC\n\nTX: ${txId}\n\n${log}`);

      return txId;
    } catch (error: any) {
      console.error('Bitcoin transaction error:', error);
      
      
      if (error.message?.includes('User rejected') || error.code === 'USER_REJECTION') {
        throw new Error('Transaction rejected by user.');
      }
      
      
      if (error.message?.toLowerCase().includes('insufficient') || 
          error.message?.toLowerCase().includes('balance')) {
        throw new Error('Insufficient Bitcoin balance for this transaction (including network fees).');
      }
      
      throw error;
    }
  };

  const handleDeleteProfile = async (handle: string) => {
    if (!confirm('Delete profile @' + handle + ' ?')) return;
    
    try {
      const response = await fetch('/api/profiles/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ twitter_handle: handle })
      });

      if (!response.ok) {
        throw new Error('Failed to delete profile');
      }

      setLog(`${new Date().toLocaleTimeString()} — Profile deleted: @${handle}\n\n${log}`);
      
      
      await loadUserProfiles();
    } catch (error) {
      console.error('Error deleting profile:', error);
      alert('Failed to delete profile. Please try again.');
    }
  };

  const handleCopyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    alert('Address copied to clipboard');
  };

  const handleTwitterAuth = async () => {
    try {
      setAuthenticating(true);
      const response = await fetch('/api/auth/twitter');
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to initiate Twitter OAuth');
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      if (data.url && data.state) {
        
        localStorage.setItem('twitter_oauth_state', data.state);
        
        console.log('Redirecting to Twitter OAuth. Redirect URI:', data.redirectUri);
        
        window.location.href = data.url;
      } else {
        throw new Error('Invalid response from Twitter OAuth endpoint');
      }
    } catch (error: any) {
      console.error('Twitter auth error:', error);
      setLog((prevLog) => `${new Date().toLocaleTimeString()} — Twitter auth error: ${error.message}\n\n${prevLog}`);
      alert(`Twitter authentication failed: ${error.message}\n\nPlease check:\n1. Environment variables are set (TWITTER_CLIENT_ID, TWITTER_CLIENT_SECRET)\n2. Callback URL is registered in Twitter Developer Portal\n3. App has OAuth 2.0 enabled with correct permissions`);
      setAuthenticating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8"
    >
      {}
      <div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg backdrop-blur-sm">
        <h3 className="text-lg sm:text-xl font-semibold text-neutral-100 mb-4 sm:mb-6">Create / Link UBP Profile</h3>

        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2 uppercase tracking-wide">
              Select Network
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              <button
                onClick={() => setSelectedNetwork('solana')}
                className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  selectedNetwork === 'solana'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600'
                }`}
              >
                Solana
              </button>
              <button
                onClick={() => setSelectedNetwork('bnb')}
                className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  selectedNetwork === 'bnb'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600'
                }`}
              >
                BNB Chain
              </button>
              <button
                onClick={() => setSelectedNetwork('eth')}
                className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  selectedNetwork === 'eth'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600'
                }`}
              >
                Ethereum
              </button>
              <button
                onClick={() => setSelectedNetwork('btc')}
                className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  selectedNetwork === 'btc'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600'
                }`}
              >
                Bitcoin
              </button>
              <button
                onClick={() => setSelectedNetwork('base')}
                className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  selectedNetwork === 'base'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'bg-neutral-700 text-neutral-200 hover:bg-neutral-600'
                }`}
              >
                Base
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="twitterHandle" className="block text-sm font-semibold text-neutral-300 mb-2 uppercase tracking-wide">
              Twitter Handle
            </label>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <input
                id="twitterHandle"
                type="text"
                placeholder="@yourhandle"
                value={twitterHandle}
                onChange={(e) => setTwitterHandle(e.target.value)}
                readOnly={isTwitterAuthenticated}
                className="flex-1 px-4 py-3 bg-neutral-900/50 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent read-only:opacity-75 read-only:cursor-not-allowed text-sm sm:text-base"
              />
              <button
                onClick={handleTwitterAuth}
                disabled={authenticating || isTwitterAuthenticated}
                className="px-4 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-sm sm:text-base"
              >
                {isTwitterAuthenticated ? '✓ Authenticated' : authenticating ? 'Authenticating...' : 'Auth with Twitter'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-300 mb-2">Wallet Connection</label>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              {selectedNetwork === 'solana' ? (
                <button
                  onClick={() => setVisible(true)}
                  disabled={connected}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {connected ? '✓ Phantom Connected' : 'Connect Phantom'}
                </button>
              ) : selectedNetwork === 'bnb' ? (
                <button
                  onClick={bnbWallet.connect}
                  disabled={bnbWallet.connected || bnbWallet.connecting}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {bnbWallet.connected ? '✓ MetaMask Connected (BNB)' : bnbWallet.connecting ? 'Connecting...' : 'Connect MetaMask'}
                </button>
              ) : selectedNetwork === 'eth' ? (
                <button
                  onClick={ethWallet.connect}
                  disabled={ethWallet.connected || ethWallet.connecting}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {ethWallet.connected ? '✓ MetaMask Connected (ETH)' : ethWallet.connecting ? 'Connecting...' : 'Connect MetaMask'}
                </button>
              ) : selectedNetwork === 'base' ? (
                <button
                  onClick={ethWallet.connect}
                  disabled={ethWallet.connected || ethWallet.connecting}
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {ethWallet.connected ? '✓ MetaMask Connected (Base)' : ethWallet.connecting ? 'Connecting...' : 'Connect MetaMask'}
                </button>
              ) : selectedNetwork === 'btc' ? (
                btcWallet.connected ? (
                  <button
                    onClick={btcWallet.disconnect}
                    className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors text-sm sm:text-base"
                  >
                    ✓ {btcWallet.provider === 'xverse' ? 'Xverse' : 'Phantom'} Connected
                  </button>
                ) : (
                  <>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Bitcoin Phantom button clicked, selectedNetwork:', selectedNetwork);
                        if (selectedNetwork === 'btc') {
                          btcWallet.connect('phantom');
                        }
                      }}
                      className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors text-sm sm:text-base"
                    >
                      Phantom
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Bitcoin Xverse button clicked, selectedNetwork:', selectedNetwork);
                        if (selectedNetwork === 'btc') {
                          btcWallet.connect('xverse');
                        }
                      }}
                      className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors text-sm sm:text-base"
                    >
                      Xverse
                    </button>
                  </>
                )
              ) : (
                <button
                  disabled
                  className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-700 text-neutral-400 rounded-lg font-medium cursor-not-allowed text-sm sm:text-base"
                >
                  Connect Wallet
                </button>
              )}
              <button
                onClick={handleClaimProfile}
                disabled={!isWalletConnected || !isTwitterAuthenticated || !twitterHandle.trim()}
                className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-neutral-700 text-neutral-200 rounded-lg font-medium hover:bg-neutral-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                Claim Profile
              </button>
            </div>
          </div>

          <div className="p-4 bg-neutral-900/50 border border-neutral-700 rounded-lg">
            <p className="text-sm text-neutral-300">
              {isWalletConnected ? (
                <>
                  <strong>Connected:</strong> {niceAddr(getCurrentWalletAddress() || '')} 
                  <span className="text-neutral-500"> ({selectedNetwork === 'solana' ? 'Solana Mainnet' : selectedNetwork === 'bnb' ? 'BNB Chain' : selectedNetwork === 'eth' ? 'Ethereum Mainnet' : selectedNetwork === 'base' ? 'Base Mainnet' : 'Bitcoin Mainnet'})</span>
                </>
              ) : (
                `Not connected. Select network and connect wallet.`
              )}
            </p>
          </div>
          {(isTwitterAuthenticated || isWalletConnected || profiles.length > 0) && (
            <button
              onClick={async () => {
                
                setIsTwitterAuthenticated(false);
                setTwitterHandle('');
                
                
                if (selectedNetwork === 'solana' && connected && disconnect) {
                  try {
                    await disconnect();
                  } catch (error) {
                    console.error('Error disconnecting Solana wallet:', error);
                  }
                } else if (selectedNetwork === 'bnb' && bnbWallet.connected) {
                  bnbWallet.disconnect();
                } else if ((selectedNetwork === 'eth' || selectedNetwork === 'base') && ethWallet.connected) {
                  ethWallet.disconnect();
                } else if (selectedNetwork === 'btc' && btcWallet.connected) {
                  btcWallet.disconnect();
                }
                
                setLog(`${new Date().toLocaleTimeString()} — Logged out (data preserved)\n\n${log}`);
              }}
              className="w-full px-6 py-3 bg-red-900/30 border border-red-800 text-red-400 rounded-lg font-medium hover:bg-red-900/50 transition-colors"
            >
              Logout
            </button>
          )}

          {profiles.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-neutral-400 mb-3 uppercase tracking-wide">Your Profiles</h4>
              <div className="space-y-2">
                {profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="p-4 bg-neutral-900/50 border border-neutral-700 rounded-lg flex items-center justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-neutral-100">@{profile.twitter_handle}</div>
                      <div className="text-xs text-neutral-500 mb-1 font-mono">ubp:twitter/@{profile.twitter_handle}</div>
                      <div className="text-sm text-neutral-400">{niceAddr(profile.wallet_address)} • {profile.network}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`ubp:twitter/@${profile.twitter_handle}`);
                          alert('UBP link copied!');
                        }}
                        className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded transition-colors"
                      >
                        Copy UBP
                      </button>
                      <button
                        onClick={() => handleCopyAddress(profile.wallet_address)}
                        className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded transition-colors"
                      >
                        Copy Addr
                      </button>
                      <button
                        onClick={() => handleDeleteProfile(profile.twitter_handle)}
                        className="px-3 py-1.5 text-xs text-red-400 hover:text-red-300 rounded transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {}
      <div className="bg-neutral-800/80 border border-neutral-700 rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg backdrop-blur-sm">
        <h3 className="text-lg sm:text-xl font-semibold text-neutral-100 mb-4 sm:mb-6">Resolve UBP & Send Crypto</h3>

        <div className="space-y-4 sm:space-y-6">
          <div>
            <label htmlFor="ubpInput" className="block text-sm font-semibold text-neutral-300 mb-2 uppercase tracking-wide">
              UBP Link
            </label>
            <input
              id="ubpInput"
              type="text"
              placeholder="ubp:twitter/@yourhandle"
              value={ubpInput}
              onChange={(e) => setUbpInput(e.target.value)}
              className="w-full px-4 py-3 bg-neutral-900/50 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={handleResolve}
              className="flex-1 px-4 sm:px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors text-sm sm:text-base"
            >
              Resolve
            </button>
            <button
              onClick={() => setUbpInput('ubp:twitter/@alice')}
              className="flex-1 px-4 sm:px-6 py-3 bg-neutral-700 text-neutral-200 rounded-lg font-medium hover:bg-neutral-600 transition-colors text-sm sm:text-base"
            >
              Load Example
            </button>
          </div>

          <div className={`p-4 rounded-lg border-2 min-h-[70px] flex items-center ${resolvedAddress ? 'bg-green-900/20 border-green-500' : 'bg-neutral-900/50 border-neutral-700'}`}>
            {resolvedAddress && resolvedNetwork ? (
              <div className="text-sm text-neutral-200">
                <strong>@{resolvedHandle}</strong> → {resolvedAddress} 
                <span className="text-neutral-500"> ({resolvedNetwork})</span>
              </div>
            ) : (
              <div className="text-neutral-400 text-sm">Resolved address will appear here.</div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sendAmount" className="block text-sm font-semibold text-neutral-300">
                Amount
              </label>
              {}
              <div className="flex gap-2 items-center">
                {}
                <div className="flex items-center gap-1.5 px-2 py-1 bg-green-900/20 border border-green-500/30 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${pricesLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
                  <span className="text-xs text-green-400 font-medium">
                    {pricesLoading ? 'Updating...' : 'Live Prices'}
                  </span>
                </div>
                <button
                  onClick={() => setCurrencyMode('CRYPTO')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    currencyMode === 'CRYPTO' 
                      ? 'bg-neutral-700 text-neutral-100' 
                      : 'bg-transparent text-neutral-400 hover:text-neutral-300'
                  }`}
                >
                  {resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin' 
                    ? 'BTC' 
                    : resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet' || resolvedNetwork === 'bnb' 
                      ? 'BNB' 
                      : resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia' || resolvedNetwork === 'ethereum' || resolvedNetwork === 'eth' 
                        ? 'ETH' 
                        : resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base' 
                          ? 'ETH' 
                          : 'SOL'}
                </button>
                <button
                  onClick={() => setCurrencyMode('USD')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    currencyMode === 'USD' 
                      ? 'bg-green-600 text-white' 
                      : 'bg-transparent text-neutral-400 hover:text-neutral-300'
                  }`}
                >
                  USD
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                id="sendAmount"
                type="number"
                min="0"
                step={currencyMode === 'USD' ? '0.01' : '0.000001'}
                placeholder={currencyMode === 'USD' ? '11.97' : '0.01'}
                value={sendAmount}
                onChange={(e) => setSendAmount(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-900/50 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:border-transparent"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm font-medium">
                {currencyMode}
              </div>
            </div>
            {}
            {sendAmount && Number(sendAmount) > 0 && (() => {
              const getCurrentPrice = () => {
                if (resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin') return cryptoPrices.btc;
                if (resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia' || resolvedNetwork === 'ethereum' || resolvedNetwork === 'eth') return cryptoPrices.eth;
                if (resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet' || resolvedNetwork === 'bnb') return cryptoPrices.bnb;
                if (resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base') return cryptoPrices.base;
                return cryptoPrices.sol;
              };
              
              const getCryptoSymbol = () => {
                if (resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin') return 'BTC';
                if (resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia' || resolvedNetwork === 'ethereum' || resolvedNetwork === 'eth') return 'ETH';
                if (resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet' || resolvedNetwork === 'bnb') return 'BNB';
                if (resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base') return 'ETH';
                return 'SOL';
              };
              
              const price = getCurrentPrice();
              const symbol = getCryptoSymbol();
              
              return (
                <div className="mt-2 text-sm text-neutral-400">
                  ≈ {currencyMode === 'USD' 
                    ? `${(Number(sendAmount) / price).toFixed(6)} ${symbol}`
                    : `$${(Number(sendAmount) * price).toFixed(2)} USD`}
                </div>
              );
            })()}
          </div>

          {}
          {sendAmount && Number(sendAmount) > 0 && resolvedAddress && (() => {
            const getCurrentPrice = () => {
              if (resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin') return cryptoPrices.btc;
              if (resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia' || resolvedNetwork === 'ethereum' || resolvedNetwork === 'eth') return cryptoPrices.eth;
              if (resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet' || resolvedNetwork === 'bnb') return cryptoPrices.bnb;
              if (resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base') return cryptoPrices.base;
              return cryptoPrices.sol;
            };
            
            const getCryptoSymbol = () => {
              if (resolvedNetwork === 'btc-mainnet' || resolvedNetwork === 'btc' || resolvedNetwork === 'bitcoin') return 'BTC';
              if (resolvedNetwork === 'eth-mainnet' || resolvedNetwork === 'eth-sepolia' || resolvedNetwork === 'ethereum' || resolvedNetwork === 'eth') return 'ETH';
              if (resolvedNetwork === 'bnb-mainnet' || resolvedNetwork === 'bnb-testnet' || resolvedNetwork === 'bnb') return 'BNB';
              if (resolvedNetwork === 'base-mainnet' || resolvedNetwork === 'base-sepolia' || resolvedNetwork === 'base') return 'ETH';
              return 'SOL';
            };
            
            const price = getCurrentPrice();
            const symbol = getCryptoSymbol();
            
            
            const amountInCrypto = currencyMode === 'USD' ? Number(sendAmount) / price : Number(sendAmount);
            const amountInUsd = currencyMode === 'USD' ? Number(sendAmount) : Number(sendAmount) * price;
            const platformFee = amountInCrypto * 0.0025;
            const platformFeeUsd = platformFee * price;
            
            return (
              <div className="p-4 bg-neutral-900/50 border border-neutral-700 rounded-lg">
                <div className="text-sm font-semibold text-neutral-300 mb-3 uppercase tracking-wide">
                  Transaction Breakdown
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-400">USD Amount:</span>
                    <span className="text-neutral-100 font-mono">${amountInUsd.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-300">Crypto Equivalent:</span>
                    <span className="text-neutral-100 font-mono">{amountInCrypto.toFixed(6)} {symbol}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-green-400">Recipient Gets:</span>
                    <span className="text-neutral-100 font-mono">{amountInCrypto.toFixed(6)} {symbol}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-orange-400">Platform Fee (0.25%):</span>
                    <span className="text-neutral-100 font-mono">{platformFee.toFixed(6)} {symbol}</span>
                  </div>
                </div>
              </div>
            );
          })()}

          <button
            onClick={handleSend}
            disabled={!resolvedAddress || !sendAmount || sending || !isWalletConnected}
            className="w-full px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>

          <div className="p-4 bg-neutral-900/50 border border-green-500/20 rounded-lg">
            <pre className="text-sm text-green-400 whitespace-pre-wrap break-words max-h-60 overflow-auto font-mono">
              {log}
            </pre>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

