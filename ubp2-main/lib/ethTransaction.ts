

export const ETH_MAINNET_CHAIN_ID = 1;
export const ETH_SEPOLIA_CHAIN_ID = 11155111;

export const ETHERSCAN_MAINNET_URL = 'https://etherscan.io';
export const ETHERSCAN_SEPOLIA_URL = 'https://sepolia.etherscan.io';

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

export interface EthTransactionResult {
  success: boolean;
  txHash?: string;
  blockNumber?: number;
  error?: string;
  explorerUrl?: string;
}

export interface EthTransactionParams {
  from: string;
  to: string;
  amountEth: number;
  chainId?: number;
}

export function isValidEthAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function isEthChain(chainId: number | null): boolean {
  return chainId === ETH_MAINNET_CHAIN_ID || chainId === ETH_SEPOLIA_CHAIN_ID;
}

export function getEtherscanUrl(chainId: number | null): string {
  return chainId === ETH_SEPOLIA_CHAIN_ID ? ETHERSCAN_SEPOLIA_URL : ETHERSCAN_MAINNET_URL;
}

export function getTxExplorerUrl(txHash: string, chainId: number | null): string {
  const baseUrl = getEtherscanUrl(chainId);
  return `${baseUrl}/tx/${txHash}`;
}

export function getAddressExplorerUrl(address: string, chainId: number | null): string {
  const baseUrl = getEtherscanUrl(chainId);
  return `${baseUrl}/address/${address}`;
}

export function ethToWei(amountEth: number): string {
  
  const weiAmount = BigInt(Math.floor(amountEth * 1e18));
  return '0x' + weiAmount.toString(16);
}

export function weiToEth(weiHex: string): number {
  const wei = parseInt(weiHex, 16);
  return wei / 1e18;
}

export async function estimateGas(params: {
  from: string;
  to: string;
  value: string;
}): Promise<string> {
  const provider = getMetaMaskProvider();
  if (!provider) {
    return '0x5208'; 
  }

  try {
    const gasEstimate = await provider.request({
      method: 'eth_estimateGas',
      params: [params],
    });
    return gasEstimate;
  } catch (error) {
    console.warn('Gas estimation failed, using default:', error);
    return '0x5208'; 
  }
}

export async function getEthBalance(address: string): Promise<number | null> {
  const provider = getMetaMaskProvider();
  if (!provider || !isValidEthAddress(address)) {
    return null;
  }

  try {
    const balanceHex = await provider.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    });
    return weiToEth(balanceHex);
  } catch (error) {
    console.error('Error fetching ETH balance:', error);
    return null;
  }
}

export async function waitForTransaction(
  txHash: string,
  maxAttempts: number = 30,
  intervalMs: number = 2000
): Promise<{ confirmed: boolean; blockNumber?: number; status?: 'success' | 'failed' }> {
  const provider = getMetaMaskProvider();
  if (!provider) {
    return { confirmed: false };
  }

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, intervalMs));

    try {
      const receipt = await provider.request({
        method: 'eth_getTransactionReceipt',
        params: [txHash],
      });

      if (receipt) {
        return {
          confirmed: true,
          blockNumber: parseInt(receipt.blockNumber, 16),
          status: receipt.status === '0x1' ? 'success' : 'failed',
        };
      }
    } catch (error) {
      console.warn(`Poll attempt ${i + 1} failed:`, error);
    }
  }

  return { confirmed: false };
}

export async function sendEthTransaction(params: EthTransactionParams): Promise<EthTransactionResult> {
  const provider = getMetaMaskProvider();
  if (!provider) {
    return { success: false, error: 'MetaMask not installed' };
  }

  
  if (!isValidEthAddress(params.to)) {
    return { success: false, error: 'Invalid recipient address format' };
  }

  
  if (params.chainId && !isEthChain(params.chainId)) {
    return { success: false, error: 'Please switch to Ethereum network' };
  }

  try {
    const valueHex = ethToWei(params.amountEth);

    
    const gasEstimate = await estimateGas({
      from: params.from,
      to: params.to,
      value: valueHex,
    });

    
    const txHash = await provider.request({
      method: 'eth_sendTransaction',
      params: [{
        from: params.from,
        to: params.to,
        value: valueHex,
        gas: gasEstimate,
      }],
    });

    
    const confirmation = await waitForTransaction(txHash);

    if (confirmation.confirmed) {
      return {
        success: true,
        txHash,
        blockNumber: confirmation.blockNumber,
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || ETH_MAINNET_CHAIN_ID),
      };
    } else {
      return {
        success: false,
        txHash,
        error: 'Transaction not confirmed within timeout period',
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || ETH_MAINNET_CHAIN_ID),
      };
    }
  } catch (error: any) {
    console.error('Transaction error:', error);
    
    
    if (error.code === 4001) {
      return { success: false, error: 'Transaction rejected by user' };
    } else if (error.code === -32000) {
      return { success: false, error: 'Insufficient ETH balance' };
    } else {
      return { success: false, error: error.message || 'Transaction failed' };
    }
  }
}
