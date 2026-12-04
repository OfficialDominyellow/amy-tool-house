export type LawStatus = 'enacted' | 'transitional' | 'reformed';

export interface LawPolicyVersion {
  id: string;
  name: string;
  shortName: string;
  status: LawStatus;
  statusLabel: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  summary: string;
  legalBasis: string;
  transitionalRule: string;
  /** 1세대 1주택 비과세 기준금액 (원) */
  oneHouseExemptLimit: number;
  /** 1세대 1주택 보유 연당 공제율 (%) */
  oneHouseHoldingRatePerYear: number;
  /** 1세대 1주택 보유 최대 공제율 (%) */
  oneHouseMaxHoldingRate: number;
  /** 1세대 1주택 거주 연당 공제율 (%) */
  oneHouseResidenceRatePerYear: number;
  /** 1세대 1주택 거주 최대 공제율 (%) */
  oneHouseMaxResidenceRate: number;
  /** 1세대 1주택 합산 최대 공제율 (%) */
  oneHouseMaxDeductionRate: number;
  /** 장기보유(거주)특별공제 한도 (원, Infinity면 무제한) */
  deductionCapAmount: number;
  /** 일반(다주택 등) 장기보유특별공제 연당 공제율 (%) */
  generalRatePerYear: number;
  /** 일반 장기보유특별공제 최대 공제율 (%) */
  generalMaxDeductionRate: number;
}

export interface TaxBracket {
  upTo: number;
  rate: number;
  deduction: number;
}

export interface TaxInput {
  acquisitionDate: string; // YYYY-MM-DD
  transferDate: string; // YYYY-MM-DD
  acquisitionPrice: number; // 원
  transferPrice: number; // 원
  necessaryExpenses: number; // 원
  houseCount: 1 | 2 | 3;
  isOneHouseholdOneHouse: boolean;
  residenceYears: number;
  isAdjustedArea: boolean;
  applyLongTermDeduction: boolean;
}

export interface TaxBreakdown {
  holdingYears: number;
  capitalGain: number;
  exemptGain: number;
  taxableGain: number;
  longTermDeductionRate: number;
  longTermDeductionAmount: number;
  basicDeduction: number;
  taxBase: number;
  taxRate: number;
  progressiveDeduction: number;
  incomeTax: number;
  localIncomeTax: number;
  totalTax: number;
  netProceeds: number;
  appliedPolicy: LawPolicyVersion;
  appliedRules: string[];
  warnings: string[];
  validationErrors: string[];
}

export interface TimelineComparisonPoint {
  label: string;
  transferDate: string;
  incomeTax: number;
  totalTax: number;
  netProceeds: number;
  deductionRate: number;
  policyName: string;
}
