import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import MarkdownViewerPage from '@/app/markdown-viewer/page';
import { SidebarProvider } from '@/components/SidebarContext';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: () => '/markdown-viewer',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

describe('MarkdownViewerPage', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: jest.fn().mockImplementation(() => Promise.resolve()),
      },
    });
  });

  it('renders page header, editor in markdown mode and live sandbox iframe', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    expect(screen.getByText('Markdown Viewer & Preview')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Type or paste Markdown content here/i)
    ).toBeInTheDocument();
    expect(screen.getByTitle('HTML Preview Sandbox')).toBeInTheDocument();
  });

  it('toggles mode between Markdown and HTML', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    // Initial mode is Markdown
    expect(screen.getByText('Markdown Viewer & Preview')).toBeInTheDocument();

    // Click HTML mode button
    const htmlBtn = screen.getByTitle('Switch to HTML Mode');
    fireEvent.click(htmlBtn);

    expect(screen.getByText('HTML Viewer & Sandbox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Type or paste HTML code here/i)).toBeInTheDocument();

    // Switch back to Markdown
    const mdBtn = screen.getByTitle('Switch to Markdown Mode');
    fireEvent.click(mdBtn);

    expect(screen.getByText('Markdown Viewer & Preview')).toBeInTheDocument();
  });

  it('inserts markdown table and code block snippets', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    const insertTableBtn = screen.getByText('Insert Table');
    fireEvent.click(insertTableBtn);

    const textarea = screen.getByPlaceholderText(/Type or paste Markdown content here/i) as HTMLTextAreaElement;
    expect(textarea.value).toContain('| Column 1 | Column 2 | Column 3 |');

    const insertCodeBtn = screen.getByText('Insert Code');
    fireEvent.click(insertCodeBtn);
    expect(textarea.value).toContain('```typescript');
  });

  it('copies compiled HTML to clipboard in markdown mode', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    const copyHtmlBtn = screen.getByTitle('Copy compiled HTML to clipboard');
    fireEvent.click(copyHtmlBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('loads sample Markdown when Sample Markdown button is clicked', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByTitle('Load sample Markdown document');
    fireEvent.click(sampleBtn);

    const textarea = screen.getByPlaceholderText(/Type or paste Markdown content here/i) as HTMLTextAreaElement;
    expect(textarea.value).toContain('# Payment Gateway API v2');
  });

  it('loads Mermaid diagrams sample and inserts mermaid snippet', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    const diagramsBtn = screen.getByTitle('Load sample Markdown with Mermaid diagrams');
    fireEvent.click(diagramsBtn);

    const textarea = screen.getByPlaceholderText(/Type or paste Markdown content here/i) as HTMLTextAreaElement;
    expect(textarea.value).toContain('```mermaid');
    expect(textarea.value).toContain('sequenceDiagram');

    const insertMermaidBtn = screen.getByText('Insert Mermaid');
    fireEvent.click(insertMermaidBtn);
    expect(textarea.value).toContain('flowchart LR');
  });

  it('toggles full screen mode to preview only and exits back to split on Escape', () => {
    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Type or paste Markdown content here/i);
    fireEvent.change(textarea, { target: { value: '# Live edit stays in split' } });
    // Live edit must not auto-trigger full screen
    expect(screen.getByTitle('Enter Full Screen')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Type or paste Markdown content here/i)).toBeInTheDocument();

    const fullscreenBtn = screen.getByTitle('Enter Full Screen');
    fireEvent.click(fullscreenBtn);

    expect(screen.getAllByTitle('Exit Full Screen (Esc)').length).toBeGreaterThan(0);
    expect(screen.queryByText('Markdown Viewer & Preview')).not.toBeInTheDocument();
    // Full screen shows the rendered output only (editor hidden)
    expect(screen.queryByPlaceholderText(/Type or paste Markdown content here/i)).not.toBeInTheDocument();
    expect(screen.getByTitle('HTML Preview Sandbox')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByText('Markdown Viewer & Preview')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Type or paste Markdown content here/i)).toBeInTheDocument();
  });

  it('edits markdown, copies, downloads, clears, and handles file uploads', () => {
    const createObjectURL = jest.fn(() => 'blob:mock');
    const revokeObjectURL = jest.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });

    render(
      <SidebarProvider>
        <MarkdownViewerPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Type or paste Markdown content here/i) as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: '# Dirty\n\n> [!TIP]\n> Works' } });
    expect(textarea.value).toContain('# Dirty');

    fireEvent.click(screen.getByTitle('Copy Markdown to clipboard'));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('# Dirty\n\n> [!TIP]\n> Works');

    fireEvent.click(screen.getByTitle('Download document.md file'));
    expect(createObjectURL).toHaveBeenCalled();

    // Invalid file upload (unsupported extension)
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const badFile = new File(['bad'], 'evil.exe', { type: 'application/octet-stream' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(textarea.value).toContain('# Dirty');

    fireEvent.click(screen.getByTitle('Clear editor'));
    expect(textarea.value).toBe('');
  });
});
