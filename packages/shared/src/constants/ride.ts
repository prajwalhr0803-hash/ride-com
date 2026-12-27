/** Separation alert fires when the along-route gap between neighbours exceeds this. */
export const SEPARATION_ALERT_M = 2000;

/** The separation alert clears below this gap. */
export const SEPARATION_CLEAR_M = 1500;

/** The gap must stay above the alert threshold this many seconds before firing. */
export const SEPARATION_HOLD_S = 20;

/** A position older than this is stale: show last seen, never guess a distance. */
export const STALE_POSITION_S = 30;
