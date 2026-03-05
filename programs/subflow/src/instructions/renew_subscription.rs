use anchor_lang::prelude::*;
use anchor_lang::system_program;
use crate::state::{SubscriptionPlan, Subscription};
use crate::errors::SubFlowError;

#[derive(Accounts)]
pub struct RenewSubscription<'info> {
    #[account(
        mut,
        has_one = subscriber @ SubFlowError::UnauthorizedSubscriber,
        has_one = plan @ SubFlowError::PlanInactive,
    )]
    pub subscription: Account<'info, Subscription>,

    #[account(
        mut,
        constraint = plan.is_active @ SubFlowError::PlanInactive
    )]
    pub plan: Account<'info, SubscriptionPlan>,

    #[account(mut)]
    pub subscriber: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<RenewSubscription>) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let plan = &mut ctx.accounts.plan;
    let subscription = &mut ctx.accounts.subscription;

    // Extend from current expiry (or now if already expired)
    let base = subscription.expiry_at.max(now);
    let period_secs = (plan.period_days as i64)
        .checked_mul(86_400)
        .ok_or(SubFlowError::ArithmeticOverflow)?;
    let new_expiry = base
        .checked_add(period_secs)
        .ok_or(SubFlowError::ArithmeticOverflow)?;

    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.subscriber.to_account_info(),
                to: plan.to_account_info(),
            },
        ),
        plan.price_lamports,
    )?;

    // Update plan revenue
    plan.pending_revenue = plan.pending_revenue
        .checked_add(plan.price_lamports)
        .ok_or(SubFlowError::ArithmeticOverflow)?;

    // If subscription was expired, re-count as active
    if subscription.expiry_at <= now {
        plan.active_subscribers = plan.active_subscribers.saturating_add(1);
    }
    plan.updated_at = now;

    // Update subscription
    subscription.expiry_at = new_expiry;
    subscription.periods_paid = subscription.periods_paid.saturating_add(1);
    subscription.total_paid = subscription.total_paid
        .checked_add(plan.price_lamports)
        .ok_or(SubFlowError::ArithmeticOverflow)?;
    subscription.last_renewed_at = now;

    emit!(SubscriptionRenewed {
        subscription: ctx.accounts.subscription.key(),
        plan: ctx.accounts.plan.key(),
        new_expiry,
        amount_paid: plan.price_lamports,
        timestamp: now,
    });

    Ok(())
}

#[event]
pub struct SubscriptionRenewed {
    pub subscription: Pubkey,
    pub plan: Pubkey,
    pub new_expiry: i64,
    pub amount_paid: u64,
    pub timestamp: i64,
}
