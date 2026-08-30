# UBP — Universal Blockchain Protocol

**Version:** 1.0  
**License:** MIT  
**Status:** Active Development

---

## Abstract

The Universal Blockchain Protocol (UBP) is a simple, human-readable, chain-agnostic link format designed to unify blockchain navigation and interaction across all blockchain networks. UBP creates a universal standard for referencing transactions, wallet addresses, tokens, blocks, NFTs, and future blockchain entities, eliminating the fragmentation and confusion that currently exists across different blockchain ecosystems.

---

## 1. Introduction

### 1.1 The Problem

The blockchain ecosystem has grown exponentially, with hundreds of active networks, each with its own conventions, formats, and tools. This fragmentation creates significant challenges:

- **Inconsistent Formats**: Bitcoin uses `bc1q...` addresses, Ethereum uses `0x...`, Solana uses base58-encoded addresses. Each format is unique and incompatible.
- **Explorer Fragmentation**: Each chain has its own explorer (Solscan, Etherscan, BscScan, etc.) with different URL structures and conventions.
- **User Confusion**: Users must understand multiple formats, increasing the risk of errors when copying addresses or sharing transaction links.
- **Developer Friction**: Building cross-chain applications requires handling dozens of different formats and conventions.
- **Sharing Complexity**: Sharing blockchain references across platforms, messaging apps, or documentation requires format conversion or manual explanation.

### 1.2 The Solution

UBP provides a single, universal format that works across all blockchains:

```
ubp:<chain>/<type>/<value>
```

This simple structure eliminates format confusion, enables universal resolvers, and creates a foundation for true cross-chain interoperability.

---

## 2. What is UBP?

### 2.1 Core Definition

UBP (Universal Blockchain Protocol) is a standardized link notation system that provides a unified way to reference blockchain entities across all networks. It consists of four components:

1. **Universal Prefix**: `ubp:` - Identifies this as a UBP link
2. **Chain Identifier**: The blockchain network (e.g., `sol`, `eth`, `btc`)
3. **Type Identifier**: The entity type (e.g., `address`, `tx`, `token`, `nft`)
4. **Value**: The chain-specific identifier (address, transaction hash, token mint, etc.)

### 2.2 Basic Format

```
ubp:<chain>/<type>/<value>
```

### 2.3 Examples

**Addresses:**
- `ubp:sol/address/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM`
- `ubp:eth/address/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb`
- `ubp:btc/address/bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh`

**Transactions:**
- `ubp:sol/tx/5VERv8NMvzbJMEkV8xnrqk3wXWWMDvsXSQmas3irAHsHdKxaBSAMxUssHZ00rZ52afhpCT4CGp93vKTbyScvMCZ`
- `ubp:eth/tx/0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef`
- `ubp:btc/tx/f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16`

**Tokens:**
- `ubp:sol/token/So11111111111111111111111111111111111111112`
- `ubp:eth/token/0xdAC17F958D2ee523a2206206994597C13D831ec7`
- `ubp:bnb/token/0x2170Ed0880ac9A755fd29B2688956BD959F933F8`

**Blocks:**
- `ubp:sol/block/12345678`
- `ubp:eth/block/18500000`
- `ubp:btc/block/00000000000000000007878ec04bb2b2e12317804810f4c26033585b3f81ffaa`

---

## 3. Technical Specification

### 3.1 Syntax Rules

1. **Prefix**: Must be exactly `ubp:` (case-sensitive)
2. **Chain**: Lowercase alphanumeric string (e.g., `sol`, `eth`, `btc`, `bnb`, `matic`)
3. **Type**: Lowercase alphanumeric string (e.g., `address`, `tx`, `token`, `nft`, `block`)
4. **Value**: Chain-specific identifier, may contain slashes for hierarchical structures
5. **Query Parameters**: Optional, using standard URL query syntax (e.g., `?network=mainnet`)

### 3.2 Extended Format

For advanced use cases, UBP supports query parameters:

```
ubp:<chain>/<type>/<value>?param1=value1&param2=value2
```

**Example:**
- `ubp:sol/pay/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM?amount=0.1&asset=SOL&memo=Payment`
- `ubp:eth/tx/0x123...?network=mainnet`

### 3.3 Chain Identifiers

Standard chain identifiers (non-exhaustive):

