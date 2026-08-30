# UBP Profile Demo - Twitter OAuth & Mainnet Integration

A production-ready UBP (Universal Payment Protocol) profile demo with Twitter OAuth integration and Solana Mainnet support.

## Features

- ✅ **Twitter OAuth Integration** - Authenticate users with Twitter API
- ✅ **Solana Mainnet Support** - Production-ready blockchain integration
- ✅ **Phantom Wallet Integration** - Secure wallet connection
- ✅ **Profile Registry** - Map Twitter handles to Solana addresses
- ✅ **Real SOL Transfers** - Send SOL using UBP identifiers
- ✅ **Network Switching** - Toggle between Mainnet and Devnet

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Twitter API

1. Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Create a new app with OAuth 2.0
3. Copy your Client ID and Client Secret
4. Add redirect URI: `http://localhost:3000/callback`
5. Create `.env` file from `.env.example` and add your credentials

### 3. Start Backend Server

```bash
npm run server
```

The backend server will run on `http://localhost:3001`

### 4. Start Frontend

Open `index.html` in a browser or use a local server:

```bash
# Using Python
python3 -m http.server 3000

# Using Node.js http-server
npx http-server -p 3000

# Using Vite (recommended)
npm run dev
```

## Configuration

### Twitter OAuth Setup

Edit `config.example.js` and rename to `config.js`:

```javascript
export const TWITTER_CONFIG = {
  clientId: 'YOUR_TWITTER_CLIENT_ID',
  clientSecret: 'YOUR_TWITTER_CLIENT_SECRET',
  redirectUri: 'http://localhost:3000/callback',
  scopes: ['tweet.read', 'users.read']
};
```

### Solana Network Configuration

The app now defaults to **Mainnet** for production use:

```javascript
export const SOLANA_CONFIG = {
  network: 'mainnet-beta', // or 'devnet' for testing
  rpcEndpoint: 'https://api.mainnet-beta.solana.com',
  commitment: 'confirmed'
};
```

**⚠️ Important**: When using Mainnet, you'll be sending **real SOL** with real value. Use Devnet for testing.

## API Endpoints

### Backend Server (`http://localhost:3001`)

- `GET /auth/twitter` - Start Twitter OAuth flow
- `POST /auth/twitter/callback` - Handle OAuth callback
- `POST /profile/register` - Register UBP profile
- `GET /profile/:handle` - Get profile by Twitter handle
- `GET /profiles` - List all profiles

## Usage

### 1. Connect Phantom Wallet
Click "Connect Phantom" to link your Solana wallet.

### 2. Claim Profile (Two Methods)

**Method A: Manual Entry**
- Enter Twitter handle (e.g., `@yourhandle`)
- Click "Claim Profile"

**Method B: Twitter OAuth** (Optional)
- Implement Twitter login button
- Auto-fill handle from authenticated Twitter user

### 3. Resolve UBP Links
- Enter UBP link: `ubp:twitter/@handle`
- Click "Resolve" to get Solana address
- Send SOL to resolved address

### 4. Network Switching
- Toggle between Mainnet and Devnet
- ⚠️ **Warning**: Mainnet sends real SOL!

## Security Considerations

### Production Deployment

1. **Use HTTPS** - Never use HTTP in production
2. **Secure API Keys** - Store credentials in environment variables
3. **Rate Limiting** - Implement API rate limits
4. **Input Validation** - Validate all user inputs
5. **Database Storage** - Replace in-memory storage with proper database
6. **RPC Provider** - Use premium RPC endpoints (Alchemy, QuickNode, etc.)

### Recommended RPC Providers

```javascript
// Free (rate-limited)
'https://api.mainnet-beta.solana.com'

// Premium options (better reliability)
'https://solana-api.projectserum.com'
'https://rpc.ankr.com/solana'
'https://your-project.solana-mainnet.quiknode.pro'
```

## Project Structure

```
ubp-demo-profile/
├── index.html              # Main HTML file
├── style.css               # Styling
├── script.js               # Frontend logic (enhanced)
├── twitter-auth.js         # Twitter OAuth module
├── solana-mainnet.js       # Solana Mainnet utilities
├── backend-server.js       # Express backend
├── config.example.js       # Configuration template
├── package.json            # Dependencies
├── .env.example           # Environment variables template
└── README.md              # This file
```

## Development vs Production

### Development Mode
- Uses Devnet (no real SOL)
- Local storage for profiles
- Console logging enabled

### Production Mode
- Uses Mainnet (real SOL!)
- Backend database storage
- Error tracking and monitoring
- Premium RPC endpoints

## Troubleshooting

### Backend Not Running
If you see "Backend server not running" alerts:
```bash
npm run server
```

### Twitter OAuth Fails
- Check Twitter Developer Portal credentials
- Verify redirect URI matches exactly
- Ensure app has OAuth 2.0 enabled

### Phantom Connection Issues
- Install Phantom browser extension
- Refresh page after installation
- Check network connection

### Mainnet Transaction Fails
- Ensure sufficient SOL balance
- Check network status
- Try alternative RPC endpoint

## Next Steps

1. **Deploy Backend** - Host on Heroku, Railway, or Vercel
2. **Database Integration** - Add PostgreSQL or MongoDB
3. **On-Chain Registry** - Deploy Solana program for decentralized storage
4. **Domain Integration** - Add custom domain support
5. **Mobile Support** - Integrate Phantom Mobile wallet

## License

MIT License - Feel free to use for your projects!

## Support

For issues or questions:
- Check Twitter Developer documentation
- Review Solana documentation
- Open GitHub issue in your repository
