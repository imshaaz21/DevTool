import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import JsonFormatterPage from '@/app/json-formatter/page';
import { SidebarProvider } from '@/components/SidebarContext';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: () => '/json-formatter',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

// Mock JsonEditorComponent dynamic import
jest.mock('@/components/JsonEditorComponent', () => ({
  JsonEditorComponent: ({ json }: { json: any }) => (
    <div data-testid="json-editor-mock">{JSON.stringify(json)}</div>
  ),
}));

describe('JsonFormatterPage', () => {
  it('renders header, toggles, and inputs', () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    expect(screen.getByText('JSON Formatter & Parser')).toBeInTheDocument();
    expect(screen.getByText('Unwrap Inner JSON')).toBeInTheDocument();
    expect(screen.getByText('Sample Inner JSON')).toBeInTheDocument();
  });

  it('loads sample inner stringified JSON and automatically unwraps it', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByText('Sample Inner JSON');
    fireEvent.click(sampleBtn);

    await waitFor(() => {
      // Badge showing inner JSONs were unpacked
      expect(screen.getByText(/inner JSON.*unpacked/i)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Check that inner fields like customer name were unpacked into proper JSON
    const editor = screen.getByTestId('json-editor-mock');
    expect(editor.textContent).toContain('Khalid Mansoor');
  });

  it('allows toggling Unwrap Inner JSON off', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByText('Sample Inner JSON');
    fireEvent.click(sampleBtn);

    const unwrapToggle = screen.getByText('Unwrap Inner JSON');
    fireEvent.click(unwrapToggle);

    await waitFor(() => {
      // With unwrap off, inner stringified JSON remains a raw string
      expect(screen.queryByText(/inner JSON.*unpacked/i)).not.toBeInTheDocument();
    });
  });

  it('defaults to full width when valid JSON is loaded and allows toggling to split view', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    // Initially in split view, Input JSON is visible
    expect(screen.getByText('Input JSON')).toBeInTheDocument();

    // Load sample valid JSON
    const sampleBtn = screen.getByText('Sample Inner JSON');
    fireEvent.click(sampleBtn);

    // Once formatted, it auto-defaults to full width (Input JSON hidden to give full width)
    await waitFor(() => {
      expect(screen.queryByText('Input JSON')).not.toBeInTheDocument();
      expect(screen.getAllByText('Full Width').length).toBeGreaterThanOrEqual(1);
    });

    // Toggle back to Split View using the header or card button
    const splitBtn = screen.getAllByRole('button', { name: /split/i })[0];
    fireEvent.click(splitBtn);

    // Input JSON is visible again
    expect(screen.getByText('Input JSON')).toBeInTheDocument();
  });

  it('allows clicking Edit Input in full width mode to return to split view', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByText('Sample Inner JSON');
    fireEvent.click(sampleBtn);

    await waitFor(() => {
      expect(screen.getByText('Edit Input')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Edit Input'));

    expect(screen.getByText('Input JSON')).toBeInTheDocument();
  });

  it('clears all content and restores split view when Clear is clicked', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByText('Sample Inner JSON');
    fireEvent.click(sampleBtn);

    await waitFor(() => {
      expect(screen.queryByText('Input JSON')).not.toBeInTheDocument();
    });

    // Clear all using the clear button in the full width output toolbar
    const clearBtns = screen.getAllByRole('button', { name: /clear/i });
    fireEvent.click(clearBtns[0]);

    // Resets back to split view ready for new input
    await waitFor(() => {
      expect(screen.getByText('Input JSON')).toBeInTheDocument();
      expect(screen.getByText('Waiting for valid JSON input...')).toBeInTheDocument();
    });
  });
});
