"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface BnbWalletContextType {
  account: string | null;
  chainId: number | null;
  balance: string | null;
  connected: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToBnbChain: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  getBalance: () => Promise<string | null>;
}

const BnbWalletContext = createContext<BnbWalletContextType>({
  account: null,
  chainId: null,
  balance: null,
  connected: false,
  connecting: false,
  connect: async () => {},
  disconnect: () => {},
  switchToBnbChain: async () => {},
  refreshBalance: async () => {},
  getBalance: async () => null,
});

export function useBnbWallet() {
  return useContext(BnbWalletContext);
}

interface BnbWalletProviderProps {
  children: ReactNode;
}

const BNB_MAINNET_CHAIN_ID = 56;
const BNB_TESTNET_CHAIN_ID = 97;

const getBnbRpcUrl = () => {
  return process.env.NEXT_PUBLIC_QUICKNODE_BNB_URL || 'https://bsc-dataseed1.binance.org/';
};

const getMetaMaskProvider = () => {
  if (typeof window === 'undefined') return null;
  
  
  if (!window.ethereum) return null;
  
  
  if (window.ethereum.providers?.length) {
    const metamask = window.ethereum.providers.find((p: any) => 
      p.isMetaMask && !p.isTrust && !p.isTrustWallet
    );
    return metamask || null;
  }
  
  
  if (window.ethereum.isMetaMask && !window.ethereum.isTrust && !window.ethereum.isTrustWallet) {
    return window.ethereum;
  }
  
  return null;
};

export default function BnbWalletProvider({ children }: BnbWalletProviderProps) {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const connected = !!account;

  
  const getBalance = async (): Promise<string | null> => {
    const provider = getMetaMaskProvider();
    if (!account || !provider) {
      return null;
    }
    try {
      const balanceHex = await provider.request({
        method: 'eth_getBalance',
        params: [account, 'latest'],
      });
      const balanceWei = parseInt(balanceHex, 16);
      const balanceBnb = (balanceWei / 1e18).toFixed(6);
      return balanceBnb;
    } catch (error) {
      console.error('Error fetching BNB balance:', error);
      return null;
    }
  };

  const refreshBalance = async () => {
    const bal = await getBalance();
    setBalance(bal);
  };

  useEffect(() => {
    
    checkConnection();

    
    const provider = getMetaMaskProvider();
    if (provider) {
      provider.on('accountsChanged', handleAccountsChanged);
      provider.on('chainChanged', handleChainChanged);

      return () => {
        provider.removeListener('accountsChanged', handleAccountsChanged);
        provider.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const checkConnection = async () => {
    const provider = getMetaMaskProvider();
    if (provider) {
      try {
        const accounts = await provider.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const chainIdHex = await provider.request({ method: 'eth_chainId' });
          setChainId(parseInt(chainIdHex, 16));
          
          setTimeout(refreshBalance, 100);
        }
      } catch (error) {
        console.error('Error checking connection:', error);
      }
    }
  };

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length > 0) {
      setAccount(accounts[0]);
      setTimeout(refreshBalance, 100);
    } else {
      setAccount(null);
      setBalance(null);
    }
  };

  const handleChainChanged = (chainIdHex: string) => {
    setChainId(parseInt(chainIdHex, 16));
    
    window.location.reload();
  };

  const connect = async () => {
    const provider = getMetaMaskProvider();
    if (!provider) {
      alert('Please install MetaMask to use BNB Chain');
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    try {
      setConnecting(true);
      const accounts = await provider.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        setAccount(accounts[0]);
        const chainIdHex = await provider.request({ method: 'eth_chainId' });
        const currentChainId = parseInt(chainIdHex, 16);
        setChainId(currentChainId);

        
        if (currentChainId !== BNB_MAINNET_CHAIN_ID && currentChainId !== BNB_TESTNET_CHAIN_ID) {
          try {
            await switchToBnbChain();
          } catch (switchError: any) {
            
            console.warn('Not on BNB Chain:', switchError.message);
          }
        }
        
        
        setTimeout(refreshBalance, 100);
      }
    } catch (error: any) {
      console.error('Error connecting wallet:', error);
      alert('Failed to connect wallet: ' + error.message);
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = () => {
    setAccount(null);
    setChainId(null);
    setBalance(null);
  };

  const switchToBnbChain = async () => {
    const provider = getMetaMaskProvider();
    if (!provider) {
      throw new Error('MetaMask not found');
    }

    const targetChainId = `0x${BNB_MAINNET_CHAIN_ID.toString(16)}`;

    try {
      
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: targetChainId,
            chainName: 'BNB Smart Chain Mainnet',
            nativeCurrency: {
              name: 'BNB',
              symbol: 'BNB',
              decimals: 18,
            },
            rpcUrls: [getBnbRpcUrl()],
            blockExplorerUrls: ['https://bscscan.com/'],
          },
        ],
      });
    } catch (addError: any) {
      
      
      if (addError.code === 4902) {
        try {
          await provider.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: targetChainId }],
          });
        } catch (switchError: any) {
          console.error('Error switching to BNB Chain:', switchError);
          throw new Error('Please manually switch to BNB Smart Chain in MetaMask.');
        }
      } else if (addError.code === 4001) {
        
        throw new Error('You must add BNB Smart Chain to MetaMask to continue.');
      } else {
        
        console.error('Error adding BNB Chain:', addError);
        throw new Error('Failed to add BNB Smart Chain. Please add it manually in MetaMask.');
      }
    }
  };

  const value: BnbWalletContextType = {
    account,
    chainId,
    balance,
    connected,
    connecting,
    connect,
    disconnect,
    switchToBnbChain,
    refreshBalance,
    getBalance,
  };

  return <BnbWalletContext.Provider value={value}>{children}</BnbWalletContext.Provider>;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
