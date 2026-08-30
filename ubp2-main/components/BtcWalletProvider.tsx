"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BitcoinWalletContextType {
  account: string | null;
  connected: boolean;
  connect: (walletType?: 'xverse' | 'phantom') => Promise<void>;
  disconnect: () => void;
  provider: 'xverse' | 'phantom' | null;
  balance: number | null;
  network: 'mainnet' | 'testnet';
}

const BitcoinWalletContext = createContext<BitcoinWalletContextType>({
  account: null,
  connected: false,
  connect: async () => {},
  disconnect: () => {},
  provider: null,
  balance: null,
  network: 'mainnet',
});

export const useBtcWallet = () => useContext(BitcoinWalletContext);

interface BtcWalletProviderProps {
  children: ReactNode;
}

export function BtcWalletProvider({ children }: BtcWalletProviderProps) {
  const [account, setAccount] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [provider, setProvider] = useState<'xverse' | 'phantom' | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [network] = useState<'mainnet' | 'testnet'>('mainnet');

  
  const detectWallet = (): 'xverse' | 'phantom' | null => {
    if (typeof window === 'undefined') return null;
    
    
    if ((window as any).XverseProviders?.BitcoinProvider) {
      return 'xverse';
    }
    
    
    if ((window as any).phantom?.bitcoin) {
      return 'phantom';
    }
    
    return null;
  };

  const fetchBalance = async (address: string, walletProvider: string) => {
    try {
      
      const response = await fetch(`https://blockchain.info/q/addressbalance/${address}`);
      const satoshis = await response.text();
      const btc = parseInt(satoshis) / 100000000; 
      setBalance(btc);
    } catch (error) {
      console.error('Failed to fetch Bitcoin balance:', error);
      setBalance(null);
    }
  };

  const connect = async (walletType?: 'xverse' | 'phantom') => {
    let selectedWallet = walletType;
    
    
    if (!selectedWallet) {
      selectedWallet = detectWallet() || undefined;
    }
    
    if (!selectedWallet) {
      alert(
        'No Bitcoin wallet detected.\n\n' +
        'Please install one of these wallets:\n' +
        '• Xverse: xverse.app\n' +
        '• Phantom: phantom.app'
      );
      throw new Error('No Bitcoin wallet found');
    }

    try {
      let address: string | null = null;

      if (selectedWallet === 'xverse') {
        if (!(window as any).XverseProviders?.BitcoinProvider) {
          alert('Xverse wallet not detected. Please install it from xverse.app');
          throw new Error('Xverse not found');
        }
        const xverse = (window as any).XverseProviders.BitcoinProvider;
        const response = await xverse.request('getAccounts', {
          purposes: ['payment'],
        });
        address = response.result[0]?.address;
      } else if (selectedWallet === 'phantom') {
        if (!(window as any).phantom?.bitcoin) {
          alert('Phantom wallet not detected or Bitcoin not supported. Please install/update Phantom from phantom.app');
          throw new Error('Phantom Bitcoin not found');
        }
        const phantom = (window as any).phantom.bitcoin;
        const response = await phantom.requestAccounts();
        address = response[0]?.address;
      }

      if (!address) {
        throw new Error('Failed to get Bitcoin address');
      }

      setAccount(address);
      setConnected(true);
      setProvider(selectedWallet);
      
      
      await fetchBalance(address, selectedWallet);
      
      console.log(`✅ Connected to Bitcoin wallet (${selectedWallet}):`, address);
    } catch (error: any) {
      console.error('Bitcoin wallet connection failed:', error);
      if (error.message.includes('User rejected')) {
        throw new Error('Connection rejected by user');
      }
      throw error;
    }
  };

  const disconnect = () => {
    setAccount(null);
    setConnected(false);
    setProvider(null);
    setBalance(null);
  };

  
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAccount(accounts[0]);
        if (provider) {
          fetchBalance(accounts[0], provider);
        }
      }
    };

    
    if ((window as any).phantom?.bitcoin) {
      (window as any).phantom.bitcoin.on('accountChanged', handleAccountsChanged);
    }

    return () => {
      if ((window as any).phantom?.bitcoin) {
        (window as any).phantom.bitcoin.removeListener('accountChanged', handleAccountsChanged);
      }
    };
  }, [provider]);

  return (
    <BitcoinWalletContext.Provider
      value={{
        account,
        connected,
        connect,
        disconnect,
        provider,
        balance,
        network,
      }}
    >
      {children}
    </BitcoinWalletContext.Provider>
  );
}
