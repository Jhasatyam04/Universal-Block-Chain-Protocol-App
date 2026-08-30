

import { Connection, PublicKey, ParsedTransactionWithMeta } from "@solana/web3.js";

export type SolTxData = {
  signature: string;
  slot: number | null;
  blockTime: number | null;
  status: "confirmed" | "failed" | "pending" | "unknown";
  from?: string;
  to?: string;
  value?: number; 
  fee?: number; 
  error?: string;
};

export type SolAddressData = {
  address: string;
  balance: number; 
  executable: boolean;
  owner?: string;
};

let solanaConnection: Connection | null = null;

function getSolanaConnection(): Connection {
  if (!solanaConnection) {
    const url = process.env.NEXT_PUBLIC_QUICKNODE_SOL_URL;
    if (!url) {
      throw new Error("NEXT_PUBLIC_QUICKNODE_SOL_URL environment variable is required");
    }
    solanaConnection = new Connection(url, "confirmed");
  }
  return solanaConnection;
}

export async function fetchSolTx(signature: string): Promise<SolTxData | null> {
  try {
    const connection = getSolanaConnection();
    const tx = await connection.getTransaction(signature, {
      maxSupportedTransactionVersion: 0,
    });

    if (!tx) {
      return null;
    }

    
    
    let accountKeys: PublicKey[] = [];
    if (tx.transaction.message.getAccountKeys) {
      
      const accountKeysObj = tx.transaction.message.getAccountKeys();
      accountKeys = accountKeysObj.staticAccountKeys;
    } else {
      
      accountKeys = (tx.transaction.message as any).accountKeys || [];
    }
    const from = accountKeys[0]?.toString();
    const to = accountKeys[accountKeys.length - 1]?.toString();

    
    let value: number | undefined;
    if (tx.meta?.preBalances && tx.meta?.postBalances) {
      const preTotal = tx.meta.preBalances.reduce((a: number, b: number) => a + b, 0);
      const postTotal = tx.meta.postBalances.reduce((a: number, b: number) => a + b, 0);
      const diff = (preTotal - postTotal) / 1e9; 
      if (diff > 0) {
        value = diff;
      }
    }

    
    const fee = tx.meta?.fee ? tx.meta.fee / 1e9 : undefined;

    
    let status: "confirmed" | "failed" | "pending" | "unknown" = "confirmed";
    if (tx.meta?.err) {
      status = "failed";
    } else if (!tx.blockTime) {
      status = "pending";
    }

    return {
      signature,
      slot: tx.slot,
      blockTime: tx.blockTime ?? null,
      status,
      from,
      to,
      value,
      fee,
      error: tx.meta?.err ? JSON.stringify(tx.meta.err) : undefined,
    };
  } catch (error) {
    console.error("Error fetching Solana transaction:", error);
    return null;
  }
}

export async function fetchSolAddress(address: string): Promise<SolAddressData | null> {
  try {
    const connection = getSolanaConnection();
    const pubkey = new PublicKey(address);
    const [balance, accountInfo] = await Promise.all([
      connection.getBalance(pubkey),
      connection.getAccountInfo(pubkey),
    ]);

    return {
      address,
      balance: balance / 1e9, 
      executable: accountInfo?.executable ?? false,
      owner: accountInfo?.owner.toString(),
    };
  } catch (error) {
    console.error("Error fetching Solana address:", error);
    return null;
  }
}

export type EthTxData = {
  hash: string;
  blockNumber: number | null;
  blockTime: number | null;
  status: "confirmed" | "failed" | "pending" | "unknown";
  from: string;
  to: string | null;
  value: string; 
  valueEth: number; 
  gasUsed?: string;
  gasPrice?: string;
  fee?: number; 
};

export type EthAddressData = {
  address: string;
  balance: string; 
  balanceEth: number; 
  nonce?: number;
  txCount?: number;
};

async function ethRpcCall(method: string, params: any[]): Promise<any> {
  const url = process.env.NEXT_PUBLIC_QUICKNODE_ETH_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_QUICKNODE_ETH_URL environment variable is required");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method,
      params,
    }),
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || "RPC error");
  }
  return data.result;
}

export async function fetchEthTx(hash: string): Promise<EthTxData | null> {
  try {
    const [tx, receipt, block] = await Promise.all([
      ethRpcCall("eth_getTransactionByHash", [hash]),
      ethRpcCall("eth_getTransactionReceipt", [hash]),
      ethRpcCall("eth_getBlockByNumber", [hash, false]).catch(() => null),
    ]);

    if (!tx) {
      return null;
    }

    const blockNumber = tx.blockNumber ? parseInt(tx.blockNumber, 16) : null;
    const blockTime = block?.timestamp ? parseInt(block.timestamp, 16) : null;
    const valueWei = tx.value || "0x0";
    const valueEth = parseInt(valueWei, 16) / 1e18;

    
    let fee: number | undefined;
    if (receipt?.gasUsed && tx.gasPrice) {
      const gasUsed = parseInt(receipt.gasUsed, 16);
      const gasPrice = parseInt(tx.gasPrice, 16);
      fee = (gasUsed * gasPrice) / 1e18;
    }

    
    let status: "confirmed" | "failed" | "pending" | "unknown" = "pending";
    if (receipt) {
      status = receipt.status === "0x1" ? "confirmed" : "failed";
    } else if (blockNumber) {
      status = "confirmed";
    }

    return {
      hash,
      blockNumber,
      blockTime,
      status,
      from: tx.from,
      to: tx.to,
      value: valueWei,
      valueEth,
      gasUsed: receipt?.gasUsed,
      gasPrice: tx.gasPrice,
      fee,
    };
  } catch (error) {
    console.error("Error fetching Ethereum transaction:", error);
    return null;
  }
}

