import {
  LATEST_ANNOUNCEMENT,
  WHATS_NEW_STORAGE_KEY,
  hasSeenAnnouncement,
  markAnnouncementSeen,
} from '../lib/whatsNew';

describe('whatsNew storage helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns false when the announcement has not been seen', () => {
    expect(hasSeenAnnouncement(LATEST_ANNOUNCEMENT.id)).toBe(false);
  });

  it('returns true after markAnnouncementSeen is called', () => {
    markAnnouncementSeen(LATEST_ANNOUNCEMENT.id);
    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe(LATEST_ANNOUNCEMENT.id);
    expect(hasSeenAnnouncement(LATEST_ANNOUNCEMENT.id)).toBe(true);
  });

  it('returns false for a newer announcement ID', () => {
    markAnnouncementSeen('older-id');
    expect(hasSeenAnnouncement(LATEST_ANNOUNCEMENT.id)).toBe(false);
  });

  it('handles localStorage errors gracefully', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });

    expect(() => markAnnouncementSeen(LATEST_ANNOUNCEMENT.id)).not.toThrow();
    expect(hasSeenAnnouncement(LATEST_ANNOUNCEMENT.id)).toBe(false);
  });
});
