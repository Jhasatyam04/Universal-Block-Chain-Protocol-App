# UBP Payment System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE LAYER                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌───────────────────────────────────────────────────────────┐         │
│  │         UbpPayForm Component (React/Next.js)              │         │
│  │  - UBP input & validation                                 │         │
│  │  - Phantom wallet integration                             │         │
│  │  - Payment status display                                 │         │
│  │  - Error handling UI                                      │         │
│  └──────────────┬─────────────────────────┬──────────────────┘         │
│                 │                         │                            │
└─────────────────┼─────────────────────────┼────────────────────────────┘
                  │                         │
                  ▼                         ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         API LAYER (Next.js)                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  POST /api/payments/create     ┌──────────────────────────┐            │
│  ┌─────────────────────┐       │  Payment Database Lib    │            │
│  │ - Validate input    │       │  (lib/paymentDatabase)   │            │
│  │ - Create record     │◄──────┤                          │            │
│  │ - Return payment ID │       │  • createPayment()       │            │
│  └─────────────────────┘       │  • updatePayment()       │            │
│                                │  • getPaymentById()      │            │
│  PATCH /api/payments/[id]      │  • listPayments()        │            │
│  ┌─────────────────────┐       │  • confirmPayment()      │            │
│  │ - Update signature  │◄──────┤  • failPayment()         │            │
│  │ - Update status     │       │  • getPaymentStats()     │            │
│  │ - Set confirmed_at  │       │                          │            │
│  └─────────────────────┘       └──────────┬───────────────┘            │
│                                           │                            │
│  GET /api/payments/list                   │                            │
│  ┌─────────────────────┐                  │                            │
│  │ - Filter payments   │◄─────────────────┤                            │
│  │ - Pagination        │                  │                            │
│  │ - Return array      │                  │                            │
│  └─────────────────────┘                  │                            │
│                                           │                            │
│  GET /api/payments/stats                  │                            │
│  ┌─────────────────────┐                  │                            │
│  │ - Get aggregates    │◄─────────────────┘                            │
│  │ - Return stats      │                                               │
│  └─────────────────────┘                                               │
│                                                                         │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER (Supabase)                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────┐     │
│  │                     ubp_payments Table                        │     │
│  ├───────────────────────────────────────────────────────────────┤     │
│  │ Columns:                                                      │     │
│  │  • id (UUID, PK)                                              │     │
│  │  • sender (TEXT, indexed)        ┌──────────────────┐         │     │
│  │  • recipient (TEXT, indexed)     │    Indexes:      │         │     │
│  │  • amount (DECIMAL)              │  - sender        │         │     │
│  │  • asset (TEXT)                  │  - recipient     │         │     │
│  │  • memo (TEXT)                   │  - status        │         │     │
│  │  • transaction_signature (TEXT)  │  - created_at    │         │     │
│  │  • blockhash (TEXT)              │  - tx_signature  │         │     │
│  │  • slot (BIGINT)                 └──────────────────┘         │     │
│  │  • status (TEXT: pending/confirmed/failed)                    │     │
│  │  • error_message (TEXT)                                       │     │
│  │  • created_at (TIMESTAMPTZ)                                   │     │
│  │  • confirmed_at (TIMESTAMPTZ)                                 │     │
│  │  • ubp_string (TEXT)                                          │     │
│  │  • user_agent (TEXT)                                          │     │
│  │  • ip_address (TEXT)                                          │     │
│  └───────────────────────────────────────────────────────────────┘     │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────┐     │
│  │              get_payment_stats() Function                     │     │
│  │  Returns: total_payments, total_volume,                       │     │
│  │          successful_payments, failed_payments, pending        │     │
│  └───────────────────────────────────────────────────────────────┘     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     BLOCKCHAIN LAYER (Solana)                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────┐           │
│  │  Solana Network                                         │           │
│  │  ┌────────────────┐    ┌────────────────┐              │           │
│  │  │  Transaction   │───▶│  Confirmation  │              │           │
│  │  │  Broadcast     │    │  (confirmed)   │              │           │
│  │  └────────────────┘    └────────────────┘              │           │
│  │                                                         │           │
│  │  Returns: signature, slot, blockhash                   │           │
│  └─────────────────────────────────────────────────────────┘           │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────┐           │
│  │  Phantom Wallet                                         │           │
│  │  - Signs transaction                                    │           │
│  │  - User approval                                        │           │
│  └─────────────────────────────────────────────────────────┘           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════
                          PAYMENT FLOW SEQUENCE
═══════════════════════════════════════════════════════════════════════════

1. USER ACTION
   │
   ├─▶ Enters UBP string
   │   (ubp:sol/pay/address?amount=X&asset=SOL)
   │
   └─▶ Clicks "Send Payment"

2. FRONTEND (UbpPayForm)
   │
   ├─▶ Validates UBP format
   │
   ├─▶ POST /api/payments/create
   │   ├─ sender: walletAddress
   │   ├─ recipient: parsed from UBP
   │   ├─ amount: parsed from UBP
   │   └─ Returns: payment_id ✓
   │
   ├─▶ Builds Solana transaction
   │   ├─ SystemProgram.transfer()
   │   └─ Optional: memo instruction
   │
   └─▶ Requests Phantom signature

