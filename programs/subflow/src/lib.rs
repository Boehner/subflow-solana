use anchor_lang::prelude::*;

pub mod errors;
pub mod instructions;
pub mod state;

use instructions::*;

declare_id!("SubFLoWxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx");

/// SubFlow — Decentralized Content Subscription Platform
///
/// Creators publish content behind a SOL paywall.
/// Readers pay with their wallet — no credit card, no account, no intermediary.
/// Payment is instant (400ms Solana finality), fee is ~$0.001 vs Stripe's 2.9%.
#[program]
pub mod subflow {
    use super::*;

    /// Creator registers a subscription plan with a SOL price per period
    pub fn create_plan(
        ctx: Context<CreatePlan>,
        plan_id: u64,
        title: String,
        description: String,
        content_uri: String,
        price_lamports: u64,
        period_days: u16,
        max_subscribers: u32,
    ) -> Result<()> {
        instructions::create_plan::handler(
            ctx, plan_id, title, description, content_uri,
            price_lamports, period_days, max_subscribers,
        )
    }

    /// Update plan price, title, or active status
    pub fn update_plan(
        ctx: Context<UpdatePlan>,
        title: Option<String>,
        price_lamports: Option<u64>,
        is_active: Option<bool>,
    ) -> Result<()> {
        instructions::update_plan::handler(ctx, title, price_lamports, is_active)
    }

    /// Subscriber pays SOL to gain time-gated access to content
    pub fn subscribe(ctx: Context<Subscribe>, subscriber_note: String) -> Result<()> {
        instructions::subscribe::handler(ctx, subscriber_note)
    }

    /// Renew an existing subscription (extends expiry, pays another period)
    pub fn renew_subscription(ctx: Context<RenewSubscription>) -> Result<()> {
        instructions::renew_subscription::handler(ctx)
    }

    /// Creator withdraws accumulated subscription revenue
    pub fn withdraw_revenue(ctx: Context<WithdrawRevenue>) -> Result<()> {
        instructions::withdraw_revenue::handler(ctx)
    }

    /// Check if a subscriber currently has valid access (read-only helper)
    /// Returns Ok if access is valid, error if expired/not subscribed
    pub fn verify_access(ctx: Context<VerifyAccess>) -> Result<()> {
        instructions::verify_access::handler(ctx)
    }

    /// Subscriber cancels — no refund after access period starts (policy set per plan)
    pub fn cancel_subscription(ctx: Context<CancelSubscription>) -> Result<()> {
        instructions::cancel_subscription::handler(ctx)
    }
}
