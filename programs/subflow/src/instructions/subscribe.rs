use anchor_lang::prelude::*;
use anchor_lang::system_program;
use crate::state::{SubscriptionPlan, Subscription};
use crate::errors::SubFlowError;

/// The core consumer action: pay SOL → get access.
///
/// This single transaction replaces:
///   - Credit card payment form
///   - Account creation / email verification
///   - Stripe webhook → access grant pipeline
///   - Database write for "subscriber" record
///
/// Consumer experience: "Connect wallet → Click Subscribe → Done."
/// Time to access: ~400ms (Solana finality)
/// Cost to user: plan.price_lamports + ~0.000005 SOL gas (~$0.0005)
#[derive(Accounts)]
pub struct Subscribe<'info> {
    #[account(
        init,
        payer = subscriber,
        space = Subscription::LEN,
        seeds = [b"subscription", subscriber.key().as_ref(), plan.key().as_ref()],
        bump
    )]
    pub subscription: Account<'info, Subscription>,

    #[account(
        mut,
        constraint = plan.is_active @ SubFlowError::PlanInactive,
        constraint = plan.max_subscribers == 0
            || plan.active_subscribers < plan.max_subscribers
            @ SubFlowError::PlanFull
    )]
    pub plan: Account<'info, SubscriptionPlan>,

    #[account(mut)]
    pub subscriber: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<Subscribe>, subscriber_note: String) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let plan = &mut ctx.accounts.plan;

    // Calculate expiry: now + period_days * 86400
    let period_secs = (plan.period_days as i64)
        .checked_mul(86_400)
        .ok_or(SubFlowError::ArithmeticOverflow)?;
    let expiry_at = now
        .checked_add(period_secs)
        .ok_or(SubFlowError::ArithmeticOverflow)?;

    // Transfer SOL from subscriber to plan account (creator's pending revenue)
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

    // Update plan stats
    plan.active_subscribers = plan.active_subscribers.saturating_add(1);
    plan.total_subscribers = plan.total_subscribers.saturating_add(1);
    plan.pending_revenue = plan.pending_revenue
        .checked_add(plan.price_lamports)
        .ok_or(SubFlowError::ArithmeticOverflow)?;
    plan.updated_at = now;

    // Init subscription record
    let subscription = &mut ctx.accounts.subscription;
    subscription.plan = ctx.accounts.plan.key();
    subscription.subscriber = ctx.accounts.subscriber.key();
    subscription.expiry_at = expiry_at;
    subscription.periods_paid = 1;
    subscription.total_paid = plan.price_lamports;
    subscription.subscriber_note = subscriber_note;
    subscription.auto_renew_preference = false;
    subscription.created_at = now;
    subscription.last_renewed_at = now;
    subscription.bump = ctx.bumps.subscription;

    emit!(SubscriptionStarted {
        subscription: ctx.accounts.subscription.key(),
        plan: ctx.accounts.plan.key(),
        subscriber: ctx.accounts.subscriber.key(),
        amount_paid: plan.price_lamports,
        expiry_at,
        timestamp: now,
    });

    Ok(())
}

#[event]
pub struct SubscriptionStarted {
    pub subscription: Pubkey,
    pub plan: Pubkey,
    pub subscriber: Pubkey,
    pub amount_paid: u64,
    pub expiry_at: i64,
    pub timestamp: i64,
}
