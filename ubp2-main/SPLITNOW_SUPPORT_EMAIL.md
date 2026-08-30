# Email to SplitNOW Support

---

**To:** support@splitnow.io, partners@splitnow.io  
**Subject:** ETH Deposit Issue - Smart Contract Rejecting Direct Transfers

---

Hi SplitNOW Team,

I'm integrating your API into my cross-chain swap application and encountering an issue with **Ethereum deposits** that I need your guidance on.

## Issue Summary

When attempting to send ETH to the deposit addresses provided by your API (via `POST /orders/`), MetaMask fails with **"Transaction creation failed"** during gas estimation. This indicates that the smart contract is rejecting direct ETH transfers.

## Technical Details

- **API Key:** 3513c73e-c2a1-4bcd-85e9-19f20499750e
- **Flow:** ETH (Ethereum) → SOL (Solana)
- **Example Deposit Address:** 0xfe6935DEe1504B771c2DdA3A0215b60C41E128A2
- **Error:** Gas estimation fails, suggesting the contract doesn't have a payable receive/fallback function

## Current Implementation

Following your API documentation, I:
1. Create a quote via `POST /quotes/`
2. Create an order via `POST /orders/`
3. Attempt to send ETH to `order.depositAddress` using MetaMask's `eth_sendTransaction`

**Transaction Parameters:**
```javascript
{
  from: userWalletAddress,
  to: depositAddress,  // e.g., 0xfe6935DEe1504B771c2DdA3A0215b60C41E128A2
  value: hexValue      // e.g., 0.02 ETH in wei
}
```

This works perfectly for **SOL deposits** but fails for **ETH deposits**.

## Questions

1. **Do your ETH deposit contracts support direct ETH transfers?** Or do they require calling a specific contract function?

2. **Is there a contract ABI I should use?** If I need to call a specific function (e.g., `deposit()` or similar), please provide the ABI or method signature.

3. **Is this a known limitation?** Should I be using a different approach for Ethereum deposits?

4. **Alternative solution?** Is there a recommended way to handle ETH → SOL swaps through your API?

## Workaround Needed

For now, I've disabled ETH → SOL swaps in my app. SOL → ETH works perfectly, but I'd like to support both directions for my users.

## Integration Info

- **SDK:** splitnow npm package (TypeScript SDK)
- **Environment:** Next.js 14.2.5, MetaMask integration
- **Network:** Ethereum Mainnet (chainId: 1)

Please let me know the proper way to deposit ETH to your smart contracts. Happy to jump on a call if that's easier.

Thanks for your help!

Best regards,
Aditya Mishra

---

**Additional Context:**
- Your SOL deposits work flawlessly
- I'm using your API in production for cross-chain swaps
- Would appreciate documentation on ETH contract interaction if available