export async function fetchEthAddress(address: string): Promise<EthAddressData | null> {
  try {
    const [balance, txCount] = await Promise.all([
      ethRpcCall("eth_getBalance", [address, "latest"]),
      ethRpcCall("eth_getTransactionCount", [address, "latest"]).catch(() => null),
    ]);

    const balanceWei = balance || "0x0";
    const balanceEth = parseInt(balanceWei, 16) / 1e18;
    const nonce = txCount ? parseInt(txCount, 16) : undefined;

    return {
      address,
      balance: balanceWei,
      balanceEth,
      nonce,
      txCount: nonce,
    };
  } catch (error) {
    console.error("Error fetching Ethereum address:", error);
    return null;
  }
}

export type BtcTxData = {
  txid: string;
  blockHeight: number | null;
  blockTime: number | null;
  status: "confirmed" | "pending" | "unknown";
  inputs: Array<{ address: string; value: number }>;
  outputs: Array<{ address: string; value: number }>;
  fee?: number; 
};

export type BtcAddressData = {
  address: string;
  balance: number; 
  txCount?: number;
};

async function btcRpcCall(method: string, params: any[]): Promise<any> {
  const url = process.env.NEXT_PUBLIC_QUICKNODE_BTC_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_QUICKNODE_BTC_URL environment variable is required");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method,
      params,
    }),
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || "RPC error");
  }
  return data.result;
}

export async function fetchBtcTx(txid: string): Promise<BtcTxData | null> {
  try {
    
    
    const tx = await btcRpcCall("getrawtransaction", [txid, true]);
    
    if (!tx) {
      return null;
    }

    return {
      txid,
      blockHeight: tx.blockheight || null,
      blockTime: tx.time || null,
      status: tx.confirmations > 0 ? "confirmed" : "pending",
      inputs: tx.vin?.map((v: any) => ({ address: v.address || "unknown", value: 0 })) || [],
      outputs: tx.vout?.map((v: any) => ({ 
        address: v.scriptPubKey?.addresses?.[0] || "unknown", 
        value: (v.value || 0) / 1e8 
      })) || [],
    };
  } catch (error) {
    console.error("Error fetching Bitcoin transaction:", error);
    return null;
  }
}

export type BscTxData = EthTxData;
export type BscAddressData = EthAddressData;

async function bscRpcCall(method: string, params: any[]): Promise<any> {
  const url = process.env.NEXT_PUBLIC_QUICKNODE_BSC_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_QUICKNODE_BSC_URL environment variable is required");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method,
      params,
    }),
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || "RPC error");
  }
  return data.result;
}

export async function fetchBscTx(hash: string): Promise<BscTxData | null> {
  try {
    const [tx, receipt] = await Promise.all([
      bscRpcCall("eth_getTransactionByHash", [hash]),
      bscRpcCall("eth_getTransactionReceipt", [hash]),
    ]);

    if (!tx) {
      return null;
    }

    const blockNumber = tx.blockNumber ? parseInt(tx.blockNumber, 16) : null;
    const valueWei = tx.value || "0x0";
    const valueEth = parseInt(valueWei, 16) / 1e18;

    let fee: number | undefined;
    if (receipt?.gasUsed && tx.gasPrice) {
      const gasUsed = parseInt(receipt.gasUsed, 16);
      const gasPrice = parseInt(tx.gasPrice, 16);
      fee = (gasUsed * gasPrice) / 1e18;
    }

    let status: "confirmed" | "failed" | "pending" | "unknown" = "pending";
    if (receipt) {
      status = receipt.status === "0x1" ? "confirmed" : "failed";
    } else if (blockNumber) {
      status = "confirmed";
    }

    return {
      hash,
      blockNumber,
      blockTime: null, 
      status,
      from: tx.from,
      to: tx.to,
      value: valueWei,
      valueEth,
      gasUsed: receipt?.gasUsed,
      gasPrice: tx.gasPrice,
      fee,
    };
  } catch (error) {
    console.error("Error fetching BSC transaction:", error);
    return null;
  }
}

export async function fetchBscAddress(address: string): Promise<BscAddressData | null> {
  try {
    const [balance, txCount] = await Promise.all([
      bscRpcCall("eth_getBalance", [address, "latest"]),
      bscRpcCall("eth_getTransactionCount", [address, "latest"]).catch(() => null),
    ]);

    const balanceWei = balance || "0x0";
    const balanceEth = parseInt(balanceWei, 16) / 1e18;
    const nonce = txCount ? parseInt(txCount, 16) : undefined;

    return {
      address,
      balance: balanceWei,
      balanceEth,
      nonce,
      txCount: nonce,
    };
  } catch (error) {
    console.error("Error fetching BSC address:", error);
    return null;
  }
}

