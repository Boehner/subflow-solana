use anchor_lang::prelude::*;
use crate::state::{SubscriptionPlan, Subscription};
use crate::errors::SubFlowError;

/// Subscriber cancels their subscription.
///
/// Per SubFlow policy: no refund after access period has started.
/// Cancellation removes the on-chain record and decrements active_subscribers.
/// The subscriber loses remaining access immediately on cancellation.
///
/// Creators can offer refunds separately via direct SOL transfer if they choose.
#[derive(Accounts)]
pub struct CancelSubscription<'info> {
    #[account(
        mut,
        has_one = subscriber @ SubFlowError::UnauthorizedSubscriber,
        has_one = plan @ SubFlowError::PlanInactive,
        close = subscriber  // Rent returned to subscriber on close
    )]
    pub subscription: Account<'info, Subscription>,

    #[account(mut)]
    pub plan: Account<'info, SubscriptionPlan>,

    #[account(mut)]
    pub subscriber: Signer<'info>,
}

pub fn handler(ctx: Context<CancelSubscription>) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let plan = &mut ctx.accounts.plan;

    // Decrement active subscriber count if subscription was still active
    if ctx.accounts.subscription.expiry_at > now {
        plan.active_subscribers = plan.active_subscribers.saturating_sub(1);
    }
    plan.updated_at = now;

    // Account is closed via `close = subscriber` constraint above
    // Rent lamports are returned to the subscriber

    Ok(())
}
