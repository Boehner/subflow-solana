use anchor_lang::prelude::*;
use crate::state::SubscriptionPlan;
use crate::errors::SubFlowError;

#[derive(Accounts)]
pub struct UpdatePlan<'info> {
    #[account(
        mut,
        has_one = creator @ SubFlowError::UnauthorizedCreator
    )]
    pub plan: Account<'info, SubscriptionPlan>,

    pub creator: Signer<'info>,
}

pub fn handler(
    ctx: Context<UpdatePlan>,
    title: Option<String>,
    price_lamports: Option<u64>,
    is_active: Option<bool>,
) -> Result<()> {
    let plan = &mut ctx.accounts.plan;

    if let Some(t) = title {
        require!(!t.is_empty() && t.len() <= 100, SubFlowError::InvalidTitle);
        plan.title = t;
    }
    if let Some(p) = price_lamports {
        require!(p > 0, SubFlowError::InvalidPrice);
        plan.price_lamports = p;
    }
    if let Some(a) = is_active {
        plan.is_active = a;
    }

    plan.updated_at = Clock::get()?.unix_timestamp;
    Ok(())
}
