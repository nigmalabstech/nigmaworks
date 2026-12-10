import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, STORAGE_KEY, resolveTheme } from './theme';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { setSystemDark } from '@/test/setup';

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
}

const theme = () => document.documentElement.dataset.theme;

describe('theme', () => {
  it('resolves system preference', () => {
    expect(resolveTheme('system', 'dark')).toBe('dark');
    expect(resolveTheme('light', 'dark')).toBe('light');
  });

  it('follows the device theme by default, including live changes', () => {
    setSystemDark(true);
    renderToggle();
    expect(theme()).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Match device' })).toBeChecked();

    act(() => setSystemDark(false));
    expect(theme()).toBe('light');
  });

  it('lets the user override and remembers the choice', async () => {
    renderToggle();
    await userEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(theme()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');

    // An explicit choice ignores later OS changes.
    act(() => setSystemDark(false));
    expect(theme()).toBe('dark');

    await userEvent.click(screen.getByRole('radio', { name: 'Match device' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('restores a saved preference', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    renderToggle();
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
    expect(theme()).toBe('dark');
  });
});
