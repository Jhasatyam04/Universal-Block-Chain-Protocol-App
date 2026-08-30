// Solana Mainnet Connection and Transaction Handling
import { SOLANA_CONFIG } from './config.js';

class SolanaMainnet {
  constructor() {
    this.connection = null;
    this.network = SOLANA_CONFIG.network;
    this.rpcEndpoint = SOLANA_CONFIG.rpcEndpoint;
    this.commitment = SOLANA_CONFIG.commitment;
  }

  // Initialize connection to Solana network
  initConnection() {
    if (!this.connection) {
      this.connection = new solanaWeb3.Connection(
        this.rpcEndpoint,
        this.commitment
      );
    }
    return this.connection;
  }

  // Get connection instance
  getConnection() {
    if (!this.connection) {
      this.initConnection();
    }
    return this.connection;
  }

  // Check if connected to mainnet
  isMainnet() {
    return this.network === 'mainnet-beta';
  }

  // Get network name
  getNetworkName() {
    return this.network === 'mainnet-beta' ? 'Mainnet' : 'Devnet';
  }

  // Get SOL balance
  async getBalance(publicKey) {
    const connection = this.getConnection();
    const balance = await connection.getBalance(new solanaWeb3.PublicKey(publicKey));
    return balance / solanaWeb3.LAMPORTS_PER_SOL;
  }

  // Send SOL transaction
  async sendTransaction(fromPubkey, toPubkey, amount, phantomProvider) {
    try {
      const connection = this.getConnection();
      
      // Create transaction
      const transaction = new solanaWeb3.Transaction().add(
        solanaWeb3.SystemProgram.transfer({
          fromPubkey: new solanaWeb3.PublicKey(fromPubkey),
          toPubkey: new solanaWeb3.PublicKey(toPubkey),
          lamports: Math.round(amount * solanaWeb3.LAMPORTS_PER_SOL)
        })
      );

      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = new solanaWeb3.PublicKey(fromPubkey);

      // Sign transaction with Phantom
      const signed = await phantomProvider.signTransaction(transaction);
      
      // Send transaction
      const signature = await connection.sendRawTransaction(signed.serialize());
      
      // Confirm transaction
      await connection.confirmTransaction(signature, this.commitment);
      
      return {
        signature,
        success: true
      };
    } catch (error) {
      console.error('Transaction failed:', error);
      return {
        signature: null,
        success: false,
        error: error.message
      };
    }
  }

  // Get transaction details
  async getTransaction(signature) {
    const connection = this.getConnection();
    return await connection.getTransaction(signature);
  }

  // Get account info
  async getAccountInfo(publicKey) {
    const connection = this.getConnection();
    return await connection.getAccountInfo(new solanaWeb3.PublicKey(publicKey));
  }

  // Estimate transaction fee
  async estimateFee(transaction) {
    const connection = this.getConnection();
    const { feeCalculator } = await connection.getRecentBlockhash();
    return feeCalculator.lamportsPerSignature / solanaWeb3.LAMPORTS_PER_SOL;
  }
}

export default new SolanaMainnet();
