use anchor_lang::prelude::*;
use crate::state::SubscriptionPlan;
use crate::errors::SubFlowError;

/// Creator withdraws accumulated subscription revenue.
///
/// Revenue accumulates in the plan PDA as subscribers pay.
/// Creator can withdraw at any time — no lockup, no waiting period.
/// On-chain equivalent of Stripe's "payout to bank account" — but instant and free.
#[derive(Accounts)]
pub struct WithdrawRevenue<'info> {
    #[account(
        mut,
        has_one = creator @ SubFlowError::UnauthorizedCreator
    )]
    pub plan: Account<'info, SubscriptionPlan>,

    #[account(mut)]
    pub creator: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<WithdrawRevenue>) -> Result<()> {
    let plan = &mut ctx.accounts.plan;
    let amount = plan.pending_revenue;

    require!(amount > 0, SubFlowError::NoRevenueToWithdraw);

    // Transfer from plan PDA to creator wallet
    **plan.to_account_info().try_borrow_mut_lamports()? -= amount;
    **ctx.accounts.creator.try_borrow_mut_lamports()? += amount;

    plan.total_revenue_withdrawn = plan.total_revenue_withdrawn
        .checked_add(amount)
        .ok_or(SubFlowError::ArithmeticOverflow)?;
    plan.pending_revenue = 0;
    plan.updated_at = Clock::get()?.unix_timestamp;

    emit!(RevenueWithdrawn {
        plan: ctx.accounts.plan.key(),
        creator: ctx.accounts.creator.key(),
        amount,
        timestamp: plan.updated_at,
    });

    Ok(())
}

#[event]
pub struct RevenueWithdrawn {
    pub plan: Pubkey,
    pub creator: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}
