# UBP Hub

**Universal Blockchain Protocol Hub** — The "http://" of the blockchain world.

A single-page web application that provides:

1. **UBP → Explorer Resolver**: Paste any `ubp:<chain>/<type>/<value>` link and automatically open the right blockchain explorer
2. **Explorer URL → UBP Converter**: Convert Solscan, Etherscan, BscScan, PolygonScan, or Mempool links into UBP format
3. **UBP Pay (Solana)**: Execute `ubp:sol/pay/...` payment requests via Phantom wallet

## Features

- **Clean, minimal UI** with subtle orbital animations
- **Full client-side** — no backend required
- **Solana wallet integration** with Phantom support
- **Multi-chain support**: Solana, Ethereum, Bitcoin, BNB Chain, Polygon

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- @solana/web3.js
- @solana/wallet-adapter-react

## How to Run

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Build for Production

```bash
npm run build
npm start
```

## UBP Format

### Basic Format
```
ubp:<chain>/<type>/<value>
```

### Examples
- `ubp:sol/address/ABC123...`
- `ubp:eth/tx/0x123...`
- `ubp:btc/address/bc1q...`

### Payment Format (Solana)
```
ubp:sol/pay/<recipientAddress>?amount=<decimal>&asset=SOL&memo=<optional>
```

Example:
```
ubp:sol/pay/ABC123...?amount=0.1&asset=SOL&memo=Hello
```

## License

MIT

