import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Sidebar } from '@/components/Sidebar';
import { SidebarProvider } from '@/components/SidebarContext';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

describe('Sidebar', () => {
  beforeEach(() => {
    mockPathname = '/';
    localStorage.clear();
  });

  it('shows loading spinner on clicked nav item and clears when pathname updates', () => {
    const { rerender } = render(
      <SidebarProvider>
        <Sidebar />
      </SidebarProvider>
    );

    const mdLink = screen.getByText('Markdown Viewer').closest('a') as HTMLAnchorElement;
    fireEvent.click(mdLink);
    expect(mdLink.querySelector('.animate-spin')).toBeInTheDocument();

    mockPathname = '/markdown-viewer';
    rerender(
      <SidebarProvider>
        <Sidebar />
      </SidebarProvider>
    );
    expect(mdLink.querySelector('.animate-spin')).not.toBeInTheDocument();
  });

  it('shows loading spinner in collapsed sidebar mode as well', () => {
    render(
      <SidebarProvider>
        <Sidebar />
      </SidebarProvider>
    );

    fireEvent.click(screen.getByLabelText('Collapse sidebar'));
    const htmlLink = screen.getByTitle('HTML Viewer');
    fireEvent.click(htmlLink);
    expect(htmlLink.querySelector('.animate-spin')).toBeInTheDocument();
  });
});
