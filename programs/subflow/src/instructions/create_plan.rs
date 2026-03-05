use anchor_lang::prelude::*;
use crate::state::SubscriptionPlan;
use crate::errors::SubFlowError;

#[derive(Accounts)]
#[instruction(plan_id: u64)]
pub struct CreatePlan<'info> {
    #[account(
        init,
        payer = creator,
        space = SubscriptionPlan::LEN,
        seeds = [b"plan", creator.key().as_ref(), plan_id.to_le_bytes().as_ref()],
        bump
    )]
    pub plan: Account<'info, SubscriptionPlan>,

    #[account(mut)]
    pub creator: Signer<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<CreatePlan>,
    plan_id: u64,
    title: String,
    description: String,
    content_uri: String,
    price_lamports: u64,
    period_days: u16,
    max_subscribers: u32,
) -> Result<()> {
    require!(!title.is_empty() && title.len() <= 100, SubFlowError::InvalidTitle);
    require!(!description.is_empty() && description.len() <= 500, SubFlowError::InvalidDescription);
    require!(!content_uri.is_empty() && content_uri.len() <= 200, SubFlowError::InvalidContentUri);
    require!(price_lamports > 0, SubFlowError::InvalidPrice);
    require!(period_days >= 1 && period_days <= 365, SubFlowError::InvalidPeriod);

    let now = Clock::get()?.unix_timestamp;
    let plan = &mut ctx.accounts.plan;

    plan.creator = ctx.accounts.creator.key();
    plan.plan_id = plan_id;
    plan.title = title.clone();
    plan.description = description;
    plan.content_uri = content_uri;
    plan.price_lamports = price_lamports;
    plan.period_days = period_days;
    plan.max_subscribers = max_subscribers;
    plan.active_subscribers = 0;
    plan.total_subscribers = 0;
    plan.pending_revenue = 0;
    plan.total_revenue_withdrawn = 0;
    plan.is_active = true;
    plan.created_at = now;
    plan.updated_at = now;
    plan.bump = ctx.bumps.plan;

    emit!(PlanCreated {
        plan: ctx.accounts.plan.key(),
        creator: plan.creator,
        plan_id,
        price_lamports,
        period_days,
        title,
        timestamp: now,
    });

    Ok(())
}

#[event]
pub struct PlanCreated {
    pub plan: Pubkey,
    pub creator: Pubkey,
    pub plan_id: u64,
    pub price_lamports: u64,
    pub period_days: u16,
    pub title: String,
    pub timestamp: i64,
}
