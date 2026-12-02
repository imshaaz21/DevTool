import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { WhatsNewBanner } from '@/components/WhatsNewBanner';
import { LATEST_ANNOUNCEMENT, WHATS_NEW_STORAGE_KEY } from '@/lib/whatsNew';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

describe('WhatsNewBanner', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockPathname = '/';
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders on first visit with a link to the latest tool and auto-close label', () => {
    render(<WhatsNewBanner />);

    expect(screen.getByRole('region', { name: 'Latest added tool' })).toBeInTheDocument();
    expect(screen.getByText(LATEST_ANNOUNCEMENT.title)).toBeInTheDocument();
    expect(screen.getByText('Auto-closes in 10s')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: new RegExp(LATEST_ANNOUNCEMENT.ctaLabel, 'i') });
    expect(link).toHaveAttribute('href', LATEST_ANNOUNCEMENT.href);
  });

  it('does not render if the announcement was already seen', () => {
    window.localStorage.setItem(WHATS_NEW_STORAGE_KEY, LATEST_ANNOUNCEMENT.id);
    render(<WhatsNewBanner />);

    expect(screen.queryByRole('region', { name: 'Latest added tool' })).not.toBeInTheDocument();
  });

  it('hides and marks seen if already on the announced tool route', () => {
    mockPathname = LATEST_ANNOUNCEMENT.href;
    render(<WhatsNewBanner />);

    expect(screen.queryByRole('region', { name: 'Latest added tool' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe(LATEST_ANNOUNCEMENT.id);
  });

  it('dismisses when the close button is clicked and persists seen state', async () => {
    const user = userEvent.setup();
    render(<WhatsNewBanner />);

    await user.click(screen.getByRole('button', { name: 'Close announcement' }));

    expect(screen.queryByRole('region', { name: 'Latest added tool' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe(LATEST_ANNOUNCEMENT.id);
  });

  it('marks seen when clicking the CTA link', async () => {
    const user = userEvent.setup();
    render(<WhatsNewBanner />);

    await user.click(
      screen.getByRole('link', { name: new RegExp(LATEST_ANNOUNCEMENT.ctaLabel, 'i') })
    );

    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe(LATEST_ANNOUNCEMENT.id);
  });

  it('counts down every second, pauses on hover/focus, and auto-closes at 0s', () => {
    jest.useFakeTimers();
    render(<WhatsNewBanner autoCloseMs={5000} />);

    const banner = screen.getByRole('region', { name: 'Latest added tool' });
    expect(screen.getByText('Auto-closes in 5s')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(screen.getByText('Auto-closes in 3s')).toBeInTheDocument();

    fireEvent.mouseEnter(banner);
    expect(screen.getByText('Paused (3s)')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(4000);
    });
    expect(screen.getByText('Paused (3s)')).toBeInTheDocument();

    fireEvent.focus(banner);
    fireEvent.blur(banner);

    fireEvent.mouseLeave(banner);
    expect(screen.getByText('Auto-closes in 3s')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(screen.queryByRole('region', { name: 'Latest added tool' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe(LATEST_ANNOUNCEMENT.id);
  });
});
