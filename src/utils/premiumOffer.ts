import { FRIENDLY_NOT_FOUND, toUserMessage } from '../api/clientErrors';

/** Shown when the account check before Add Client fails, including a generic not-found response. It stays neutral because subscriptions may be off. */
export const SUBSCRIPTION_STATUS_UNAVAILABLE = 'We could not check your account. Please try again.';

/** Shown in place of Add Client once a plan has ended. Renewing happens on the website only, so there is no button or link. */
export const PLAN_ENDED_MESSAGE = 'Your plan has ended. Renew on the Mera Coach website.';

export type AddClientAccess = 'wizard' | 'blocked';

/**
 * Coaches whose plan has ended are blocked only when the API says subscriptions are required.
 * A failed status check is handled by the caller and is not an access result.
 */
export function resolveAddClientAccess(
  subscriptionRequired: boolean,
  isPaid: boolean,
): AddClientAccess {
  if (!subscriptionRequired) return 'wizard';
  return isPaid ? 'wizard' : 'blocked';
}

export function subscriptionCheckErrorMessage(error: unknown): string {
  const mapped = toUserMessage(error, SUBSCRIPTION_STATUS_UNAVAILABLE);
  if (!mapped.trim() || mapped === FRIENDLY_NOT_FOUND) return SUBSCRIPTION_STATUS_UNAVAILABLE;
  return mapped;
}

export interface PremiumOffer {
  isPaid: boolean;
  /** The API's own setting: when false, plans do not exist for this deployment and nothing about them is shown. */
  subscriptionRequired: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') return null;
  return value as Record<string, unknown>;
}

export function readFlag(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const s = value.trim().toLowerCase();
    return s === '1' || s === 'true';
  }
  return false;
}

/** Accepts the unwrapped responseObj (camelCase or PascalCase). When the API sends a subscription, its status is the paid flag. */
export function mapPremiumOffer(raw: unknown): PremiumOffer {
  const bag = asRecord(raw) ?? {};
  const subscriptionRequired = readFlag(bag.subscriptionRequired ?? bag.SubscriptionRequired);
  const paidFlag = readFlag(bag.isPaid ?? bag.IsPaid ?? bag.isPremium ?? bag.IsPremium);
  const subscription = asRecord(bag.subscription ?? bag.Subscription);
  if (!subscription) return { isPaid: paidFlag, subscriptionRequired };
  const status = String(subscription.status ?? subscription.Status ?? '')
    .trim()
    .toLowerCase();
  return {
    isPaid: status === 'none' || status === 'expired' ? false : status === 'active' || paidFlag,
    subscriptionRequired,
  };
}
