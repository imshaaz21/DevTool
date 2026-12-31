import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { NavigationProgress } from '@/components/NavigationProgress';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

describe('NavigationProgress', () => {
  beforeEach(() => {
    mockPathname = '/';
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not render progressbar initially', () => {
    render(<NavigationProgress />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('shows progressbar on internal link click and hides when pathname changes', () => {
    const { rerender } = render(
      <div>
        <NavigationProgress />
        <a href="/json-formatter">JSON Formatter</a>
      </div>
    );

    fireEvent.click(screen.getByText('JSON Formatter'));
    expect(screen.getByRole('progressbar', { name: 'Page loading' })).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    mockPathname = '/json-formatter';
    rerender(
      <div>
        <NavigationProgress />
        <a href="/json-formatter">JSON Formatter</a>
      </div>
    );

    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('ignores same-path, external, target=_blank, download, and modified clicks', () => {
    render(
      <div>
        <NavigationProgress />
        <a href="/">Home</a>
        <a href="https://example.com">External</a>
        <a href="/json-formatter" target="_blank" rel="noreferrer">New Tab</a>
        <a href="/json-formatter" download>Download</a>
        <a href="/markdown-viewer">Markdown</a>
      </div>
    );

    fireEvent.click(screen.getByText('Home'));
    fireEvent.click(screen.getByText('External'));
    fireEvent.click(screen.getByText('New Tab'));
    fireEvent.click(screen.getByText('Download'));
    fireEvent.click(screen.getByText('Markdown'), { ctrlKey: true });

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('hides progressbar via safety fallback timeout if navigation stalls', () => {
    render(
      <div>
        <NavigationProgress />
        <a href="/markdown-viewer">Markdown</a>
      </div>
    );

    fireEvent.click(screen.getByText('Markdown'));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(12500);
    });
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
