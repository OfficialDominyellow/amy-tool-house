import type { LawPolicyVersion, TaxBracket } from './types';

export const BASIC_DEDUCTION_AMOUNT = 2_500_000; // 연 250만원 기본공제

/**
 * 소득세법 제55조 기본세율 (2023.01.01 이후 양도분 기준)
 */
export const PROGRESSIVE_TAX_BRACKETS: TaxBracket[] = [
  { upTo: 14_000_000, rate: 6, deduction: 0 },
  { upTo: 50_000_000, rate: 15, deduction: 1_260_000 },
  { upTo: 88_000_000, rate: 24, deduction: 5_760_000 },
  { upTo: 150_000_000, rate: 35, deduction: 15_440_000 },
  { upTo: 300_000_000, rate: 38, deduction: 19_940_000 },
  { upTo: 500_000_000, rate: 40, deduction: 25_940_000 },
  { upTo: 1_000_000_000, rate: 42, deduction: 35_940_000 },
  { upTo: Infinity, rate: 45, deduction: 65_940_000 },
];

export const POLICY_2027: LawPolicyVersion = {
  id: 'policy-until-2027',
  name: '현행 장기보유특별공제 (~2027년 양도분)',
  shortName: '~2027년 (현행)',
  status: 'enacted',
  statusLabel: '현행 유지 (~2027)',
  effectiveFrom: '2023-01-01',
  effectiveTo: '2027-12-31',
  summary:
    '1세대 1주택 12억원 비과세, 보유 연 4%(최대 40%) + 거주 연 4%(최대 40%) 합산 최대 80% 공제가 적용되며 공제액 한도 제한이 없습니다.',
  legalBasis: '소득세법 제89조, 제95조 (장기보유특별공제)',
  transitionalRule: '2027년 12월 31일까지 양도(잔금 청산) 시 현행 보유+거주 공제율 적용',
  oneHouseExemptLimit: 1_200_000_000,
  oneHouseHoldingRatePerYear: 4,
  oneHouseMaxHoldingRate: 40,
  oneHouseResidenceRatePerYear: 4,
  oneHouseMaxResidenceRate: 40,
  oneHouseMaxDeductionRate: 80,
  deductionCapAmount: Infinity,
  generalRatePerYear: 2,
  generalMaxDeductionRate: 30,
};

export const POLICY_2028: LawPolicyVersion = {
  id: 'policy-2028-transition',
  name: '2028년 전환기 개편 (보유 축소 · 거주 확대)',
  shortName: '2028년 (전환기)',
  status: 'transitional',
  statusLabel: '2028년 전환기',
  effectiveFrom: '2028-01-01',
  effectiveTo: '2028-12-31',
  summary:
    '보유 공제가 연 2%(최대 20%)로 절반 축소되고 거주 공제가 연 6%(최대 60%)로 확대됩니다. 과세대상 양도차익 기준 20억원 공제 한도가 신설됩니다.',
  legalBasis: '소득세법 개정안 (장기거주소득공제 단계적 전환)',
  transitionalRule: '2028년 1월 1일 ~ 12월 31일 양도분 적용 (보유 2% + 거주 6%, 한도 20억원)',
  oneHouseExemptLimit: 1_200_000_000,
  oneHouseHoldingRatePerYear: 2,
  oneHouseMaxHoldingRate: 20,
  oneHouseResidenceRatePerYear: 6,
  oneHouseMaxResidenceRate: 60,
  oneHouseMaxDeductionRate: 80,
  deductionCapAmount: 2_000_000_000,
  generalRatePerYear: 1,
  generalMaxDeductionRate: 30,
};

export const POLICY_2029_PLUS: LawPolicyVersion = {
  id: 'policy-2029-onward',
  name: '2029년 이후 장기거주소득공제 (거주만 인정)',
  shortName: '2029년~ (거주만)',
  status: 'reformed',
  statusLabel: '2029년~ 본격 시행',
  effectiveFrom: '2029-01-01',
  effectiveTo: null,
  summary:
    '보유 기간 공제가 완전 폐지되고 실제 거주 기간만 연 8%(최대 80%) 공제됩니다. 과세대상 양도차익 기준 10억원 공제 한도가 적용됩니다.',
  legalBasis: '소득세법 개정안 (주택 장기거주소득공제 일원화)',
  transitionalRule: '2029년 1월 1일 이후 양도분부터 보유 공제 폐지, 실거주 기간만 인정 (한도 10억원)',
  oneHouseExemptLimit: 1_200_000_000,
  oneHouseHoldingRatePerYear: 0,
  oneHouseMaxHoldingRate: 0,
  oneHouseResidenceRatePerYear: 8,
  oneHouseMaxResidenceRate: 80,
  oneHouseMaxDeductionRate: 80,
  deductionCapAmount: 1_000_000_000,
  generalRatePerYear: 0,
  generalMaxDeductionRate: 30,
};

export function getPolicyForTransferDate(transferDate: string): LawPolicyVersion {
  const year = Number(transferDate.slice(0, 4));
  if (!Number.isFinite(year) || year <= 2027) {
    return POLICY_2027;
  }
  if (year === 2028) {
    return POLICY_2028;
  }
  return POLICY_2029_PLUS;
}