- `sol` - Solana
- `eth` - Ethereum
- `btc` - Bitcoin
- `bnb` - Binance Smart Chain (BSC)
- `matic` - Polygon
- `avax` - Avalanche
- `ftm` - Fantom
- `arb` - Arbitrum
- `op` - Optimism
- `ton` - The Open Network
- `cosmos` - Cosmos Hub
- `atom` - Cosmos (ATOM)

### 3.4 Type Identifiers

Standard type identifiers:

- `address` - Wallet or contract address
- `tx` - Transaction (also `transaction`)
- `token` - Token contract or mint address
- `nft` - NFT collection or individual NFT
- `block` - Block number or hash
- `pay` - Payment request (with query parameters)
- `contract` - Smart contract address
- `account` - Account identifier (chain-specific)

### 3.5 Value Encoding

Values are encoded according to each chain's native format:

- **Solana**: Base58-encoded addresses and signatures
- **Ethereum/EVM**: Hex-encoded addresses (0x-prefixed) and hashes
- **Bitcoin**: Base58 or Bech32 addresses, hex-encoded transaction hashes
- **Other chains**: Native encoding formats

No additional encoding is applied by UBP; it preserves the native format.

---

## 4. Why UBP Matters

### 4.1 Cross-Chain Simplicity

**Before UBP:**
- Users need to know: `0x742d35...` is Ethereum, `9WzDXw...` is Solana, `bc1qxy...` is Bitcoin
- Developers must implement format detection for each chain
- Tools require separate handling for each blockchain

**With UBP:**
- All addresses follow the same pattern: `ubp:<chain>/address/<value>`
- Universal parsing: one parser handles all chains
- Consistent tooling across all blockchains

### 4.2 Reduced User Errors

**Problem**: Users frequently send tokens to addresses on the wrong chain, resulting in permanent loss.

**Solution**: UBP makes the chain explicit:
- `ubp:sol/address/...` - Clearly Solana
- `ubp:eth/address/...` - Clearly Ethereum
- Wallets and tools can validate chain compatibility before transactions

### 4.3 Copy-Paste Friendly

**Before**: Sharing blockchain references requires:
- Explaining which chain
- Providing explorer links
- Manual format conversion

**With UBP**: 
- Single format works everywhere
- Universal resolvers convert to appropriate explorer URLs
- Works in messaging apps, documentation, QR codes

### 4.4 Developer Benefits

1. **Single Parser**: One UBP parser handles all chains
2. **Type Safety**: Explicit type information (`address`, `tx`, `token`)
3. **Extensibility**: Easy to add new chains and types
4. **Standardization**: Consistent API across all blockchain integrations

### 4.5 Ecosystem Benefits

- **Interoperability**: Enables true cross-chain tooling
- **Reduced Fragmentation**: One standard instead of hundreds
- **Future-Proof**: Easy to add new chains and entity types
- **Adoption Path**: Can be integrated incrementally without breaking existing systems

---

## 5. UBP Resolvers

### 5.1 What is a Resolver?

A UBP resolver is a service or tool that converts UBP links into actionable URLs or data. Resolvers bridge the gap between the universal UBP format and chain-specific tools.

### 5.2 Resolver Types

**1. Explorer Resolvers**
Convert UBP links to explorer URLs:
- `ubp:sol/address/ABC...` → `https://solscan.io/address/ABC...`
- `ubp:eth/tx/0x123...` → `https://etherscan.io/tx/0x123...`
- `ubp:btc/address/bc1q...` → `https://mempool.space/address/bc1q...`

**2. Wallet Resolvers**
Enable wallets to handle UBP links:
- User pastes `ubp:sol/address/...` → Wallet opens send dialog
- User clicks `ubp:sol/pay/...?amount=0.1` → Wallet prepares payment

**3. API Resolvers**
Backend services that resolve UBP to chain data:
- `GET /api/resolve?ubp=ubp:sol/tx/...` → Returns transaction data
- Enables programmatic access to any blockchain entity

**4. Browser Extensions**
Automatically detect and resolve UBP links in web pages:
- Click any UBP link → Opens appropriate explorer
- Hover over UBP link → Shows preview

### 5.3 Resolver Implementation

Resolvers follow a simple pattern:

1. **Parse UBP**: Extract chain, type, and value
2. **Validate**: Ensure chain and type are supported
3. **Transform**: Convert to chain-specific format
4. **Resolve**: Generate explorer URL, wallet action, or API response

