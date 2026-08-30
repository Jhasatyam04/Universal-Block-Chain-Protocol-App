

export const BASE_MAINNET_CHAIN_ID = 8453;
export const BASE_SEPOLIA_CHAIN_ID = 84532;

export const BASESCAN_MAINNET_URL = 'https://basescan.org';
export const BASESCAN_SEPOLIA_URL = 'https://sepolia.basescan.org';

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

export interface BaseTransactionResult {
  success: boolean;
  txHash?: string;
  blockNumber?: number;
  error?: string;
  explorerUrl?: string;
}

export interface BaseTransactionParams {
  from: string;
  to: string;
  amountEth: number;
  chainId?: number;
}

export function isValidBaseAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function isBaseChain(chainId: number | null): boolean {
  return chainId === BASE_MAINNET_CHAIN_ID || chainId === BASE_SEPOLIA_CHAIN_ID;
}

export function getBaseScanUrl(chainId: number | null): string {
  return chainId === BASE_SEPOLIA_CHAIN_ID ? BASESCAN_SEPOLIA_URL : BASESCAN_MAINNET_URL;
}

export function getTxExplorerUrl(txHash: string, chainId: number | null): string {
  const baseUrl = getBaseScanUrl(chainId);
  return `${baseUrl}/tx/${txHash}`;
}

export function getAddressExplorerUrl(address: string, chainId: number | null): string {
  const baseUrl = getBaseScanUrl(chainId);
  return `${baseUrl}/address/${address}`;
}

export function ethToWei(amountEth: number): string {
  
  const weiAmount = BigInt(Math.floor(amountEth * 1e18));
  return '0x' + weiAmount.toString(16);
}

export async function getBalance(address: string): Promise<number> {
  const provider = getMetaMaskProvider();
  if (!provider) {
    throw new Error('MetaMask not found');
  }

  try {
    const balanceHex = await provider.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    });

    
    const balanceWei = BigInt(balanceHex);
    const balanceEth = Number(balanceWei) / 1e18;
    
    return balanceEth;
  } catch (error: any) {
    console.error('Error fetching balance:', error);
    throw new Error(`Failed to fetch balance: ${error.message}`);
  }
}

export async function estimateGas(params: BaseTransactionParams): Promise<string> {
  const provider = getMetaMaskProvider();
  if (!provider) {
    throw new Error('MetaMask not found');
  }

  try {
    const gasEstimate = await provider.request({
      method: 'eth_estimateGas',
      params: [{
        from: params.from,
        to: params.to,
        value: ethToWei(params.amountEth),
      }],
    });

    return gasEstimate;
  } catch (error: any) {
    console.error('Error estimating gas:', error);
    
    return '0x5208'; 
  }
}

export async function sendBaseTransaction(params: BaseTransactionParams): Promise<BaseTransactionResult> {
  try {
    const provider = getMetaMaskProvider();
    
    if (!provider) {
      return {
        success: false,
        error: 'MetaMask not found. Please install MetaMask browser extension.',
      };
    }

    
    if (!isValidBaseAddress(params.from)) {
      return {
        success: false,
        error: 'Invalid sender address format',
      };
    }

    if (!isValidBaseAddress(params.to)) {
      return {
        success: false,
        error: 'Invalid recipient address format',
      };
    }

    
    if (params.amountEth <= 0) {
      return {
        success: false,
        error: 'Amount must be greater than 0',
      };
    }

    
    const currentChainId = await provider.request({ method: 'eth_chainId' });
    const currentChainIdNum = parseInt(currentChainId, 16);
    
    if (params.chainId && !isBaseChain(params.chainId)) {
      return {
        success: false,
        error: `Invalid chain ID. Expected Base Mainnet (${BASE_MAINNET_CHAIN_ID}) or Sepolia (${BASE_SEPOLIA_CHAIN_ID})`,
      };
    }

    
    if (!isBaseChain(currentChainIdNum)) {
      try {
        await provider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x' + BASE_MAINNET_CHAIN_ID.toString(16) }],
        });
      } catch (switchError: any) {
        
        if (switchError.code === 4902) {
          try {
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
          } catch (addError: any) {
            return {
              success: false,
              error: `Failed to add Base network: ${addError.message}`,
            };
          }
        } else {
          return {
            success: false,
            error: `Failed to switch to Base network: ${switchError.message}`,
          };
        }
      }
    }

    
    const balance = await getBalance(params.from);
    if (balance < params.amountEth) {
      return {
        success: false,
        error: `Insufficient balance. You have ${balance.toFixed(4)} ETH but trying to send ${params.amountEth} ETH`,
      };
    }

    
    const gasLimit = await estimateGas(params);

    
    const txHash = await provider.request({
      method: 'eth_sendTransaction',
      params: [{
        from: params.from,
        to: params.to,
        value: ethToWei(params.amountEth),
        gas: gasLimit,
      }],
    });

    
    const receipt = await waitForConfirmation(txHash, 60000); 

    if (receipt) {
      return {
        success: true,
        txHash,
        blockNumber: parseInt(receipt.blockNumber, 16),
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || BASE_MAINNET_CHAIN_ID),
      };
    } else {
      return {
        success: true,
        txHash,
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || BASE_MAINNET_CHAIN_ID),
      };
    }
  } catch (error: any) {
    console.error('Base transaction error:', error);
    
    
    if (error.code === 4001) {
      return {
        success: false,
        error: 'Transaction rejected by user',
      };
    }
    
    return {
      success: false,
      error: error.message || 'Transaction failed',
    };
  }
}

async function waitForConfirmation(txHash: string, timeout: number = 60000): Promise<any> {
  const provider = getMetaMaskProvider();
  if (!provider) return null;

  const startTime = Date.now();
  const pollInterval = 2000; 

  while (Date.now() - startTime < timeout) {
    try {
      const receipt = await provider.request({
        method: 'eth_getTransactionReceipt',
        params: [txHash],
      });

      if (receipt) {
        return receipt;
      }

      
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    } catch (error) {
      console.error('Error polling transaction:', error);
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }

  return null; 
}
