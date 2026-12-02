export interface ToolAnnouncement {
  id: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
}

export const WHATS_NEW_STORAGE_KEY = 'devtools-whats-new-seen';

export const LATEST_ANNOUNCEMENT: ToolAnnouncement = {
  id: 'date-difference-v1',
  badge: "What's new",
  title: 'Date Difference Calculator',
  description:
    'Check how many years, months, weeks, and days ago or ahead any date is from today in DD/MM/YYYY format.',
  href: '/date-difference',
  ctaLabel: 'Try Date Difference',
};

/**
 * Checks whether the given announcement ID has already been dismissed or seen.
 * Wrapped in try/catch because blocked site data throws on localStorage access.
 */
export function hasSeenAnnouncement(id: string): boolean {
  try {
    return window.localStorage.getItem(WHATS_NEW_STORAGE_KEY) === id;
  } catch {
    return false;
  }
}

/**
 * Marks the given announcement ID as seen in localStorage.
 */
export function markAnnouncementSeen(id: string): void {
  try {
    window.localStorage.setItem(WHATS_NEW_STORAGE_KEY, id);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}
