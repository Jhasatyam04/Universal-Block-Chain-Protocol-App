

export const BNB_MAINNET_CHAIN_ID = 56;
export const BNB_TESTNET_CHAIN_ID = 97;

export const BSCSCAN_MAINNET_URL = 'https://bscscan.com';
export const BSCSCAN_TESTNET_URL = 'https://testnet.bscscan.com';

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

export interface BnbTransactionResult {
  success: boolean;
  txHash?: string;
  blockNumber?: number;
  error?: string;
  explorerUrl?: string;
}

export interface BnbTransactionParams {
  from: string;
  to: string;
  amountBnb: number;
  chainId?: number;
}

export function isValidBnbAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function isBnbChain(chainId: number | null): boolean {
  return chainId === BNB_MAINNET_CHAIN_ID || chainId === BNB_TESTNET_CHAIN_ID;
}

export function getBscScanUrl(chainId: number | null): string {
  return chainId === BNB_TESTNET_CHAIN_ID ? BSCSCAN_TESTNET_URL : BSCSCAN_MAINNET_URL;
}

export function getTxExplorerUrl(txHash: string, chainId: number | null): string {
  const baseUrl = getBscScanUrl(chainId);
  return `${baseUrl}/tx/${txHash}`;
}

export function getAddressExplorerUrl(address: string, chainId: number | null): string {
  const baseUrl = getBscScanUrl(chainId);
  return `${baseUrl}/address/${address}`;
}

export function bnbToWei(amountBnb: number): string {
  
  const weiAmount = BigInt(Math.floor(amountBnb * 1e18));
  return '0x' + weiAmount.toString(16);
}

export function weiToBnb(weiHex: string): number {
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
  } catch (error: any) {
    console.warn('Gas estimation failed:', error.message);
    
    if (error.message?.toLowerCase().includes('insufficient funds') || error.code === -32000) {
      throw new Error('Insufficient BNB balance for this transaction.');
    }
    return '0x5208'; 
  }
}

export async function getBnbBalance(address: string): Promise<number | null> {
  const provider = getMetaMaskProvider();
  if (!provider || !isValidBnbAddress(address)) {
    return null;
  }

  try {
    const balanceHex = await provider.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    });
    return weiToBnb(balanceHex);
  } catch (error) {
    console.error('Error fetching BNB balance:', error);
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

export async function sendBnbTransaction(params: BnbTransactionParams): Promise<BnbTransactionResult> {
  const provider = getMetaMaskProvider();
  if (!provider) {
    return { success: false, error: 'MetaMask not installed' };
  }

  
  if (!isValidBnbAddress(params.to)) {
    return { success: false, error: 'Invalid recipient address format' };
  }

  
  if (params.chainId && !isBnbChain(params.chainId)) {
    return { success: false, error: 'Please switch to BNB Chain network' };
  }

  try {
    const valueHex = bnbToWei(params.amountBnb);

    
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

    if (confirmation.confirmed && confirmation.status === 'success') {
      return {
        success: true,
        txHash,
        blockNumber: confirmation.blockNumber,
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || BNB_MAINNET_CHAIN_ID),
      };
    } else if (confirmation.confirmed && confirmation.status === 'failed') {
      return {
        success: false,
        txHash,
        error: 'Transaction failed on-chain',
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || BNB_MAINNET_CHAIN_ID),
      };
    } else {
      
      return {
        success: true, 
        txHash,
        error: 'Transaction pending - check explorer for status',
        explorerUrl: getTxExplorerUrl(txHash, params.chainId || BNB_MAINNET_CHAIN_ID),
      };
    }
  } catch (error: any) {
    
    if (error.code === 4001) {
      return { success: false, error: 'Transaction rejected by user' };
    } else if (error.code === -32000) {
      return { success: false, error: 'Insufficient BNB balance' };
    } else if (error.code === -32603) {
      const errorMsg = error.data?.message || error.message || 'Internal JSON-RPC error';
      if (errorMsg.toLowerCase().includes('insufficient funds')) {
        return { success: false, error: 'Insufficient BNB balance for amount + gas fees' };
      }
      return { success: false, error: errorMsg };
    }
    
    return { success: false, error: error.message || 'Transaction failed' };
  }
}

export function parseWeb3Error(error: any): string {
  if (!error) return 'Unknown error';

  const code = error.code;
  const message = error.message || '';

  switch (code) {
    case 4001:
      return 'Transaction was rejected by the user.';
    case 4100:
      return 'Wallet is not connected or authorized.';
    case 4200:
      return 'This method is not supported by your wallet.';
    case 4900:
      return 'Wallet is disconnected from the network.';
    case 4901:
      return 'Please switch to BNB Chain network.';
    case -32000:
      if (message.toLowerCase().includes('insufficient funds')) {
        return 'Insufficient BNB balance for this transaction.';
      }
      return 'Transaction execution error: ' + message;
    case -32002:
      return 'Please check your wallet - a request is pending.';
    case -32003:
      return 'Transaction rejected by the network.';
    case -32602:
      return 'Invalid transaction parameters.';
    case -32603:
      if (message.toLowerCase().includes('insufficient funds')) {
        return 'Insufficient BNB balance. Make sure you have enough for amount + gas fees.';
      }
      return 'Internal error: ' + message;
    default:
      return message || 'Transaction failed. Please try again.';
  }
}
