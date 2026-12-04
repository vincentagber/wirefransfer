import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PlansClient from '@/app/plans/PlansClient';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('plans currency selection', () => {
  it('updates the Pro price and uses the single checkout action for each currency', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Checkout unavailable.' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <PlansClient
        email="customer@example.com"
        currentPlan="free"
        billingError={false}
      />
    );

    expect(screen.getByText('$10')).toBeTruthy();
    expect(screen.getByText('/ month')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Choose Pro (USD)' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Choose Pro (USD)' }));

    await screen.findByRole('alert');
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/billing/checkout',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ plan: 'pro', type: 'subscription', currency: 'USD' }),
      })
    );

    fireEvent.click(
      within(screen.getByRole('radiogroup', { name: 'Plan currency' })).getByRole('radio', {
        name: 'NGN',
      })
    );

    expect(screen.getByText('₦15,000')).toBeTruthy();
    expect(screen.getByText('one-time')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /Pay .* once/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Choose Pro (NGN)' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        '/api/billing/checkout',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ plan: 'pro', type: 'one_time', currency: 'NGN' }),
        })
      );
    });
  });
});
