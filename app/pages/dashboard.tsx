import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

// Mock data — in production, fetched from on-chain PDAs
const MOCK_CREATOR_PLANS = [
  {
    title: "Weekly Alpha Newsletter",
    activeSubscribers: 487,
    pendingRevenueSol: "2.435",
    totalRevenueSol: "12.850",
    periodDays: 30,
    priceSol: "0.05",
    isActive: true,
  },
];

const MOCK_MY_SUBSCRIPTIONS = [
  {
    title: "Solana Dev Tutorials",
    creator: "SolanaDevs.sol",
    expiresAt: "Apr 5, 2026",
    daysRemaining: 31,
    priceSol: "0.1",
    isActive: true,
  },
];

const Dashboard: NextPage = () => {
  const { connected, publicKey } = useWallet();

  if (!connected) {
    return (
      <>
        <Head><title>Dashboard — SubFlow</title></Head>
        <div className="min-h-screen flex items-center justify-center">
          <div className="glass-card p-10 text-center max-w-md">
            <div className="text-5xl mb-4">🔐</div>
            <h2 className="text-2xl font-bold mb-2">Connect to View Dashboard</h2>
            <p className="text-white/50 mb-6">See your plans, subscribers, and revenue.</p>
            <WalletMultiButton className="!bg-purple-600 !rounded-xl" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head><title>Dashboard — SubFlow</title></Head>
      <div className="min-h-screen">
        <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            <span className="text-xl font-bold">SubFlow</span>
          </Link>
          <WalletMultiButton className="!bg-purple-600 !rounded-xl" />
        </nav>

        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-black">Dashboard</h1>
              <p className="text-white/40 text-sm mt-1">{publicKey?.toString().slice(0, 16)}...</p>
            </div>
            <Link href="/create">
              <button className="btn-solana">+ New Plan</button>
            </Link>
          </div>

          {/* Creator Section */}
          <section className="mb-10">
            <h2 className="text-xl font-bold mb-4">My Plans (Creator)</h2>

            {MOCK_CREATOR_PLANS.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <p className="text-white/50 mb-4">No plans yet. Create your first plan to start earning.</p>
                <Link href="/create"><button className="btn-solana">Create Plan</button></Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {MOCK_CREATOR_PLANS.map((plan, i) => (
                  <div key={i} className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold">{plan.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${plan.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                        {plan.isActive ? "Active" : "Paused"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-white/5 rounded-lg p-3">
                        <div className="text-2xl font-black accent-green">{plan.activeSubscribers}</div>
                        <div className="text-white/40 text-xs">Active Subscribers</div>
                      </div>
                      <div className="bg-white/5 rounded-lg p-3">
                        <div className="text-2xl font-black accent-purple">{plan.pendingRevenueSol} SOL</div>
                        <div className="text-white/40 text-xs">Pending Revenue</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-white/40 mb-4">
                      <span>Total earned: {plan.totalRevenueSol} SOL</span>
                      <span>{plan.priceSol} SOL / {plan.periodDays}d</span>
                    </div>

                    <button
                      className="btn-solana w-full"
                      onClick={() => alert("In production: calls withdraw_revenue instruction")}
                    >
                      Withdraw {plan.pendingRevenueSol} SOL ⚡
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Subscriber Section */}
          <section>
            <h2 className="text-xl font-bold mb-4">My Subscriptions</h2>

            {MOCK_MY_SUBSCRIPTIONS.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <p className="text-white/50 mb-4">No active subscriptions.</p>
                <Link href="/#plans"><button className="btn-solana">Browse Plans</button></Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {MOCK_MY_SUBSCRIPTIONS.map((sub, i) => (
                  <div key={i} className="glass-card p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold">{sub.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${sub.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                        {sub.isActive ? "Active" : "Expired"}
                      </span>
                    </div>
                    <p className="text-white/40 text-sm mb-3">by {sub.creator}</p>
                    <div className="bg-white/5 rounded-lg p-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/50">Expires</span>
                        <span className="font-medium">{sub.expiresAt}</span>
                      </div>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-white/50">Days remaining</span>
                        <span className="accent-green font-bold">{sub.daysRemaining} days</span>
                      </div>
                    </div>
                    <button
                      className="w-full glass-card py-2 text-sm text-white/70 hover:text-white transition-colors rounded-xl"
                      onClick={() => alert("In production: calls renew_subscription instruction")}
                    >
                      Renew — {sub.priceSol} SOL
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
