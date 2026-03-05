use anchor_lang::prelude::*;
use crate::state::Subscription;
use crate::errors::SubFlowError;

/// Verify that a subscriber currently has valid access.
///
/// This instruction is the on-chain "gate check". Frontend calls this
/// before serving gated content. Can also be called by other programs
/// via CPI to gate access to any on-chain action.
///
/// Usage pattern:
///   1. Frontend fetches subscription PDA
///   2. Checks expiry_at > Date.now() / 1000
///   3. If valid: reveal content URL / decrypt IPFS content
///   4. If invalid: show "Subscribe to access" CTA
#[derive(Accounts)]
pub struct VerifyAccess<'info> {
    #[account(
        constraint = subscription.subscriber == subscriber.key() @ SubFlowError::UnauthorizedSubscriber
    )]
    pub subscription: Account<'info, Subscription>,

    pub subscriber: Signer<'info>,
}

pub fn handler(ctx: Context<VerifyAccess>) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let subscription = &ctx.accounts.subscription;

    require!(subscription.is_active(now), SubFlowError::SubscriptionExpired);

    msg!(
        "Access valid. Expiry: {}. Seconds remaining: {}",
        subscription.expiry_at,
        subscription.seconds_remaining(now)
    );

    Ok(())
}
