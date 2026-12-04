export type PropertyType = 'apartment' | 'villa' | 'officetel';

export interface PurchaseCostInput {
  purchasePrice: number; // 원
  propertyType: PropertyType;
  houseCountAfterPurchase: 1 | 2 | 3;
  isAdjustedArea: boolean;
  isFirstTimeBuyer: boolean;
  areaOver85: boolean;
  includeBrokerage: boolean;
  includeLegalFee: boolean;
  includeHousingBond: boolean;
  bondDiscountRate: number; // 국민주택채권 할인율 (%)
}

export interface CostItem {
  id: string;
  label: string;
  category: 'tax' | 'fee' | 'bond';
  amount: number;
  rateDescription: string;
  note?: string;
  isEstimated?: boolean;
}

export interface PurchaseCostResult {
  items: CostItem[];
  totalTax: number;
  totalFees: number;
  totalBondCost: number;
  totalAdditionalCost: number;
  totalRequiredCash: number;
  warnings: string[];
  validationErrors: string[];
}