### 5.4 Resolver Registry

A community-maintained registry maps:
- Chain identifiers to their native formats
- Type identifiers to their meanings
- Resolver endpoints for each chain/type combination

---

## 6. Use Cases

### 6.1 Multi-Chain Wallets

**Problem**: Wallets must support dozens of address formats and detection logic.

**Solution**: Wallets accept UBP addresses directly:
- User pastes `ubp:eth/address/0x...` → Wallet knows it's Ethereum
- User pastes `ubp:sol/address/...` → Wallet knows it's Solana
- No format detection needed

### 6.2 Token Explorers

**Problem**: Each chain has different token formats and explorers.

**Solution**: Universal token links:
- `ubp:sol/token/...` → Opens Solscan token page
- `ubp:eth/token/...` → Opens Etherscan token page
- Same format, different resolvers

### 6.3 NFT Verification

**Problem**: Verifying NFTs requires knowing the chain and format.

**Solution**: Universal NFT links:
- `ubp:sol/nft/ABC...` → Solana NFT
- `ubp:eth/nft/0x...` → Ethereum NFT
- Verification tools work across all chains

### 6.4 Messaging Apps

**Problem**: Sharing blockchain references in chat requires explanation.

**Solution**: UBP links are self-explanatory:
- `ubp:sol/tx/...` - Clearly a Solana transaction
- Recipients can click to view in their preferred explorer
- Works in Discord, Telegram, Twitter, etc.

### 6.5 Payment Systems

**Problem**: Payment links are chain-specific and complex.

**Solution**: Universal payment format:
- `ubp:sol/pay/ADDRESS?amount=0.1&asset=SOL&memo=Invoice123`
- Works across wallets and payment processors
- Future: Cross-chain payments using UBP

### 6.6 Analytics Dashboards

**Problem**: Dashboards must handle multiple chain formats.

**Solution**: Single UBP format:
- All addresses stored as UBP
- Single query interface
- Universal analytics across chains

### 6.7 Cross-Chain Identity

**Problem**: Users have different addresses on each chain.

**Solution**: UBP enables unified identity:
- `ubp:sol/address/...` - Solana identity
- `ubp:eth/address/...` - Ethereum identity
- `ubp:btc/address/...` - Bitcoin identity
- All linked under one UBP namespace

---

## 7. UBP Pay: Payment Protocol

### 7.1 Overview

UBP Pay extends the UBP format to support payment requests, enabling universal payment links that work across wallets and chains.

### 7.2 Payment Format

```
ubp:<chain>/pay/<recipientAddress>?amount=<decimal>&asset=<symbol>&memo=<optional>
```

### 7.3 Parameters

- **recipientAddress**: The payment recipient's address
- **amount**: Payment amount (decimal number)
- **asset**: Asset symbol (e.g., `SOL`, `ETH`, `USDC`)
- **memo**: Optional payment memo or invoice ID

### 7.4 Examples

**Solana Payment:**
```
ubp:sol/pay/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM?amount=0.5&asset=SOL&memo=Invoice-123
```

**Ethereum Payment (Future):**
```
ubp:eth/pay/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb?amount=0.1&asset=ETH
```

### 7.5 Payment Flow

1. **Generation**: Payment processor creates UBP Pay link
2. **Sharing**: Link shared via QR code, email, messaging
3. **Recognition**: Wallet detects UBP Pay format
4. **Parsing**: Wallet extracts recipient, amount, asset
5. **Confirmation**: User reviews and confirms payment
6. **Execution**: Wallet sends transaction
7. **Verification**: Transaction hash returned as UBP link

### 7.6 Cross-Chain Vision

Future implementation will enable:
- Sending SOL to Bitcoin addresses (via bridges)
- Sending ETH to Solana addresses
- Universal payment routing across all chains
- Single payment link format for all blockchains

---

## 8. Implementation Details

### 8.1 Parsing

UBP parsing follows these steps:

1. **Prefix Check**: Verify `ubp:` prefix
2. **Split**: Separate chain, type, and value
3. **Validation**: Check chain and type against registry
4. **Value Extraction**: Extract value (may contain slashes)
5. **Query Parsing**: Parse optional query parameters

### 8.2 Validation

Each chain validates its own value format:

- **Solana**: Base58 validation for addresses
- **Ethereum**: Hex validation (0x-prefixed, 40-42 chars)
- **Bitcoin**: Base58 or Bech32 validation
- **Other chains**: Native format validation

