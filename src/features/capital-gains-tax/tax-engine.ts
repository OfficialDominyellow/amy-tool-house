import {
  BASIC_DEDUCTION_AMOUNT,
  PROGRESSIVE_TAX_BRACKETS,
  getPolicyForTransferDate,
} from './tax-law-config';
import type { TaxBreakdown, TaxInput, TimelineComparisonPoint } from './types';

export function calculateHoldingYears(acquisitionDate: string, transferDate: string): number {
  const start = new Date(acquisitionDate);
  const end = new Date(transferDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  const years = diffMs / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(0, Math.floor(years));
}

export function validateTaxInput(input: TaxInput): string[] {
  const errors: string[] = [];
  if (!input.acquisitionDate || !input.transferDate) {
    errors.push('취득일과 양도일을 모두 입력해 주세요.');
  } else {
    const start = new Date(input.acquisitionDate);
    const end = new Date(input.transferDate);
    if (end < start) {
      errors.push('예상 양도일은 취득일보다 빠를 수 없습니다.');
    }
  }
  if (input.acquisitionPrice < 0 || input.transferPrice < 0 || input.necessaryExpenses < 0) {
    errors.push('금액은 0원 이상이어야 합니다.');
  }
  if (input.residenceYears < 0) {
    errors.push('거주기간은 0년 이상이어야 합니다.');
  }
  return errors;
}

export function calculateCapitalGainsTax(input: TaxInput): TaxBreakdown {
  const appliedPolicy = getPolicyForTransferDate(input.transferDate);
  const validationErrors = validateTaxInput(input);
  const holdingYears = calculateHoldingYears(input.acquisitionDate, input.transferDate);

  const appliedRules: string[] = [];
  const warnings: string[] = [];

  const rawCapitalGain = input.transferPrice - input.acquisitionPrice - input.necessaryExpenses;
  const capitalGain = Math.max(0, rawCapitalGain);

  if (rawCapitalGain <= 0) {
    appliedRules.push('양도차익이 0원 이하이므로 과세 대상 소득이 발생하지 않습니다.');
    return {
      holdingYears,
      capitalGain: 0,
      exemptGain: 0,
      taxableGain: 0,
      longTermDeductionRate: 0,
      longTermDeductionAmount: 0,
      basicDeduction: 0,
      taxBase: 0,
      taxRate: 0,
      progressiveDeduction: 0,
      incomeTax: 0,
      localIncomeTax: 0,
      totalTax: 0,
      netProceeds: Math.max(0, input.transferPrice - input.necessaryExpenses),
      appliedPolicy,
      appliedRules,
      warnings,
      validationErrors,
    };
  }

  let exemptGain = 0;
  let taxableGain = capitalGain;

  const qualifiesOneHouseExemption =
    input.isOneHouseholdOneHouse && input.houseCount === 1 && holdingYears >= 2;

  if (input.isOneHouseholdOneHouse && input.houseCount === 1 && holdingYears < 2) {
    warnings.push('1세대 1주택 비과세는 원칙적으로 2년 이상 보유가 필요합니다.');
  }

  if (qualifiesOneHouseExemption) {
    if (input.transferPrice <= appliedPolicy.oneHouseExemptLimit) {
      exemptGain = capitalGain;
      taxableGain = 0;
      appliedRules.push(
        `1세대 1주택 비과세 적용 (양도가액 ${(appliedPolicy.oneHouseExemptLimit / 100_000_000).toFixed(0)}억원 이하 전액 비과세)`
      );
    } else {
      const taxableRatio =
        (input.transferPrice - appliedPolicy.oneHouseExemptLimit) / input.transferPrice;
      taxableGain = Math.round(capitalGain * taxableRatio);
      exemptGain = capitalGain - taxableGain;
      appliedRules.push(
        `1세대 1주택 고가주택 과세: ${(appliedPolicy.oneHouseExemptLimit / 100_000_000).toFixed(0)}억원 초과분에 대해서만 안분 과세`
      );
    }
  }

  let longTermDeductionRate = 0;

  if (taxableGain > 0 && input.applyLongTermDeduction) {
    if (holdingYears < 3) {
      longTermDeductionRate = 0;
      appliedRules.push('보유기간 3년 미만으로 장기보유특별공제 대상이 아닙니다.');
    } else if (qualifiesOneHouseExemption && input.residenceYears >= 2) {
      const holdYearsCapped = Math.min(10, holdingYears);
      const resYearsCapped = Math.min(10, Math.floor(input.residenceYears));
      const holdRate = Math.min(
        appliedPolicy.oneHouseMaxHoldingRate,
        holdYearsCapped * appliedPolicy.oneHouseHoldingRatePerYear
      );
      const resRate = Math.min(
        appliedPolicy.oneHouseMaxResidenceRate,
        resYearsCapped * appliedPolicy.oneHouseResidenceRatePerYear
      );
      longTermDeductionRate = Math.min(appliedPolicy.oneHouseMaxDeductionRate, holdRate + resRate);

      if (appliedPolicy.oneHouseHoldingRatePerYear === 0) {
        appliedRules.push(
          `2029년~ 장기거주소득공제: 보유 공제 폐지, 거주 ${resYearsCapped}년 × ${appliedPolicy.oneHouseResidenceRatePerYear}% = ${longTermDeductionRate}%`
        );
      } else {
        appliedRules.push(
          `1세대 1주택 공제: 보유 ${holdYearsCapped}년(${holdRate}%) + 거주 ${resYearsCapped}년(${resRate}%) = ${longTermDeductionRate}%`
        );
      }
    } else if (appliedPolicy.generalRatePerYear > 0) {
      const holdYearsCapped = Math.min(15, holdingYears);
      longTermDeductionRate = Math.min(
        appliedPolicy.generalMaxDeductionRate,
        holdYearsCapped * appliedPolicy.generalRatePerYear
      );
      appliedRules.push(
        `일반 장기보유특별공제: 보유 ${holdYearsCapped}년 × 연 ${appliedPolicy.generalRatePerYear}% = ${longTermDeductionRate}%`
      );
    } else {
      longTermDeductionRate = 0;
      appliedRules.push('2029년 이후 비거주/다주택 보유 공제 축소·폐지 기준이 적용되었습니다.');
    }
  }

  const rawDeductionAmount = Math.round(taxableGain * (longTermDeductionRate / 100));
  const longTermDeductionAmount = Math.min(rawDeductionAmount, appliedPolicy.deductionCapAmount);

  if (rawDeductionAmount > appliedPolicy.deductionCapAmount) {
    appliedRules.push(
      `공제 한도(${(appliedPolicy.deductionCapAmount / 100_000_000).toFixed(0)}억원) 적용으로 공제액이 제한되었습니다.`
    );
  }

  const incomeAfterDeduction = Math.max(0, taxableGain - longTermDeductionAmount);
  const basicDeduction =
    incomeAfterDeduction > 0 ? Math.min(incomeAfterDeduction, BASIC_DEDUCTION_AMOUNT) : 0;
  const taxBase = Math.max(0, incomeAfterDeduction - basicDeduction);

  let taxRate = 0;
  let progressiveDeduction = 0;
  let incomeTax = 0;

  if (taxBase > 0) {
    const bracket =
      PROGRESSIVE_TAX_BRACKETS.find((b) => taxBase <= b.upTo) ??
      PROGRESSIVE_TAX_BRACKETS[PROGRESSIVE_TAX_BRACKETS.length - 1];

    taxRate = bracket.rate;
    progressiveDeduction = bracket.deduction;
    incomeTax = Math.max(0, Math.round(taxBase * (taxRate / 100) - progressiveDeduction));
  }

  const localIncomeTax = Math.round(incomeTax * 0.1);
  const totalTax = incomeTax + localIncomeTax;
  const netProceeds = Math.max(0, input.transferPrice - input.necessaryExpenses - totalTax);

  return {
    holdingYears,
    capitalGain,
    exemptGain,
    taxableGain,
    longTermDeductionRate,
    longTermDeductionAmount,
    basicDeduction,
    taxBase,
    taxRate,
    progressiveDeduction,
    incomeTax,
    localIncomeTax,
    totalTax,
    netProceeds,
    appliedPolicy,
    appliedRules,
    warnings,
    validationErrors,
  };
}

/**
 * 2027년 / 2028년 / 2029년 / 2029년 이후(2030년) 양도 시점별 세금 변화 비교
 */
export function calculateTimelineComparison(input: TaxInput): TimelineComparisonPoint[] {
  const baseDate = input.transferDate.slice(4); // -MM-DD
  const checkpoints = [
    { label: '2027년 (현행)', transferDate: `2027${baseDate}` },
    { label: '2028년 (전환기)', transferDate: `2028${baseDate}` },
    { label: '2029년 (거주만)', transferDate: `2029${baseDate}` },
    { label: '2030년 (이후)', transferDate: `2030${baseDate}` },
  ];

  return checkpoints.map((cp) => {
    const res = calculateCapitalGainsTax({ ...input, transferDate: cp.transferDate });
    return {
      label: cp.label,
      transferDate: cp.transferDate,
      incomeTax: res.incomeTax,
      totalTax: res.totalTax,
      netProceeds: res.netProceeds,
      deductionRate: res.longTermDeductionRate,
      policyName: res.appliedPolicy.shortName,
    };
  });
}
