use anchor_lang::prelude::*;

#[error_code]
pub enum SubFlowError {
    #[msg("Plan title must be 1–100 characters")]
    InvalidTitle,
    #[msg("Plan description must be 1–500 characters")]
    InvalidDescription,
    #[msg("Content URI must be provided (max 200 chars)")]
    InvalidContentUri,
    #[msg("Subscription price must be greater than 0")]
    InvalidPrice,
    #[msg("Period must be between 1 and 365 days")]
    InvalidPeriod,
    #[msg("Plan is not currently active")]
    PlanInactive,
    #[msg("Plan has reached its maximum subscriber count")]
    PlanFull,
    #[msg("Subscription is still active — cannot re-subscribe until expiry")]
    SubscriptionStillActive,
    #[msg("Subscription has already expired")]
    SubscriptionExpired,
    #[msg("No revenue available to withdraw")]
    NoRevenueToWithdraw,
    #[msg("Only the plan creator can perform this action")]
    UnauthorizedCreator,
    #[msg("Only the subscriber can perform this action")]
    UnauthorizedSubscriber,
    #[msg("Arithmetic overflow in calculation")]
    ArithmeticOverflow,
}
