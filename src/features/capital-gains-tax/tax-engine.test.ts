import { describe, expect, it } from 'vitest';
import {
  calculateCapitalGainsTax,
  calculateHoldingYears,
  calculateTimelineComparison,
} from './tax-engine';
import type { TaxInput } from './types';

const baseInput: TaxInput = {
  acquisitionDate: '2019-01-01',
  transferDate: '2027-06-01',
  acquisitionPrice: 700_000_000,
  transferPrice: 1_500_000_000,
  necessaryExpenses: 25_000_000,
  houseCount: 1,
  isOneHouseholdOneHouse: true,
  residenceYears: 3,
  isAdjustedArea: true,
  applyLongTermDeduction: true,
};

describe('tax-engine (2027-2029 rules)', () => {
  it('calculates holding years accurately', () => {
    expect(calculateHoldingYears('2019-01-01', '2027-06-01')).toBe(8);
    expect(calculateHoldingYears('2027-06-01', '2025-01-01')).toBe(0);
  });

  it('applies 4% holding + 4% residence in 2027', () => {
    const result = calculateCapitalGainsTax(baseInput);
    // 8 years holding (32%) + 3 years residence (12%) = 44%
    expect(result.longTermDeductionRate).toBe(44);
    expect(result.appliedPolicy.id).toBe('policy-until-2027');
  });

  it('applies 2% holding + 6% residence in 2028', () => {
    const result = calculateCapitalGainsTax({ ...baseInput, transferDate: '2028-06-01' });
    // 9 years holding (18%) + 3 years residence (18%) = 36%
    expect(result.longTermDeductionRate).toBe(36);
    expect(result.appliedPolicy.id).toBe('policy-2028-transition');
  });

  it('applies 0% holding + 8% residence in 2029+', () => {
    const result = calculateCapitalGainsTax({ ...baseInput, transferDate: '2029-06-01' });
    // 0% holding + 3 years residence (24%) = 24%
    expect(result.longTermDeductionRate).toBe(24);
    expect(result.appliedPolicy.id).toBe('policy-2029-onward');
  });

  it('generates 4 timeline comparison points', () => {
    const timeline = calculateTimelineComparison(baseInput);
    expect(timeline).toHaveLength(4);
    expect(timeline[0].incomeTax).toBeLessThan(timeline[2].incomeTax);
  });
});
