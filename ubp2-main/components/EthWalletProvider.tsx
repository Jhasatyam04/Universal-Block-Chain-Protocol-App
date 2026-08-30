"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface EthWalletContextType {
  account: string | null;
  chainId: number | null;
  balance: string | null;
  connected: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToEthChain: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  getBalance: () => Promise<string | null>;
}

const EthWalletContext = createContext<EthWalletContextType>({
  account: null,
  chainId: null,
  balance: null,
  connected: false,
  connecting: false,
  connect: async () => {},
  disconnect: () => {},
  switchToEthChain: async () => {},
  refreshBalance: async () => {},
  getBalance: async () => null,
});

export function useEthWallet() {
  return useContext(EthWalletContext);
}

interface EthWalletProviderProps {
  children: ReactNode;
}

const ETH_MAINNET_CHAIN_ID = 1;
const ETH_SEPOLIA_CHAIN_ID = 11155111;

const getEthRpcUrl = () => {
  return process.env.NEXT_PUBLIC_QUICKNODE_ETH_URL || 'https://eth.llamarpc.com';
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

export default function EthWalletProvider({ children }: EthWalletProviderProps) {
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
      const balanceEth = (balanceWei / 1e18).toFixed(6);
      return balanceEth;
    } catch (error) {
      console.error('Error fetching ETH balance:', error);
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
      refreshBalance();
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
      alert('Please install MetaMask to use Ethereum');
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

        
        if (currentChainId !== ETH_MAINNET_CHAIN_ID) {
          try {
            await switchToEthChain();
          } catch (switchError: any) {
            
            console.warn('Not on Ethereum Mainnet:', switchError.message);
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

  const switchToEthChain = async () => {
    const provider = getMetaMaskProvider();
    if (!provider) {
      throw new Error('MetaMask not found');
    }

    const targetChainId = `0x${ETH_MAINNET_CHAIN_ID.toString(16)}`;

    try {
      
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetChainId }],
      });
    } catch (switchError: any) {
      
      if (switchError.code === 4001) {
        throw new Error('You must switch to Ethereum Mainnet to continue.');
      } else {
        console.error('Error switching to Ethereum Mainnet:', switchError);
        throw new Error('Please manually switch to Ethereum Mainnet in MetaMask.');
      }
    }
  };

  const value: EthWalletContextType = {
    account,
    chainId,
    balance,
    connected,
    connecting,
    connect,
    disconnect,
    switchToEthChain,
    refreshBalance,
    getBalance,
  };

  return (
    <EthWalletContext.Provider value={value}>
      {children}
    </EthWalletContext.Provider>
  );
}
