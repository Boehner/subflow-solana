import type { NextPage, GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

// Mock plan data — in production loaded via getPlanPda + connection.getAccountInfo
const MOCK_PLANS: Record<string, any> = {
  "crypto-alpha": {
    creator: "CryptoAlpha.sol",
    creatorPublicKey: "8dHEsqiqfqTuRPpnLoJTRGzPNjvZ3YPL5YhwCLXf8tPS",
    title: "Weekly Alpha Newsletter",
    description: `Every Friday: on-chain signal analysis, whale wallet tracking, and high-confidence trade setups. 
No noise, no shilling. Pure data-driven alpha derived from on-chain activity.

**What's included:**
- 3–5 weekly trade setups with entry, TP, and SL levels
- Top 10 wallets to follow this week
- DeFi yield opportunities (>15% APY, audited protocols only)
- Solana ecosystem news that actually matters

**Subscriber count:** 487 active
**Avg return on setups:** +23% (last 90 days)`,
    priceSol: "0.05",
    priceUsd: "$7.50",
    periodDays: 30,
    activeSubscribers: 487,
    planId: 1,
  },
};

interface Props {
  slug: string;
}

const PlanPage: NextPage<Props> = ({ slug }) => {
  const { connected, publicKey } = useWallet();
  const plan = MOCK_PLANS[slug];

  const [status, setStatus] = useState<"idle" | "subscribing" | "success" | "error">("idle");
  const [txSig, setTxSig] = useState("");
  const [note, setNote] = useState("");

  if (!plan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-10 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold mb-2">Plan Not Found</h2>
          <Link href="/"><button className="btn-solana mt-4">Browse Plans</button></Link>
        </div>
      </div>
    );
  }

  const handleSubscribe = async () => {
    if (!connected || !publicKey) return;
    setStatus("subscribing");
    try {
      // Production: call program.methods.subscribe(note).accounts({...}).rpc()
      await new Promise((r) => setTimeout(r, 2000));
      setTxSig("demo_sub_" + Date.now());
      setStatus("success");
    } catch (err) {
      setStatus("error");
    }
  };

  return (
    <>
      <Head>
        <title>{plan.title} — SubFlow</title>
        <meta name="description" content={plan.description.slice(0, 150)} />
      </Head>
      <div className="min-h-screen">
        <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            <span className="text-xl font-bold">SubFlow</span>
          </Link>
          <WalletMultiButton className="!bg-purple-600 !rounded-xl" />
        </nav>

        <div className="max-w-4xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-8">
          {/* Plan Info */}
          <div className="md:col-span-2">
            <div className="text-sm text-purple-300 mb-2">by {plan.creator}</div>
            <h1 className="text-4xl font-black mb-4">{plan.title}</h1>
            <div className="flex gap-3 mb-6">
              <span className="bg-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full">
                {plan.activeSubscribers} subscribers
              </span>
              <span className="bg-purple-500/20 text-purple-300 text-xs px-3 py-1 rounded-full">
                {plan.periodDays}-day access
              </span>
            </div>

            <div className="glass-card p-6 mb-6">
              <div className="text-white/80 whitespace-pre-line text-sm leading-relaxed">
                {plan.description}
              </div>
            </div>

            {/* On-chain transparency */}
            <div className="glass-card p-5">
              <h3 className="font-bold mb-3 text-sm text-white/60 uppercase tracking-wide">
                On-Chain Transparency
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/50">Creator Wallet</span>
                  <a
                    href={`https://explorer.solana.com/address/${plan.creatorPublicKey}?cluster=devnet`}
                    target="_blank" rel="noreferrer"
                    className="text-purple-400 hover:underline font-mono text-xs"
                  >
                    {plan.creatorPublicKey.slice(0, 8)}...{plan.creatorPublicKey.slice(-6)}
                  </a>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Program</span>
                  <span className="font-mono text-xs text-white/40">SubFLoW...xxxxx</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Network</span>
                  <span className="text-white/70">Solana Devnet</span>
                </div>
              </div>
            </div>
          </div>

          {/* Subscribe Card */}
          <div className="md:col-span-1">
            <div className="glass-card p-6 sticky top-6">
              <div className="text-center mb-6">
                <div className="text-4xl font-black accent-green mb-1">{plan.priceSol} SOL</div>
                <div className="text-white/40 text-sm">{plan.priceUsd} · {plan.periodDays} days access</div>
              </div>

              {status === "success" ? (
                <div className="text-center">
                  <div className="text-4xl mb-3">🎉</div>
                  <h3 className="font-bold text-lg accent-green mb-2">Subscribed!</h3>
                  <p className="text-white/50 text-sm mb-4">Access granted for {plan.periodDays} days.</p>
                  <a
                    href={`https://explorer.solana.com/tx/${txSig}?cluster=devnet`}
                    target="_blank" rel="noreferrer"
                    className="text-purple-400 text-xs hover:underline block mb-4"
                  >
                    View on Solana Explorer →
                  </a>
                  <button
                    className="btn-solana w-full"
                    onClick={() => alert("Content unlocked: " + plan.description.slice(0, 50))}
                  >
                    View Content →
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <label className="block text-xs text-white/40 mb-1">
                      Your handle/alias (optional)
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      placeholder="@yourhandle"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  {connected ? (
                    <button
                      onClick={handleSubscribe}
                      disabled={status === "subscribing"}
                      className="btn-solana w-full mb-3"
                    >
                      {status === "subscribing" ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="animate-spin">⚡</span>
                          Signing transaction...
                        </span>
                      ) : (
                        `Subscribe for ${plan.priceSol} SOL`
                      )}
                    </button>
                  ) : (
                    <div className="mb-3">
                      <p className="text-white/50 text-xs text-center mb-2">Connect wallet to subscribe</p>
                      <WalletMultiButton className="!bg-purple-600 !rounded-xl !w-full !justify-center" />
                    </div>
                  )}

                  <div className="space-y-2 text-xs text-white/40">
                    <div className="flex items-center gap-2">
                      <span className="accent-green">✓</span>
                      Instant access — 400ms Solana finality
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="accent-green">✓</span>
                      No account needed — just your wallet
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="accent-green">✓</span>
                      ~$0.001 transaction fee
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  return { props: { slug: params?.slug || "" } };
};

export default PlanPage;
