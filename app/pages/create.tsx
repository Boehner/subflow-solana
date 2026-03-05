import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

const Create: NextPage = () => {
  const { connected, publicKey } = useWallet();
  const { connection } = useConnection();

  const [form, setForm] = useState({
    title: "",
    description: "",
    contentUri: "",
    priceSol: "0.05",
    periodDays: "30",
    maxSubscribers: "0",
  });
  const [status, setStatus] = useState<"idle" | "creating" | "success" | "error">("idle");
  const [txSig, setTxSig] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected || !publicKey) return;

    setStatus("creating");
    try {
      // In production: call program.methods.createPlan(...).rpc()
      // For demo: simulate a transaction
      await new Promise((r) => setTimeout(r, 1500));
      setTxSig("demo_tx_" + Date.now());
      setStatus("success");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  const priceLamports = Math.round(parseFloat(form.priceSol || "0") * LAMPORTS_PER_SOL);

  return (
    <>
      <Head>
        <title>Create Subscription Plan — SubFlow</title>
      </Head>

      <div className="min-h-screen">
        <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            <span className="text-xl font-bold">SubFlow</span>
          </Link>
          <WalletMultiButton className="!bg-purple-600 !rounded-xl" />
        </nav>

        <div className="max-w-2xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-black mb-2">Create a Subscription Plan</h1>
          <p className="text-white/50 mb-8">
            Publish your content behind a SOL paywall. Your subscribers pay directly — no intermediary, instant payouts.
          </p>

          {!connected ? (
            <div className="glass-card p-10 text-center">
              <div className="text-5xl mb-4">👛</div>
              <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
              <p className="text-white/50 mb-6">You need a Solana wallet to create a subscription plan.</p>
              <WalletMultiButton className="!bg-purple-600 !rounded-xl" />
            </div>
          ) : status === "success" ? (
            <div className="glass-card p-10 text-center">
              <div className="text-5xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2 accent-green">Plan Created!</h2>
              <p className="text-white/60 mb-2">Your subscription plan is live on Solana.</p>
              <a
                href={`https://explorer.solana.com/tx/${txSig}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="text-purple-400 text-sm hover:underline block mb-6"
              >
                View transaction →
              </a>
              <Link href="/dashboard">
                <button className="btn-solana">Go to Dashboard</button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-bold text-lg">Plan Details</h2>

                <div>
                  <label className="block text-sm text-white/60 mb-1">Title *</label>
                  <input
                    type="text"
                    maxLength={100}
                    required
                    placeholder="e.g. Weekly Alpha Newsletter"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-1">Description *</label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    required
                    placeholder="What do subscribers get?"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-1">
                    Content URL or IPFS URI *{" "}
                    <span className="text-purple-400 text-xs">(shown only to subscribers)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    required
                    placeholder="https://your-content.com or ipfs://Qm..."
                    value={form.contentUri}
                    onChange={(e) => setForm({ ...form, contentUri: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="glass-card p-6 space-y-4">
                <h2 className="font-bold text-lg">Pricing</h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Price (SOL) *</label>
                    <input
                      type="number"
                      step="0.001"
                      min="0.001"
                      required
                      value={form.priceSol}
                      onChange={(e) => setForm({ ...form, priceSol: e.target.value })}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                    <p className="text-xs text-white/40 mt-1">≈ ${((parseFloat(form.priceSol || "0")) * 150).toFixed(2)} USD</p>
                  </div>

                  <div>
                    <label className="block text-sm text-white/60 mb-1">Period (days) *</label>
                    <select
                      value={form.periodDays}
                      onChange={(e) => setForm({ ...form, periodDays: e.target.value })}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="1">1 day</option>
                      <option value="7">7 days</option>
                      <option value="30">30 days</option>
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365">365 days (annual)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-1">Max Subscribers (0 = unlimited)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.maxSubscribers}
                    onChange={(e) => setForm({ ...form, maxSubscribers: e.target.value })}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Preview */}
              <div className="glass-card p-6 border border-purple-500/30">
                <h2 className="font-bold text-lg mb-4 accent-purple">Plan Preview</h2>
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold">{form.title || "Your Plan Title"}</h3>
                    <span className="text-xs text-green-400">{publicKey?.toString().slice(0, 8)}...</span>
                  </div>
                  <p className="text-white/60 text-sm mb-4">{form.description || "Your plan description..."}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-black accent-green">{form.priceSol} SOL</span>
                      <span className="text-white/40 text-sm ml-2">/ {form.periodDays} days</span>
                    </div>
                    <span className="text-xs text-white/40">{priceLamports.toLocaleString()} lamports</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={status === "creating"}
                className="btn-solana w-full text-lg py-4"
              >
                {status === "creating" ? "Creating on Solana..." : "Create Plan on Solana ⚡"}
              </button>

              <p className="text-center text-white/40 text-xs">
                Transaction fee: ~0.000005 SOL (~$0.001) · You keep 100% of subscription revenue
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default Create;
