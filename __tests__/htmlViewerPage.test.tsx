import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import HtmlViewerPage from '@/app/html-viewer/page';
import { SidebarProvider } from '@/components/SidebarContext';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: () => '/html-viewer',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

describe('HtmlViewerPage', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: jest.fn().mockImplementation(() => Promise.resolve()),
      },
    });
  });

  it('renders page header, editor and live sandbox iframe', () => {
    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    expect(screen.getByText('HTML Viewer & Sandbox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Type or paste HTML code here\.\.\./i)).toBeInTheDocument();
    expect(screen.getByTitle('HTML Preview Sandbox')).toBeInTheDocument();
  });

  it('switches viewport modes between desktop, laptop, tablet, and mobile', () => {
    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    const mobileBtn = screen.getByTitle(/Mobile View \(375px\)/i);
    fireEvent.click(mobileBtn);
    expect(screen.getByText(/Viewport: mobile/i)).toBeInTheDocument();

    const tabletBtn = screen.getByTitle(/Tablet View \(768px\)/i);
    fireEvent.click(tabletBtn);
    expect(screen.getByText(/Viewport: tablet/i)).toBeInTheDocument();
  });

  it('switches layout views between split, preview, and code', () => {
    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    const previewBtn = screen.getByTitle(/Preview Only/i);
    fireEvent.click(previewBtn);
    // Editor should not be visible in preview-only mode
    expect(screen.queryByPlaceholderText(/Type or paste HTML code here\.\.\./i)).not.toBeInTheDocument();

    const codeBtn = screen.getByTitle(/Code Editor Only/i);
    fireEvent.click(codeBtn);
    // Preview iframe should not be visible in code-only mode
    expect(screen.queryByTitle('HTML Preview Sandbox')).not.toBeInTheDocument();
  });

  it('copies HTML code to clipboard', () => {
    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    const copyBtn = screen.getByTitle(/Copy HTML to clipboard/i);
    fireEvent.click(copyBtn);
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('loads sample Lorem Ipsum HTML when Sample HTML button is clicked', () => {
    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByTitle(/Load sample Lorem Ipsum HTML/i);
    fireEvent.click(sampleBtn);

    const editor = screen.getByPlaceholderText(/Type or paste HTML code here\.\.\./i) as HTMLTextAreaElement;
    expect(editor.value).toContain('Lorem Ipsum Dolor Sit Amet');
  });

  it('toggles full screen and switches back to split view from preview', () => {
    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    const previewBtn = screen.getByTitle(/Preview Only/i);
    fireEvent.click(previewBtn);

    const quickSplitBtn = screen.getByTitle('Switch to Split View');
    fireEvent.click(quickSplitBtn);
    expect(screen.getByPlaceholderText(/Type or paste HTML code here\.\.\./i)).toBeInTheDocument();

    const fullscreenBtn = screen.getByTitle('Enter Full Screen');
    fireEvent.click(fullscreenBtn);
    expect(screen.getAllByTitle('Exit Full Screen (Esc)').length).toBeGreaterThan(0);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByTitle('Enter Full Screen')).toBeInTheDocument();
  });

  it('formats, minifies, clears, edits, and downloads HTML', () => {
    const createObjectURL = jest.fn(() => 'blob:mock');
    const revokeObjectURL = jest.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <SidebarProvider>
        <HtmlViewerPage />
      </SidebarProvider>
    );

    const editor = screen.getByPlaceholderText(/Type or paste HTML code here\.\.\./i) as HTMLTextAreaElement;
    fireEvent.change(editor, { target: { value: '<div><p>Hi</p></div>' } });
    expect(editor.value).toBe('<div><p>Hi</p></div>');

    fireEvent.click(screen.getByTitle('Format and indent HTML'));
    expect(editor.value).toContain('\n');

    fireEvent.click(screen.getByText('Minify'));
    expect(editor.value).toBe('<div><p> Hi </p></div>');

    fireEvent.click(screen.getByTitle('Laptop View (1024px)'));
    expect(screen.getByText(/Viewport: laptop/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Desktop View (100% width)'));
    expect(screen.getByText(/Viewport: desktop/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Reload Sandbox Frame'));
    fireEvent.click(screen.getByTitle('Open full document in a separate browser tab'));
    expect(openSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Download document.html file'));
    expect(createObjectURL).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Clear editor'));
    expect(editor.value).toBe('');

    openSpy.mockRestore();
  });
});
