// Twitter OAuth Configuration
export const TWITTER_CONFIG = {
  clientId: 'YOUR_TWITTER_CLIENT_ID',
  clientSecret: 'YOUR_TWITTER_CLIENT_SECRET',
  redirectUri: 'http://localhost:3000/callback',
  scopes: ['tweet.read', 'users.read']
};

// Solana Network Configuration
export const SOLANA_CONFIG = {
  // Use mainnet by default (change to devnet for testing)
  network: 'mainnet-beta', // or 'devnet'
  rpcEndpoint: 'https://api.mainnet-beta.solana.com', // or use custom RPC
  
  // Alternative RPC providers (recommended for production)
  // rpcEndpoint: 'https://solana-api.projectserum.com',
  // rpcEndpoint: 'https://rpc.ankr.com/solana',
  
  commitment: 'confirmed'
};

// On-chain Registry Configuration (optional)
export const REGISTRY_CONFIG = {
  programId: 'YOUR_PROGRAM_ID_HERE',
  enabled: false // Set to true when you deploy your program
};
