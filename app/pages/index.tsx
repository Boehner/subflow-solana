import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";

// Mock featured plans for the landing page demo
const FEATURED_PLANS = [
  {
    id: "plan-001",
    creator: "CryptoAlpha.sol",
    title: "Weekly Alpha Newsletter",
    description: "On-chain signals, wallet tracking, and trade setups. Used by 500+ DeFi traders.",
    price: "0.05 SOL",
    priceUsd: "~$7.50",
    period: "30 days",
    subscribers: 487,
    slug: "crypto-alpha",
  },
  {
    id: "plan-002",
    creator: "SolanaDevs.sol",
    title: "Solana Dev Tutorials",
    description: "Weekly deep-dives into Anchor, SPL tokens, and on-chain program design.",
    price: "0.1 SOL",
    priceUsd: "~$15",
    period: "30 days",
    subscribers: 312,
    slug: "solana-devs",
  },
  {
    id: "plan-003",
    creator: "NFTInsider.sol",
    title: "NFT Alpha Access",
    description: "Early mints, wallet analysis, and project due diligence before public launch.",
    price: "0.08 SOL",
    priceUsd: "~$12",
    period: "30 days",
    subscribers: 1204,
    slug: "nft-insider",
  },
];

const Home: NextPage = () => {
  const { connected, publicKey } = useWallet();

  return (
    <>
      <Head>
        <title>SubFlow — Pay with SOL, Get Access Instantly</title>
        <meta name="description" content="Decentralized content subscriptions on Solana. No credit card. No account. Connect wallet, pay SOL, get instant access." />
      </Head>

      <div className="min-h-screen">
        {/* Nav */}
        <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <span className="text-xl font-bold">SubFlow</span>
            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">Solana</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/create" className="text-white/70 hover:text-white text-sm transition-colors">
              Create Plan
            </Link>
            {connected && (
              <Link href="/dashboard" className="text-white/70 hover:text-white text-sm transition-colors">
                Dashboard
              </Link>
            )}
            <WalletMultiButton className="!bg-purple-600 !rounded-xl" />
          </div>
        </nav>

        {/* Hero */}
        <div className="max-w-6xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 text-purple-300 px-4 py-2 rounded-full text-sm mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Powered by Solana — 400ms finality, $0.001 fees
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Subscribe with{" "}
            <span className="bg-gradient-to-r from-purple-400 to-green-400 bg-clip-text text-transparent">
              one click
            </span>
          </h1>

          <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
            No credit card. No account creation. No waiting.
            Connect your Solana wallet, pay in SOL, get instant access to premium content.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="#plans">
              <button className="btn-solana text-lg px-8 py-4">
                Browse Plans ↓
              </button>
            </Link>
            <Link href="/create">
              <button className="glass-card text-white font-bold text-lg px-8 py-4 hover:bg-white/10 transition-colors rounded-xl">
                Create Your Plan
              </button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mb-20">
            <div className="glass-card p-4 text-center">
              <div className="text-3xl font-black accent-green">2,003</div>
              <div className="text-white/50 text-sm">Active Subscribers</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-3xl font-black accent-purple">47</div>
              <div className="text-white/50 text-sm">Active Plans</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-3xl font-black text-yellow-400">$0.001</div>
              <div className="text-white/50 text-sm">Avg Tx Fee</div>
            </div>
          </div>
        </div>

        {/* Why SubFlow */}
        <div className="max-w-6xl mx-auto px-6 pb-16">
          <h2 className="text-3xl font-bold text-center mb-4">Why SubFlow?</h2>
          <p className="text-white/50 text-center mb-12">
            Traditional subscription platforms take 3–30% in fees and require credit cards.
            SubFlow uses Solana to make payments instant, cheap, and global.
          </p>
          <div className="grid md:grid-cols-3 gap-6 mb-20">
            {[
              {
                icon: "⚡",
                title: "Instant Access",
                desc: "Solana confirms in 400ms. Subscribe and read immediately — no waiting for payment processing.",
              },
              {
                icon: "💸",
                title: "Near-Zero Fees",
                desc: "Pay ~$0.001 in transaction fees vs Stripe's 2.9% + $0.30. Creators keep 99.9% of revenue.",
              },
              {
                icon: "🌍",
                title: "Global & Permissionless",
                desc: "Anyone with a Solana wallet can subscribe. No bank account, no KYC, no geo-restrictions.",
              },
            ].map((item) => (
              <div key={item.title} className="glass-card p-6">
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-white/60">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Plans */}
        <div id="plans" className="max-w-6xl mx-auto px-6 pb-20">
          <h2 className="text-3xl font-bold mb-2">Featured Plans</h2>
          <p className="text-white/50 mb-8">Pay with SOL. Access instantly.</p>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURED_PLANS.map((plan) => (
              <div key={plan.id} className="glass-card plan-card p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-purple-300 font-medium">{plan.creator}</span>
                  <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                    {plan.subscribers} subscribers
                  </span>
                </div>

                <h3 className="text-xl font-bold mb-2">{plan.title}</h3>
                <p className="text-white/60 text-sm flex-grow mb-6">{plan.description}</p>

                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-2xl font-black accent-green">{plan.price}</div>
                      <div className="text-white/40 text-xs">{plan.priceUsd} · {plan.period}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-white/40 text-xs">Per period</div>
                    </div>
                  </div>

                  <Link href={`/plan/${plan.slug}`}>
                    <button className="btn-solana w-full">
                      {connected ? "Subscribe Now →" : "Connect Wallet to Subscribe"}
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div className="max-w-4xl mx-auto px-6 pb-20 text-center">
          <h2 className="text-3xl font-bold mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "1", title: "Connect Wallet", desc: "Phantom, Solflare, or Backpack" },
              { step: "2", title: "Choose a Plan", desc: "Browse or discover creators" },
              { step: "3", title: "Pay in SOL", desc: "Sign a single transaction" },
              { step: "4", title: "Instant Access", desc: "Content unlocked in 400ms" },
            ].map((s) => (
              <div key={s.step} className="glass-card p-5">
                <div className="w-10 h-10 rounded-full bg-purple-600/50 flex items-center justify-center text-lg font-bold mx-auto mb-3">
                  {s.step}
                </div>
                <h4 className="font-bold mb-1">{s.title}</h4>
                <p className="text-white/50 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/10 py-8 text-center text-white/40 text-sm">
          <p>SubFlow — Built on Solana · Open Source · <a href="https://github.com/Boehner/subflow-solana" className="text-purple-400 hover:text-purple-300">GitHub</a></p>
        </footer>
      </div>
    </>
  );
};

export default Home;
