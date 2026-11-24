import {
  mapPremiumOffer,
  PLAN_ENDED_MESSAGE,
  resolveAddClientAccess,
  SUBSCRIPTION_STATUS_UNAVAILABLE,
  subscriptionCheckErrorMessage,
} from '../../utils/premiumOffer';
import { ApiError, FRIENDLY_NETWORK } from '../../api/clientErrors';

describe('mapPremiumOffer', () => {
  it('reads the paid flag when there is no subscription', () => {
    expect(mapPremiumOffer({ isPaid: true }).isPaid).toBe(true);
    expect(mapPremiumOffer({ IsPremium: 1 }).isPaid).toBe(true);
    expect(mapPremiumOffer({}).isPaid).toBe(false);
  });

  it('treats an active period as paid even when the old flag is false', () => {
    const offer = mapPremiumOffer({ isPaid: false, subscription: { status: 'active' } });
    expect(offer.isPaid).toBe(true);
  });

  it('treats an ended or missing period as unpaid even when the old flag is true', () => {
    expect(mapPremiumOffer({ isPaid: true, subscription: { Status: 'expired' } }).isPaid).toBe(
      false,
    );
    expect(mapPremiumOffer({ isPaid: true, subscription: { status: 'none' } }).isPaid).toBe(false);
  });
});

describe('mapPremiumOffer subscriptionRequired', () => {
  it('follows the API flag in either casing and is off when missing', () => {
    expect(mapPremiumOffer({ subscriptionRequired: true }).subscriptionRequired).toBe(true);
    expect(mapPremiumOffer({ SubscriptionRequired: true }).subscriptionRequired).toBe(true);
    expect(mapPremiumOffer({ isPaid: true }).subscriptionRequired).toBe(false);
    expect(
      mapPremiumOffer({ subscriptionRequired: true, subscription: { status: 'active' } })
        .subscriptionRequired,
    ).toBe(true);
  });
});

describe('resolveAddClientAccess', () => {
  it('opens the wizard when a subscription is not required', () => {
    expect(resolveAddClientAccess(false, false)).toBe('wizard');
    expect(resolveAddClientAccess(false, true)).toBe('wizard');
  });

  it('blocks coaches whose plan has ended only when the hard limit is on', () => {
    expect(resolveAddClientAccess(true, false)).toBe('blocked');
    expect(resolveAddClientAccess(true, true)).toBe('wizard');
  });
});

describe('PLAN_ENDED_MESSAGE', () => {
  it('points to the website without offering a payment action', () => {
    expect(PLAN_ENDED_MESSAGE).toContain('website');
    expect(PLAN_ENDED_MESSAGE).not.toMatch(/https?:|pay now/i);
  });
});

describe('subscriptionCheckErrorMessage', () => {
  it('replaces a generic not-found response', () => {
    const err = new ApiError('Not Found', 404, { title: 'Not Found', status: 404 });
    expect(subscriptionCheckErrorMessage(err)).toBe(SUBSCRIPTION_STATUS_UNAVAILABLE);
  });

  it('keeps a connection failure', () => {
    const err = new ApiError('Network request failed', -1);
    expect(subscriptionCheckErrorMessage(err)).toBe(FRIENDLY_NETWORK);
  });
});
