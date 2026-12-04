import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PlansClient from '@/app/plans/PlansClient';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('plans currency selection', () => {
  it('updates the displayed amount and sends the selected one-time currency to checkout', async () => {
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

    fireEvent.click(screen.getByRole('radio', { name: 'NGN' }));

    const payButton = screen.getByRole('button', { name: 'Pay ₦15,000 once' });
    fireEvent.click(payButton);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/billing/checkout',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ plan: 'pro', type: 'one_time', currency: 'NGN' }),
        })
      );
    });
  });
});
