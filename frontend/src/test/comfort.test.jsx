import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComfortProvider } from '../context/ComfortContext';
import { ComfortButton, ComfortDrawer } from '../components/ComfortButton';

describe('Wings Display Comfort System', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-text-scale');
    document.documentElement.removeAttribute('data-reduced-motion');
    vi.useRealTimers();
  });

  it('switches themes, updates CSS dataset attributes, and persists to localStorage', () => {
    render(
      <ComfortProvider>
        <ComfortButton />
        <ComfortDrawer />
      </ComfortProvider>
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Open Wings Display Comfort settings/i })[0]);
    expect(screen.getByText('Wings Comfort')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Night' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('night');

    const stored = JSON.parse(localStorage.getItem('tw_display_comfort_v1'));
    expect(stored.theme).toBe('night');

    fireEvent.change(screen.getByLabelText(/Warmth Tint/i), { target: { value: '45' } });
    fireEvent.change(screen.getByLabelText(/Visual Brightness/i), { target: { value: '85' } });
    expect(document.documentElement.style.getPropertyValue('--tw-warmth-tint')).toBe(
      'rgba(210, 146, 86, 0.045)'
    );
    expect(document.documentElement.style.getPropertyValue('--tw-brightness')).toBe('0.85');

    fireEvent.click(screen.getByLabelText(/Larger Text/i));
    expect(document.documentElement.getAttribute('data-text-scale')).toBe('large');

    fireEvent.click(screen.getByLabelText(/Reduced Motion/i));
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: /Reset to Defaults/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
    expect(document.documentElement.getAttribute('data-text-scale')).toBeNull();
  });

  it('triggers a gentle break reminder after configured interval', () => {
    vi.useFakeTimers();

    render(
      <ComfortProvider>
        <ComfortButton />
        <ComfortDrawer />
      </ComfortProvider>
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Open Wings Display Comfort settings/i })[0]);
    fireEvent.change(screen.getByLabelText(/Screen Break Reminder Interval/i), {
      target: { value: '15' },
    });

    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 200);
    });

    expect(screen.getByText(/Time for a gentle screen break/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dismiss reminder/i }));
    expect(screen.queryByText(/Time for a gentle screen break/i)).not.toBeInTheDocument();
  });
});
