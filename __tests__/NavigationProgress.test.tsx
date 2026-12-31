import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { NavigationProgress } from '@/components/NavigationProgress';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

describe('NavigationProgress', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockPathname = '/';
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays hidden until an internal link is clicked', () => {
    render(
      <div>
        <NavigationProgress />
        <a href="/json-formatter">Formatter</a>
      </div>
    );

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Formatter' }));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('ignores external, _blank, and same-route links', () => {
    render(
      <div>
        <NavigationProgress />
        <a href="https://example.com">External</a>
        <a href="/json-formatter" target="_blank" rel="noreferrer">New tab</a>
        <a href="/">Same route</a>
      </div>
    );

    fireEvent.click(screen.getByRole('link', { name: 'External' }));
    fireEvent.click(screen.getByRole('link', { name: 'New tab' }));
    fireEvent.click(screen.getByRole('link', { name: 'Same route' }));

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('completes and hides when pathname changes', () => {
    const { rerender } = render(
      <div>
        <NavigationProgress />
        <a href="/uuid-generator">UUID</a>
      </div>
    );

    fireEvent.click(screen.getByRole('link', { name: 'UUID' }));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    mockPathname = '/uuid-generator';
    rerender(
      <div>
        <NavigationProgress />
        <a href="/uuid-generator">UUID</a>
      </div>
    );

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
