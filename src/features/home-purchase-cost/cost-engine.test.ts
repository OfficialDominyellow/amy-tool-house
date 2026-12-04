import { describe, expect, it } from 'vitest';
import { calculatePurchaseCosts, getAcquisitionTaxRate } from './cost-engine';
import type { PurchaseCostInput } from './types';

const baseInput: PurchaseCostInput = {
  purchasePrice: 500_000_000,
  propertyType: 'apartment',
  houseCountAfterPurchase: 1,
  isAdjustedArea: false,
  isFirstTimeBuyer: false,
  areaOver85: false,
  includeBrokerage: true,
  includeLegalFee: true,
  includeHousingBond: true,
  bondDiscountRate: 7.5,
};

describe('cost-engine', () => {
  it('returns 1% acquisition tax for 1-house under 600M KRW', () => {
    const { rate } = getAcquisitionTaxRate(baseInput);
    expect(rate).toBe(1.0);
  });

  it('applies first-time buyer exemption up to 2M KRW', () => {
    const normal = calculatePurchaseCosts(baseInput);
    const firstTime = calculatePurchaseCosts({ ...baseInput, isFirstTimeBuyer: true });
    expect(firstTime.totalTax).toBeLessThan(normal.totalTax);
  });

  it('applies 8% acquisition tax for 2-house in adjusted area', () => {
    const { rate } = getAcquisitionTaxRate({
      ...baseInput,
      houseCountAfterPurchase: 2,
      isAdjustedArea: true,
    });
    expect(rate).toBe(8.0);
  });

  it('validates invalid purchase price', () => {
    const result = calculatePurchaseCosts({ ...baseInput, purchasePrice: 0 });
    expect(result.validationErrors.length).toBeGreaterThan(0);
  });
});