### 8.3 Error Handling

Invalid UBP links should:
- Return clear error messages
- Indicate which component is invalid
- Suggest corrections when possible

### 8.4 Extensibility

UBP is designed for extension:

- **New Chains**: Add to chain registry
- **New Types**: Add to type registry
- **New Parameters**: Extend query syntax
- **New Features**: Version through query parameters

---

## 9. Benefits by Stakeholder

### 9.1 For Users

- **Simplicity**: One format to learn
- **Safety**: Explicit chain identification reduces errors
- **Convenience**: Works everywhere, no conversion needed
- **Clarity**: Self-documenting format

### 9.2 For Developers

- **Standardization**: One format for all chains
- **Reduced Complexity**: Single parser instead of dozens
- **Type Safety**: Explicit type information
- **Extensibility**: Easy to add new chains/types
- **Future-Proof**: Designed for growth

### 9.3 For Wallets

- **Universal Support**: Handle all chains with one format
- **Better UX**: Clear chain identification
- **Payment Links**: Native UBP Pay support
- **Reduced Errors**: Format validation prevents mistakes

### 9.4 For Explorers

- **Universal Links**: Accept UBP links from any source
- **Cross-Chain**: Support multiple chains with one format
- **Integration**: Easy integration with wallets and tools
- **SEO**: UBP links improve discoverability

### 9.5 For the Ecosystem

- **Interoperability**: Enables true cross-chain tools
- **Reduced Fragmentation**: One standard instead of hundreds
- **Innovation**: Foundation for new cross-chain applications
- **Adoption**: Easy incremental adoption

---

## 10. Roadmap

### 10.1 Version 1.0 (Current)

- ✅ Core UBP format specification
- ✅ Basic chain support (Solana, Ethereum, Bitcoin, BSC)
- ✅ Type support (address, tx, token, block)
- ✅ UBP Pay for Solana
- ✅ Explorer URL to UBP conversion
- ✅ UBP to Explorer URL resolution
- ✅ Web-based resolver implementation

### 10.2 Version 1.1 (Near-term)

- 🔄 Browser extension resolver
- 🔄 Wallet integrations (Phantom, MetaMask, etc.)
- 🔄 API resolver service
- 🔄 Expanded chain support (Polygon, Avalanche, etc.)
- 🔄 NFT type support
- 🔄 Contract type support

### 10.3 Version 2.0 (Medium-term)

- 📋 Cross-chain payment routing
- 📋 UBP Pay for all major chains
- 📋 Advanced metadata support
- 📋 Query parameter extensions
- 📋 Resolver registry API
- 📋 Developer SDKs

### 10.4 Version 3.0 (Long-term)

- 🔮 Cross-chain identity system
- 🔮 Universal asset references
- 🔮 Smart contract function calls via UBP
- 🔮 Decentralized resolver network
- 🔮 UBP-based cross-chain protocols

---

## 11. Adoption Strategy

### 11.1 Incremental Adoption

UBP is designed for incremental adoption:

1. **Phase 1**: Tools accept UBP alongside native formats
2. **Phase 2**: Tools prefer UBP but support both
3. **Phase 3**: UBP becomes the standard, native formats deprecated

### 11.2 Integration Points

- **Wallets**: Add UBP link recognition
- **Explorers**: Accept UBP links in search
- **Messaging Apps**: Auto-link UBP references
- **Payment Processors**: Generate UBP Pay links
- **Developer Tools**: UBP SDKs and libraries

### 11.3 Community Building

- Open-source specification
- Community-maintained chain registry
- Developer documentation and examples
- Integration guides for common tools
- Community resolver implementations

---

## 12. Technical Considerations

### 12.1 Case Sensitivity

- Prefix `ubp:` is case-sensitive (must be lowercase)
- Chain identifiers are lowercase
- Type identifiers are lowercase
- Values preserve native case (addresses may be case-sensitive)

### 12.2 Special Characters

- Slashes (`/`) separate components
- Colons (`:`) separate prefix from chain
- Question marks (`?`) introduce query parameters
- Ampersands (`&`) separate query parameters
- Values may contain slashes for hierarchical structures

### 12.3 Encoding

- No URL encoding required for standard UBP links
- Query parameter values should be URL-encoded
- Values preserve native encoding (base58, hex, etc.)

