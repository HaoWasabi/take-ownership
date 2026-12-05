import { describe, it, expect } from 'vitest';
import { formatMoney } from '../components/Money';

describe('formatMoney', () => {
  it('formats zero', () => {
    const result = formatMoney(0);
    expect(result).toContain('₫');
  });

  it('formats integer VND', () => {
    const result = formatMoney(190000);
    expect(result).toContain('₫');
    expect(result).toContain('190');
  });

  it('formats large amounts', () => {
    const result = formatMoney(14900000);
    expect(result).toContain('₫');
    expect(result).toContain('14');
  });
});
