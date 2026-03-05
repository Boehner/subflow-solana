use anchor_lang::prelude::*;

/// A creator's subscription plan — the "product" in SubFlow.
///
/// Each plan is a PDA seeded by [creator_pubkey, plan_id].
/// A creator can have multiple plans (e.g., "Monthly Newsletter", "Annual Access").
///
/// Consumer experience:
///   "Pay 0.05 SOL (~$4.50) for 30 days of access. Connect wallet → done."
#[account]
#[derive(Debug)]
pub struct SubscriptionPlan {
    /// Creator's wallet — receives all subscription revenue
    pub creator: Pubkey,
    /// Application-level plan identifier
    pub plan_id: u64,
    /// Human-readable plan title (e.g., "Monthly Alpha Newsletter")
    pub title: String,
    /// What subscribers get
    pub description: String,
    /// IPFS/Arweave URI or https URL for the gated content
    pub content_uri: String,
    /// Price per period in lamports
    pub price_lamports: u64,
    /// Access period in days (e.g., 30 for monthly, 365 for annual)
    pub period_days: u16,
    /// Maximum concurrent subscribers (0 = unlimited)
    pub max_subscribers: u32,
    /// Current active subscriber count
    pub active_subscribers: u32,
    /// Total cumulative subscribers (all-time)
    pub total_subscribers: u64,
    /// Accumulated revenue not yet withdrawn (in lamports)
    pub pending_revenue: u64,
    /// Total revenue withdrawn (historical)
    pub total_revenue_withdrawn: u64,
    /// Whether new subscriptions are being accepted
    pub is_active: bool,
    /// Creation timestamp
    pub created_at: i64,
    /// Last update timestamp
    pub updated_at: i64,
    /// PDA bump
    pub bump: u8,
}

impl SubscriptionPlan {
    pub const LEN: usize =
        8          // discriminator
        + 32       // creator
        + 8        // plan_id
        + (4+100)  // title
        + (4+500)  // description
        + (4+200)  // content_uri
        + 8        // price_lamports
        + 2        // period_days
        + 4        // max_subscribers
        + 4        // active_subscribers
        + 8        // total_subscribers
        + 8        // pending_revenue
        + 8        // total_revenue_withdrawn
        + 1        // is_active
        + 8        // created_at
        + 8        // updated_at
        + 1;       // bump
}