3. WALLET (Phantom)
   │
   ├─▶ User reviews transaction
   │
   ├─▶ User approves
   │
   └─▶ Signs & broadcasts to Solana

4. BLOCKCHAIN (Solana)
   │
   ├─▶ Receives transaction
   │
   ├─▶ Processes & confirms
   │
   └─▶ Returns: signature, slot

5. FRONTEND (Post-confirmation)
   │
   ├─▶ PATCH /api/payments/{payment_id}
   │   ├─ transaction_signature: "5X..."
   │   ├─ slot: 123456789
   │   ├─ status: "confirmed"
   │   └─ confirmed_at: NOW()
   │
   └─▶ Displays success + Solscan link

═══════════════════════════════════════════════════════════════════════════


┌─────────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW DIAGRAM                               │
└─────────────────────────────────────────────────────────────────────────┘

User Input (UBP String)
        │
        ▼
┌─────────────────┐
│  UbpPayForm     │  Parse UBP → Extract recipient, amount, memo
│  (Frontend)     │
└────────┬────────┘
         │
         ├─────────────────────┐
         │                     │
         ▼                     ▼
  ┌─────────────┐      ┌──────────────┐
  │ API: Create │      │ Build Solana │
  │   Payment   │      │ Transaction  │
  └──────┬──────┘      └──────┬───────┘
         │                     │
         ▼                     ▼
  ┌─────────────┐      ┌──────────────┐
  │  Database:  │      │   Phantom    │
  │   INSERT    │      │   Wallet     │
  │  (pending)  │      │  (Sign Tx)   │
  └─────────────┘      └──────┬───────┘
                              │
                              ▼
                       ┌──────────────┐
                       │    Solana    │
                       │   Network    │
                       │  (Confirm)   │
                       └──────┬───────┘
                              │
                              ▼
                       ┌──────────────┐
                       │ API: Update  │
                       │   Payment    │
                       └──────┬───────┘
                              │
                              ▼
                       ┌──────────────┐
                       │  Database:   │
                       │   UPDATE     │
                       │ (confirmed)  │
                       └──────────────┘


═══════════════════════════════════════════════════════════════════════════
                         STATUS TRANSITIONS
═══════════════════════════════════════════════════════════════════════════

                    ┌──────────┐
                    │ PENDING  │  ← Payment record created
                    └────┬─────┘
                         │
              ┌──────────┴──────────┐
              │                     │
              ▼                     ▼
        ┌───────────┐         ┌─────────┐
        │ CONFIRMED │         │ FAILED  │
        │  ✅       │         │  ❌     │
        └───────────┘         └─────────┘
        • tx_signature        • error_message
        • blockhash           • created_at
        • slot                • NO tx_signature
        • confirmed_at


═══════════════════════════════════════════════════════════════════════════
                       SECURITY & PERFORMANCE
═══════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────┐
│  SECURITY MEASURES                                                      │
├─────────────────────────────────────────────────────────────────────────┤
│  ✓ Service role key only server-side                                   │
│  ✓ No client-side database access                                      │
│  ✓ Input validation on API layer                                       │
│  ✓ IP address logging for audit trail                                  │
│  ✓ User agent tracking                                                 │
│  ✓ Optional RLS policies                                               │
│  ✓ Transaction signature uniqueness constraint                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  PERFORMANCE OPTIMIZATIONS                                              │
├─────────────────────────────────────────────────────────────────────────┤
│  ✓ Indexed columns: sender, recipient, status, created_at, tx_sig      │
│  ✓ Pagination support (limit/offset)                                   │
│  ✓ Aggregate function for stats (avoids repeated queries)              │
│  ✓ Efficient filtering in list endpoint                                │
│  ✓ Single database lookup by signature or ID                           │
└─────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════
                          INTEGRATION POINTS
═══════════════════════════════════════════════════════════════════════════

Frontend Components:
  • UbpPayForm.tsx → Main payment interface

Backend Libraries:
  • lib/paymentDatabase.ts → Database operations
  • lib/ubpPay.ts → UBP parsing
  • lib/supabaseServer.ts → Database client

API Routes:
  • /api/payments/create → POST new payment
  • /api/payments/[id] → GET/PATCH specific payment
  • /api/payments/list → GET filtered list
  • /api/payments/stats → GET statistics

External Services:
  • Supabase → PostgreSQL database
  • Solana → Blockchain network
  • Phantom → Wallet provider
  • Solscan → Transaction explorer


═══════════════════════════════════════════════════════════════════════════
                        MONITORING & ANALYTICS
═══════════════════════════════════════════════════════════════════════════

Database Queries Available:
  ✓ Payment history by wallet
  ✓ Success/failure rate
  ✓ Daily/weekly volume
  ✓ Top recipients
  ✓ Average payment amount
  ✓ Recent failed payments
  ✓ Pending payment count

API Endpoints for Monitoring:
  ✓ GET /api/payments/stats → Real-time statistics
  ✓ GET /api/payments/list?status=failed → Failed payments
  ✓ GET /api/payments/list?status=pending → Stuck payments


═══════════════════════════════════════════════════════════════════════════

System is ready for production deployment! 🚀
```
