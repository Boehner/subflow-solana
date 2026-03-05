use anchor_lang::prelude::*;

/// A subscriber's active subscription to a plan.
///
/// PDA seeded by [subscriber_pubkey, plan_pubkey].
/// This account is the "access token" — its expiry_at field is the gate.
///
/// Frontend verifies access by fetching this PDA and checking:
///   `subscription.expiry_at > Clock::unix_timestamp`
#[account]
#[derive(Debug)]
pub struct Subscription {
    /// The plan this subscription is for
    pub plan: Pubkey,
    /// The subscriber's wallet
    pub subscriber: Pubkey,
    /// UNIX timestamp when current access period expires
    pub expiry_at: i64,
    /// Total periods paid (for renewal tracking)
    pub periods_paid: u32,
    /// Total SOL paid (in lamports, lifetime)
    pub total_paid: u64,
    /// Optional note from subscriber (e.g., username, email hash)
    pub subscriber_note: String,
    /// Whether subscription is set to auto-renew (preference only — actual renewal requires tx)
    pub auto_renew_preference: bool,
    /// Subscription creation timestamp
    pub created_at: i64,
    /// Last renewal timestamp
    pub last_renewed_at: i64,
    /// PDA bump
    pub bump: u8,
}

impl Subscription {
    pub const LEN: usize =
        8          // discriminator
        + 32       // plan
        + 32       // subscriber
        + 8        // expiry_at
        + 4        // periods_paid
        + 8        // total_paid
        + (4+100)  // subscriber_note
        + 1        // auto_renew_preference
        + 8        // created_at
        + 8        // last_renewed_at
        + 1;       // bump

    /// Returns true if the subscription is currently valid
    pub fn is_active(&self, now: i64) -> bool {
        self.expiry_at > now
    }

    /// Returns seconds remaining (0 if expired)
    pub fn seconds_remaining(&self, now: i64) -> i64 {
        (self.expiry_at - now).max(0)
    }
}