### 12.4 Length Considerations

- UBP links can be long (especially for Solana addresses)
- Consider shortening services for display
- Full UBP links should always be preserved in data storage

---

## 13. Security Considerations

### 13.1 Validation

- Always validate chain and type before processing
- Validate value format according to chain rules
- Reject malformed UBP links

### 13.2 Phishing Prevention

- UBP format doesn't prevent phishing
- Users should verify chain and address
- Wallets should display clear chain information
- Resolvers should use trusted explorer URLs

### 13.3 Privacy

- UBP links are public identifiers
- No additional privacy beyond native blockchain privacy
- Query parameters may contain sensitive data (use HTTPS)

---

## 14. Comparison with Alternatives

### 14.1 vs. Native Formats

**Native Formats:**
- ✅ Already in use
- ❌ Inconsistent across chains
- ❌ Require format detection
- ❌ No type information

**UBP:**
- ✅ Consistent format
- ✅ Explicit chain and type
- ✅ Universal parsing
- ❌ Requires adoption

### 14.2 vs. ENS/Domains

**ENS/Domains:**
- ✅ Human-readable
- ✅ Single identifier
- ❌ Chain-specific
- ❌ Requires registration

**UBP:**
- ✅ Works immediately
- ✅ All chains supported
- ✅ No registration needed
- ❌ Less human-readable

### 14.3 vs. QR Codes

**QR Codes:**
- ✅ Easy to scan
- ❌ Requires QR code generation
- ❌ Format depends on wallet

**UBP:**
- ✅ Works in text
- ✅ Universal format
- ✅ Can be encoded in QR codes
- ✅ More flexible

---

## 15. Examples and Use Cases

### 15.1 Sharing a Transaction

**Before:**
```
Check out this transaction: 5VERv8NMvzbJMEkV8xnrqk3wXWWMDvsXSQmas3irAHsHdKxaBSAMxUssHZ00rZ52afhpCT4CGp93vKTbyScvMCZ
(It's on Solana, view it on Solscan)
```

**With UBP:**
```
Check out this transaction: ubp:sol/tx/5VERv8NMvzbJMEkV8xnrqk3wXWWMDvsXSQmas3irAHsHdKxaBSAMxUssHZ00rZ52afhpCT4CGp93vKTbyScvMCZ
```

### 15.2 Payment Request

**Before:**
```
Send 0.5 SOL to: 9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM
```

**With UBP Pay:**
```
ubp:sol/pay/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM?amount=0.5&asset=SOL&memo=Invoice-123
```

### 15.3 Multi-Chain Portfolio

**Before:**
```
Solana: 9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM
Ethereum: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
Bitcoin: bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
```

**With UBP:**
```
ubp:sol/address/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM
ubp:eth/address/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
ubp:btc/address/bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
```

---

## 16. Conclusion

UBP represents a fundamental step toward true blockchain interoperability. By providing a universal format for referencing blockchain entities, UBP eliminates fragmentation, reduces user errors, and enables new classes of cross-chain applications.

The protocol is simple by design, extensible by architecture, and open by philosophy. As the blockchain ecosystem continues to grow, UBP provides a foundation for unified navigation, interaction, and innovation across all networks.

### 16.1 Key Takeaways

- **Universal**: One format for all blockchains
- **Simple**: Easy to understand and implement
- **Extensible**: Designed for future growth
- **Open**: MIT licensed, community-driven
- **Practical**: Solves real problems today

### 16.2 Call to Action

We invite developers, wallets, explorers, and users to adopt UBP and help build a more unified blockchain ecosystem. Together, we can make blockchain navigation as simple as clicking a link.

---

## 17. References and Resources

### 17.1 Official Resources

- **GitHub Repository**: [Link to repository]
- **Documentation**: [Link to docs]
- **Community**: [Link to community]

### 17.2 Related Standards

- **BIP-21**: Bitcoin payment URI scheme
- **EIP-681**: Ethereum URI scheme
- **CAIP**: Chain Agnostic Improvement Proposals

### 17.3 Contributing

UBP is an open-source project. Contributions are welcome:

- Chain support implementations
- Resolver implementations
- Documentation improvements
- Integration examples
- Bug reports and feature requests

---

## 18. License

This specification is released under the MIT License. See LICENSE file for details.

---

**Document Version:** 1.0  
**Last Updated:** 2024  
**Maintainers:** UBP Community

