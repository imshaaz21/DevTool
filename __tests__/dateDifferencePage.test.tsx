import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import DateDifferencePage from '@/app/date-difference/page';
import { SidebarProvider } from '@/components/SidebarContext';
import { formatDateInput } from '@/lib/dateDifference';

jest.mock('next/navigation', () => ({
  usePathname: () => '/date-difference',
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), prefetch: jest.fn() }),
}));

function renderPage() {
  return render(
    <SidebarProvider>
      <DateDifferencePage />
    </SidebarProvider>
  );
}

describe('DateDifferencePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the header and defaults both dates to today in DD/MM/YYYY format', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Date Difference' })).toBeInTheDocument();

    const today = formatDateInput(new Date(), 'DD/MM/YYYY');
    const targetInput = screen.getByLabelText(/^Target date/i) as HTMLInputElement;
    const referenceInput = screen.getByLabelText(/^Reference date/i) as HTMLInputElement;

    expect(targetInput.value).toBe(today);
    expect(referenceInput.value).toBe(today);
    expect(screen.getAllByText('Same day (0 days difference)').length).toBeGreaterThan(0);
  });

  it('computes past and future differences in DD/MM/YYYY format', () => {
    renderPage();

    const targetInput = screen.getByLabelText(/^Target date/i);
    const referenceInput = screen.getByLabelText(/^Reference date/i);

    fireEvent.change(referenceInput, { target: { value: '02/12/2026' } });
    fireEvent.change(targetInput, { target: { value: '01/11/2026' } });

    expect(screen.getByText('Past')).toBeInTheDocument();
    expect(screen.getAllByText('1 month, 1 day ago').length).toBeGreaterThan(0);
    expect(screen.getByText('31')).toBeInTheDocument();

    fireEvent.change(targetInput, { target: { value: '02/01/2027' } });
    expect(screen.getByText('Future')).toBeInTheDocument();
    expect(screen.getAllByText('in 1 month (1 month from reference)').length).toBeGreaterThan(0);
  });

  it('switches date formats and preserves valid dates', async () => {
    const user = userEvent.setup();
    renderPage();

    const targetInput = screen.getByLabelText(/^Target date/i) as HTMLInputElement;
    const referenceInput = screen.getByLabelText(/^Reference date/i) as HTMLInputElement;

    fireEvent.change(targetInput, { target: { value: '01/11/2026' } });
    fireEvent.change(referenceInput, { target: { value: '02/12/2026' } });

    await user.click(screen.getByRole('button', { name: 'MM/DD/YYYY' }));
    expect(targetInput.value).toBe('11/01/2026');
    expect(referenceInput.value).toBe('12/02/2026');

    await user.click(screen.getByRole('button', { name: 'YYYY-MM-DD' }));
    expect(targetInput.value).toBe('2026-11-01');
    expect(referenceInput.value).toBe('2026-12-02');

    // Clicking the already-active format is a no-op
    await user.click(screen.getByRole('button', { name: 'YYYY-MM-DD' }));
    expect(targetInput.value).toBe('2026-11-01');
  });

  it('updates formatted inputs when calendar pickers change', () => {
    renderPage();

    const targetPicker = screen.getByLabelText('Pick target date from calendar');
    const referencePicker = screen.getByLabelText('Pick reference date from calendar');

    fireEvent.change(targetPicker, { target: { value: '2026-11-01' } });
    fireEvent.change(referencePicker, { target: { value: '2026-12-02' } });

    const targetInput = screen.getByLabelText(/^Target date/i) as HTMLInputElement;
    const referenceInput = screen.getByLabelText(/^Reference date/i) as HTMLInputElement;

    expect(targetInput.value).toBe('01/11/2026');
    expect(referenceInput.value).toBe('02/12/2026');
  });

  it('swaps dates and resets to today', async () => {
    const user = userEvent.setup();
    renderPage();

    const targetInput = screen.getByLabelText(/^Target date/i) as HTMLInputElement;
    const referenceInput = screen.getByLabelText(/^Reference date/i) as HTMLInputElement;

    fireEvent.change(targetInput, { target: { value: '01/01/2025' } });
    fireEvent.change(referenceInput, { target: { value: '01/01/2026' } });

    await user.click(screen.getByRole('button', { name: 'Swap dates' }));
    expect(targetInput.value).toBe('01/01/2026');
    expect(referenceInput.value).toBe('01/01/2025');

    await user.click(screen.getByRole('button', { name: /Reset to today/i }));
    const today = formatDateInput(new Date(), 'DD/MM/YYYY');
    expect(targetInput.value).toBe(today);
    expect(referenceInput.value).toBe(today);
  });

  it('applies quick preset buttons and shows validation error when cleared', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '30 days ago' }));
    expect(screen.getByText('Past')).toBeInTheDocument();
    expect(screen.getAllByText('30').length).toBeGreaterThanOrEqual(1);

    const targetInput = screen.getByLabelText(/^Target date/i);
    fireEvent.change(targetInput, { target: { value: '' } });
    expect(screen.getByText('Select or enter a target date.')).toBeInTheDocument();
  });

  it('copies summary and detail rows and uses the Today shortcut', async () => {
    const user = userEvent.setup();
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderPage();

    const referenceInput = screen.getByLabelText(/^Reference date/i) as HTMLInputElement;
    fireEvent.change(referenceInput, { target: { value: '01/01/2020' } });
    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(referenceInput.value).toBe(formatDateInput(new Date(), 'DD/MM/YYYY'));

    await user.click(screen.getByRole('button', { name: 'Copy summary' }));
    expect(writeText).toHaveBeenCalledWith('Same day (0 days difference)');

    await user.click(screen.getByTitle('Copy Total days'));
    expect(writeText).toHaveBeenCalledWith('0');
  });

  it('calculates a target date from custom days ago and days ahead', async () => {
    const user = userEvent.setup();
    renderPage();

    const targetInput = screen.getByLabelText(/^Target date/i) as HTMLInputElement;
    const referenceInput = screen.getByLabelText(/^Reference date/i) as HTMLInputElement;
    const customInput = screen.getByLabelText(/Custom days from reference/i) as HTMLInputElement;
    const daysAgoBtn = screen.getByRole('button', { name: 'Days ago' });
    const daysAheadBtn = screen.getByRole('button', { name: 'Days ahead' });

    expect(daysAgoBtn).toBeDisabled();
    expect(daysAheadBtn).toBeDisabled();

    fireEvent.change(referenceInput, { target: { value: '02/12/2026' } });
    fireEvent.change(customInput, { target: { value: '30' } });

    expect(daysAgoBtn).toBeEnabled();
    await user.click(daysAgoBtn);
    expect(targetInput.value).toBe('02/11/2026');
    expect(screen.getByText('Past')).toBeInTheDocument();
    expect(screen.getByText('30')).toBeInTheDocument();

    fireEvent.change(customInput, { target: { value: '45' } });
    await user.click(daysAheadBtn);
    expect(targetInput.value).toBe('16/01/2027');
    expect(screen.getByText('Future')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
  });
});
