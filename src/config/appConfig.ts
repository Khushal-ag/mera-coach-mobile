export const APP_DISPLAY_NAME = 'Mera Coach';

/** Matches web Contact page — used for support and account deletion requests. */
export const SUPPORT_EMAIL = 'hello@mera-coach.com';

/** Public site for SMS feedback and the privacy page. */
export const WEB_BASE_URL =
  process.env.EXPO_PUBLIC_WEB_BASE_URL?.trim() || 'https://mera-coach.com';

/**
 * Hosted privacy policy. EXPO_PUBLIC_PRIVACY_POLICY_URL when set, otherwise
 * the public site `/privacy` page so Legal → View online stays wired.
 */
export const PRIVACY_POLICY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL?.trim() ||
  `${WEB_BASE_URL.replace(/\/$/, '')}/privacy`;

/** While subscriptions are off, a coach can keep this many clients. Add Client asks them to contact support beyond it. */
export const FREE_CLIENT_LIMIT = 10;

/** Owner type of a coach's own uploaded files (post photos and videos). */
export const COACH_GALLERY_REF_TYPE = 'COACH';

/** Channel id ("UC…", not the @handle) whose latest videos fill the dashboard carousel. Blank shows the tip banner. */
export const YOUTUBE_CHANNEL_ID = process.env.EXPO_PUBLIC_YOUTUBE_CHANNEL_ID?.trim() ?? '';
