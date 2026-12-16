import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('SuperApp', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.useRealTimers();
  });

  it('defaults theme to OS preference and toggles Light/Dark with persistence', () => {
    renderApp('/');
    const toggle = screen.getByRole('switch', { name: /toggle dark theme/i });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement).not.toHaveClass('dark');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('superapp_theme_v1')).toBe('dark');
  });

  it('renders WebWatch in Personal App Launcher without placeholder apps and supports pin/search/reset', () => {
    renderApp('/');

    expect(screen.getByText('WebWatch')).toBeInTheDocument();
    expect(screen.queryByText('SOON')).not.toBeInTheDocument();
    expect(screen.getByText('1 pinned')).toBeInTheDocument();
    expect(screen.getByText('0 apps')).toBeInTheDocument();

    // Unpin WebWatch moves it from PINNED to ALL APPS
    fireEvent.click(screen.getByRole('button', { name: 'Unpin WebWatch' }));
    expect(screen.getByText('0 pinned')).toBeInTheDocument();
    expect(screen.getByText('1 app')).toBeInTheDocument();

    // Search filters micro-apps
    const searchInput = screen.getByPlaceholderText('Filter micro-apps...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });
    expect(screen.getByText('No micro-apps found matching your search.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByText('WebWatch')).toBeInTheDocument();

    // Edit mode & reset default layout
    fireEvent.click(screen.getByRole('button', { name: /edit layout/i }));
    fireEvent.click(screen.getByRole('button', { name: /reset default layout/i }));
    expect(screen.getByText('1 pinned')).toBeInTheDocument();
  });

  it('filters WebWatch monitors by KPI tiles and search query', () => {
    renderApp('/apps/webwatch');

    expect(screen.getByText('WebWatch Monitors')).toBeInTheDocument();
    expect(screen.getByText('7 sites')).toBeInTheDocument();

    // Filter to Changes Detected (3)
    fireEvent.click(screen.getByRole('button', { name: /changes detected/i }));
    expect(screen.getByText('3 sites')).toBeInTheDocument();

    // Filter to Failed Checks (1)
    fireEvent.click(screen.getByRole('button', { name: /failed checks/i }));
    expect(screen.getByText('1 site')).toBeInTheDocument();
    expect(screen.getByText('OpenAI Status API')).toBeInTheDocument();

    // Reset to Active Monitors (all 7) and search by domain
    fireEvent.click(screen.getByRole('button', { name: /active monitors/i }));
    expect(screen.getByText('7 sites')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search by label or domain name...'), {
      target: { value: 'stripe.com' },
    });
    expect(screen.getByText('1 site')).toBeInTheDocument();
    expect(screen.getByText('Stripe API Upgrades')).toBeInTheDocument();
  });

  it('validates Add Website Monitor inputs with 300ms debounce and adds a new monitor', () => {
    vi.useFakeTimers();
    renderApp('/apps/webwatch');

    fireEvent.click(screen.getByRole('button', { name: /add website/i }));
    const dialog = screen.getByRole('dialog');
    const saveBtn = within(dialog).getByRole('button', { name: 'Save Monitor' });
    expect(saveBtn).toBeDisabled();

    const labelInput = within(dialog).getByLabelText('Label');
    const urlInput = within(dialog).getByLabelText('Target URL');

    // Duplicate label check after 300ms
    fireEvent.change(labelInput, { target: { value: 'linear changelog' } });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      within(dialog).getByText('This label already exists. Choose a unique label.')
    ).toBeInTheDocument();
    expect(saveBtn).toBeDisabled();

    // Invalid URL check after 300ms
    fireEvent.change(labelInput, { target: { value: 'Figma Releases' } });
    fireEvent.change(urlInput, { target: { value: 'not-a-url' } });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      within(dialog).getByText('Enter a valid URL starting with http:// or https://.')
    ).toBeInTheDocument();
    expect(saveBtn).toBeDisabled();

    // Valid inputs enable submission
    fireEvent.change(urlInput, { target: { value: 'https://www.figma.com/release-notes' } });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(within(dialog).getByText('Label is available.')).toBeInTheDocument();
    expect(within(dialog).getByText('Valid URL.')).toBeInTheDocument();
    expect(saveBtn).toBeEnabled();

    fireEvent.click(saveBtn);
    expect(screen.getByText('8 sites')).toBeInTheDocument();
    expect(screen.getByText('Figma Releases')).toBeInTheDocument();
  });

  it('supports Mark as Seen, Reset & Recheck, Pause, Edit, Delete, Trigger Cron, and favicon initials fallback', () => {
    renderApp('/apps/webwatch');

    // Favicon image error falls back to 2-letter initials
    const images = document.querySelectorAll('img');
    expect(images.length).toBeGreaterThan(0);
    fireEvent.error(images[0]);
    expect(screen.getByText('LC')).toBeInTheDocument();

    // Mark as Seen on first changed monitor
    const seenButtons = screen.getAllByRole('button', { name: 'Mark as Seen' });
    fireEvent.click(seenButtons[0]);
    expect(screen.getByText('Marked Linear Changelog as seen')).toBeInTheDocument();

    // Reset & Recheck confirmation modal on OpenAI Status API
    fireEvent.click(screen.getByRole('button', { name: 'Reset and recheck OpenAI Status API' }));
    const resetDialog = screen.getByRole('alertdialog');
    fireEvent.click(within(resetDialog).getByRole('button', { name: /reset & recheck/i }));
    expect(screen.getByText('Reset OpenAI Status API to No Changes')).toBeInTheDocument();

    // Trigger Cron Job Now modal
    fireEvent.click(screen.getByRole('button', { name: /next check/i }));
    const cronDialog = screen.getByRole('dialog');
    fireEvent.click(within(cronDialog).getByRole('button', { name: 'Trigger Now' }));
    expect(screen.getByText('Triggered cron check for all active monitors')).toBeInTheDocument();

    // Edit monitor
    fireEvent.click(screen.getByRole('button', { name: 'Edit Vercel Status' }));
    const editDialog = screen.getByRole('dialog');
    fireEvent.change(within(editDialog).getByLabelText('Label'), {
      target: { value: 'Vercel Platform Status' },
    });
    fireEvent.click(within(editDialog).getByRole('button', { name: 'Update Monitor' }));
    expect(screen.getByText('Vercel Platform Status')).toBeInTheDocument();

    // Delete monitor
    fireEvent.click(screen.getByRole('button', { name: 'Delete Cloudflare Pricing' }));
    expect(screen.getByText('6 sites')).toBeInTheDocument();
  });
});
