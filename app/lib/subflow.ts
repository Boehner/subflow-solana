import * as anchor from "@coral-xyz/anchor";
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { AnchorWallet } from "@solana/wallet-adapter-react";

export const PROGRAM_ID = new PublicKey("SubFLoWxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx");
export const NETWORK = "https://api.devnet.solana.com";

export function getConnection() {
  return new Connection(NETWORK, "confirmed");
}

export function getProgram(wallet: AnchorWallet) {
  const connection = getConnection();
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });
  // IDL would be imported here after `anchor build` generates it
  // For demo: const program = new anchor.Program(IDL, PROGRAM_ID, provider);
  return provider;
}

// ─── PDA Derivation ──────────────────────────────────────────────────────────

export function getPlanPda(creator: PublicKey, planId: number) {
  const planIdBuffer = Buffer.alloc(8);
  planIdBuffer.writeBigUInt64LE(BigInt(planId));
  return PublicKey.findProgramAddressSync(
    [Buffer.from("plan"), creator.toBuffer(), planIdBuffer],
    PROGRAM_ID
  );
}

export function getSubscriptionPda(subscriber: PublicKey, plan: PublicKey) {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("subscription"), subscriber.toBuffer(), plan.toBuffer()],
    PROGRAM_ID
  );
}

// ─── Data Types ───────────────────────────────────────────────────────────────

export interface PlanData {
  publicKey: PublicKey;
  creator: PublicKey;
  planId: number;
  title: string;
  description: string;
  contentUri: string;
  priceLamports: number;
  periodDays: number;
  maxSubscribers: number;
  activeSubscribers: number;
  totalSubscribers: number;
  pendingRevenue: number;
  isActive: boolean;
  createdAt: number;
}

export interface SubscriptionData {
  publicKey: PublicKey;
  plan: PublicKey;
  subscriber: PublicKey;
  expiryAt: number;
  periodsPaid: number;
  totalPaid: number;
  isActive: boolean;
  daysRemaining: number;
}

// ─── Utility Helpers ─────────────────────────────────────────────────────────

export function lamportsToSol(lamports: number): string {
  return (lamports / LAMPORTS_PER_SOL).toFixed(4);
}

export function lamportsToUsd(lamports: number, solPriceUsd = 150): string {
  return ((lamports / LAMPORTS_PER_SOL) * solPriceUsd).toFixed(2);
}

export function formatExpiry(unixTs: number): string {
  const date = new Date(unixTs * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function daysRemaining(expiryUnix: number): number {
  const now = Math.floor(Date.now() / 1000);
  const remaining = expiryUnix - now;
  return Math.max(0, Math.floor(remaining / 86400));
}

export function isSubscriptionActive(expiryUnix: number): boolean {
  return Math.floor(Date.now() / 1000) < expiryUnix;
}
