import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import JsonFormatterPage from '@/app/json-formatter/page';
import { SidebarProvider } from '@/components/SidebarContext';
import { downloadTextFile } from '@/lib/clipboard';

jest.mock('@/lib/clipboard', () => ({
  downloadTextFile: jest.fn(),
}));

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
  JsonEditorComponent: ({
    json,
    onChange,
    onValidationChange,
    readOnly,
  }: {
    json: any;
    onChange: (updated: any) => void;
    onValidationChange?: (isValid: boolean) => void;
    readOnly?: boolean;
  }) => (
    <div data-testid="json-editor-mock" data-readonly={String(Boolean(readOnly))}>
      <span>{JSON.stringify(json)}</span>
      <button
        type="button"
        data-testid="mock-editor-edit"
        onClick={() => onChange({ ...json, edited: true })}
      >
        Mock Edit
      </button>
      <button
        type="button"
        data-testid="mock-editor-invalid"
        onClick={() => onValidationChange?.(false)}
      >
        Mock Invalid
      </button>
    </div>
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

  it('downloads immediately using jsonarray[0].invoiceNo without showing a dialog', async () => {
    const mockDownload = downloadTextFile as jest.Mock;
    mockDownload.mockClear();

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, {
      target: { value: '[{"invoiceNo":"INV-2026-99","amount":100}]' },
    });

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    const downloadBtn = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockDownload).toHaveBeenCalledTimes(1);
    expect(mockDownload).toHaveBeenCalledWith(
      expect.stringContaining('"invoiceNo": "INV-2026-99"'),
      'INV-2026-99.json',
      'application/json;charset=utf-8'
    );
  });

  it('prioritizes jsonarray[0].refundInvoiceNo over invoiceNo when both exist', async () => {
    const mockDownload = downloadTextFile as jest.Mock;
    mockDownload.mockClear();

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, {
      target: { value: '[{"invoiceNo":"INV-2026-99","refundInvoiceNo":"RFD-2026-01"}]' },
    });

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    const downloadBtn = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockDownload).toHaveBeenCalledTimes(1);
    expect(mockDownload).toHaveBeenCalledWith(
      expect.stringContaining('"refundInvoiceNo": "RFD-2026-01"'),
      'RFD-2026-01.json',
      'application/json;charset=utf-8'
    );
  });

  it('opens filename dialog with auto-generated timestamp when invoiceNo is not on array[0]', async () => {
    const mockDownload = downloadTextFile as jest.Mock;
    mockDownload.mockClear();

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const sampleBtn = screen.getByText('Sample Inner JSON');
    fireEvent.click(sampleBtn);

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    const downloadBtn = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    const filenameInput = screen.getByLabelText(/file name/i) as HTMLInputElement;
    expect(filenameInput.value).toMatch(/^json-\d{8}-\d{6}\.json$/);

    fireEvent.change(filenameInput, { target: { value: 'custom-export' } });

    const confirmBtn = screen.getAllByRole('button', { name: /download/i }).pop()!;
    fireEvent.click(confirmBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockDownload).toHaveBeenCalledTimes(1);
    expect(mockDownload).toHaveBeenCalledWith(
      expect.any(String),
      'custom-export.json',
      'application/json;charset=utf-8'
    );
  });

  it('copies the edited JSON when the output editor is modified in full view', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, { target: { value: '{"name":"alice"}' } });

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    expect(screen.getByTestId('json-editor-mock')).toHaveAttribute('data-readonly', 'false');

    fireEvent.click(screen.getByTestId('mock-editor-edit'));
    fireEvent.click(screen.getByRole('button', { name: /copy/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        JSON.stringify({ name: 'alice', edited: true }, null, 2)
      );
    });
  });

  it('preserves editor edits when switching from Format to Minify and copying', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, { target: { value: '{"name":"alice"}' } });

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('mock-editor-edit'));
    fireEvent.click(screen.getByRole('button', { name: 'Minify' }));

    await waitFor(() => {
      expect(screen.queryByTestId('json-editor-mock')).not.toBeInTheDocument();
      expect(screen.getByText('{"name":"alice","edited":true}')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /copy/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('{"name":"alice","edited":true}');
    });
  });

  it('blocks copying stale JSON when the editor has invalid syntax mid-edit', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, { target: { value: '{"name":"alice"}' } });

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('mock-editor-invalid'));
    fireEvent.click(screen.getByRole('button', { name: /copy/i }));

    expect(writeText).not.toHaveBeenCalled();

    // Fixing the JSON restores copy functionality with the updated value
    fireEvent.click(screen.getByTestId('mock-editor-edit'));
    fireEvent.click(screen.getByRole('button', { name: /copy/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        JSON.stringify({ name: 'alice', edited: true }, null, 2)
      );
    });
  });

  it('blocks downloading stale JSON when the editor has invalid syntax mid-edit', async () => {
    const mockDownload = downloadTextFile as jest.Mock;
    mockDownload.mockClear();

    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, { target: { value: '{"name":"alice"}' } });

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('mock-editor-invalid'));
    fireEvent.click(screen.getByRole('button', { name: /download/i }));

    expect(mockDownload).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows error banner on invalid raw JSON and resets when input is emptied', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, { target: { value: '{invalid json' } });

    await waitFor(() => {
      expect(screen.getByText(/Input JSON/i)).toBeInTheDocument();
      expect(screen.getByText(/Waiting for valid JSON input/i)).toBeInTheDocument();
    });

    // Emptying the input clears the error state
    fireEvent.change(textarea, { target: { value: '   ' } });

    await waitFor(() => {
      expect(screen.getByText(/Waiting for valid JSON input/i)).toBeInTheDocument();
    });
  });

  it('supports Stringified mode, manual execution when Auto is off, and closing download dialog with Escape', async () => {
    render(
      <SidebarProvider>
        <JsonFormatterPage />
      </SidebarProvider>
    );

    // Toggle Auto off
    fireEvent.click(screen.getByRole('switch', { name: /auto/i }));

    // Switch to Stringified (parse) mode and enter stringified JSON
    fireEvent.click(screen.getByRole('button', { name: 'Stringified' }));
    const textarea = screen.getByPlaceholderText(/Paste or type raw/i);
    fireEvent.change(textarea, { target: { value: '"{\\"hello\\":\\"world\\"}"' } });

    // Click manual action button
    fireEvent.click(screen.getByRole('button', { name: 'Unescape & Parse' }));

    await waitFor(() => {
      expect(screen.getByTestId('json-editor-mock').textContent).toContain('"hello":"world"');
    });

    // Open download dialog and close with Escape
    fireEvent.click(screen.getByRole('button', { name: /download/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('dialog').parentElement!, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
