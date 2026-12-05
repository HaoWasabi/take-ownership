import { describe, it, expect } from 'vitest';

// Mirror of backend shipping/stock rules for frontend validation
const SHIPPING_FREE = 500_000;
const SHIPPING_FEE = 30_000;

function calculateShipping(subtotal: number): number {
  return subtotal >= SHIPPING_FREE ? 0 : SHIPPING_FEE;
}

describe('calculateShipping', () => {
  it('free when at threshold', () => {
    expect(calculateShipping(500_000)).toBe(0);
  });

  it('free when above threshold', () => {
    expect(calculateShipping(1_000_000)).toBe(0);
  });

  it('charges fee when below threshold', () => {
    expect(calculateShipping(499_999)).toBe(30_000);
  });

  it('charges fee for zero subtotal', () => {
    expect(calculateShipping(0)).toBe(30_000);
  });
});
