# SubFlow — Decentralized Content Subscriptions on Solana

> **TokenTon26 — Consumer Apps Track Submission**
> Bounty: $8,500 USDC ($5,500 first / $2,000 second / $1,000 third)
> Sponsor: DeAura Capital Group via Superteam
> Deadline: March 19, 2026
> Wallet: `FPRmCVAhz9eeLLAfKaangWaCuBgVmGAyYv99Yc616XdX`

---

## What Is SubFlow?

SubFlow is a **decentralized content subscription platform** built on Solana. Creators publish any content (newsletters, tutorials, research, media) behind a SOL micro-payment paywall. Readers subscribe using their Solana wallet — no credit card, no account, no waiting.

**The pitch in one sentence:** *Substack meets Solana — pay $4 in SOL to read, creator receives 100% instantly.*

---

## Consumer Problem Solved

Traditional content subscription platforms (Substack, Patreon, OnlyFans) share three structural problems:

| Problem | Traditional | SubFlow |
|---|---|---|
| **Payment friction** | Credit card required, 5-min signup | Connect wallet → click → done (10 seconds) |
| **Platform fees** | 8–30% cut + Stripe 2.9% + $0.30 | ~$0.001 flat tx fee. Creator keeps 100% |
| **Settlement** | 7–14 business days payout | Withdraw to wallet instantly, anytime |
| **Global access** | Requires bank account, KYC | Any Solana wallet, anywhere, permissionless |
| **Censorship** | Platform can suspend creators | On-chain program, no central authority |

---

## How It Works

### For Creators

1. Connect Solana wallet → Click "Create Plan"
2. Set title, description, content URL, price (SOL), period (days)
3. Published on-chain in one transaction (~$0.001)
4. Revenue accumulates in the plan PDA
5. Withdraw to wallet instantly at any time

### For Subscribers

1. Connect Solana wallet (Phantom, Solflare, Backpack)
2. Browse plans → Click "Subscribe for 0.05 SOL"
3. Sign one transaction
4. **Access granted in ~400ms** (Solana finality)
5. Content URL revealed, subscription record stored on-chain

---

## Technical Architecture

### Anchor Program (`programs/subflow/`)

Seven instructions covering the full subscription lifecycle:

| Instruction | What It Does |
|---|---|
| `create_plan` | Creator registers a subscription tier with price + period |
| `update_plan` | Modify title, price, or pause accepting new subscribers |
| `subscribe` | Subscriber pays SOL → gets time-gated access |
| `renew_subscription` | Extend access by paying another period |
| `verify_access` | On-chain gate check — returns Ok if subscription valid |
| `withdraw_revenue` | Creator claims accumulated SOL from plan PDA |
| `cancel_subscription` | Subscriber closes account (rent returned) |

### Account Design

**`SubscriptionPlan` PDA** — `seeds: [b"plan", creator_pubkey, plan_id]`
- Stores plan metadata, price, period, subscriber counts
- Holds accumulated subscription revenue (in lamports)
- Creator-controlled: has_one = creator for all mutations

**`Subscription` PDA** — `seeds: [b"subscription", subscriber_pubkey, plan_pubkey]`
- The subscriber's "access token" — expiry_at field is the gate
- `is_active(now) = expiry_at > Clock::unix_timestamp`
- Closed on cancel → rent returned to subscriber

### Revenue Flow

```
Subscriber wallet
       │
       │  price_lamports (SOL)
       ▼
  Plan PDA  ←── accumulates pending_revenue
       │
       │  withdraw_revenue instruction
       ▼
  Creator wallet  (100% of revenue, instant)
```

No intermediary. No custodian. No platform cut.

### Frontend (`app/`)

Next.js 14 app with Solana Wallet Adapter:

```
pages/
├── index.tsx          — Landing page + featured plans discovery
├── create.tsx         — Creator: publish new subscription plan
├── dashboard.tsx      — Creator: revenue, subscribers, withdraw
└── plan/[slug].tsx    — Subscriber: plan details + subscribe flow
```

---

## Key Consumer UX Design Decisions

### 1. Zero-Account Flow

Most Web3 apps still require email signup + wallet connect. SubFlow requires only wallet connect. The wallet IS the identity — subscriber's PDA stores their access record.

### 2. Instant Confirmation UI

```tsx
// Status while tx is being confirmed
"Signing transaction... ⚡"

// After 400ms Solana finality:
"🎉 Subscribed! Access granted for 30 days."
```

Users see access confirmed before they can scroll down. This is 100x faster than Stripe webhooks.

### 3. Content URI Reveal

Content URL is stored on-chain in `plan.content_uri` but only exposed in the UI after `verify_access` passes. Creators can use IPFS URIs or encrypted HTTPS links — the on-chain program is the gate.

### 4. Creator Revenue Transparency

Every plan's `pending_revenue` and `total_revenue_withdrawn` are public on-chain. Subscribers can verify creators are actually earning, not abandoned projects.

---

## Live Demo

**App:** Deploy to Vercel with `vercel --prod` from `app/`
**Program:** Deploy to Devnet with `anchor deploy --provider.cluster devnet`

```bash
# Build program
anchor build

# Run tests
anchor test

# Deploy frontend
cd app
yarn install
yarn dev  # http://localhost:3000
```

---

## Comparison: SubFlow vs. Substack

| Metric | Substack | SubFlow |
|---|---|---|
| Platform fee | 10% | 0% |
| Payment fee | 2.9% + $0.30 | ~$0.001 flat |
| Time to payout | 7–14 days | Instant |
| Global access | Credit card required | Any Solana wallet |
| Censorship | Platform can remove content | On-chain, permissionless |
| Setup time | 10 minutes (email + billing) | 30 seconds (connect wallet) |
| Subscriber identity | Email address | Wallet public key |

---

## File Structure

```
subflow-solana/
├── programs/subflow/
│   └── src/
│       ├── lib.rs                      # 7 instructions declared
│       ├── errors.rs                   # 15 typed error variants
│       ├── state/
│       │   ├── plan.rs                 # SubscriptionPlan account
│       │   └── subscription.rs        # Subscription account + helpers
│       └── instructions/
│           ├── create_plan.rs
│           ├── update_plan.rs
│           ├── subscribe.rs            # Core payment logic
│           ├── renew_subscription.rs
│           ├── withdraw_revenue.rs
│           ├── verify_access.rs
│           └── cancel_subscription.rs
├── app/
│   ├── pages/
│   │   ├── index.tsx                  # Landing + discovery
│   │   ├── create.tsx                 # Creator plan creation
│   │   ├── dashboard.tsx              # Revenue + subscriber management
│   │   └── plan/[slug].tsx            # Subscription flow
│   ├── lib/subflow.ts                 # SDK: PDAs, helpers, types
│   └── styles/globals.css             # Solana-themed UI
├── Anchor.toml
├── Cargo.toml
└── README.md
```

---

## Submission Info

- **Bounty:** [TokenTon26 — Consumer Apps Track $8,500](https://superteam.fun/earn/listing/tokenton26-consumer-apps-track-dollar8500-prize-pool/)
- **GitHub:** https://github.com/Boehner/subflow-solana
- **Wallet:** `FPRmCVAhz9eeLLAfKaangWaCuBgVmGAyYv99Yc616XdX`
- **Built on top of:** PayFlow escrow patterns (see [payflow-solana](https://github.com/Boehner/payflow-solana))
