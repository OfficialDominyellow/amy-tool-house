export interface HousingCompareInput {
  jeonseDeposit: number; // 원
  jeonseLoanAmount: number; // 원
  jeonseLoanRate: number; // %
  opportunityReturnRate: number; // % (내 현금 기회비용 연 수익률)
  wolseDeposit: number; // 원
  monthlyRent: number; // 원
  applyTaxCredit: boolean; // 월세 세액공제 적용 여부 (15% 가정)
}

export interface HousingCompareResult {
  jeonseMonthlyLoanInterest: number;
  jeonseMonthlyOpportunityCost: number;
  jeonseTotalMonthlyCost: number;
  wolseMonthlyRent: number;
  wolseMonthlyOpportunityCost: number;
  wolseTaxCreditSavings: number;
  wolseTotalMonthlyCost: number;
  cheaperOption: 'jeonse' | 'wolse' | 'equal';
  monthlyDifference: number;
  yearlyDifference: number;
}

export function calculateHousingCompare(input: HousingCompareInput): HousingCompareResult {
  const jeonseOwnCash = Math.max(0, input.jeonseDeposit - input.jeonseLoanAmount);
  const jeonseMonthlyLoanInterest = Math.round(
    (input.jeonseLoanAmount * (input.jeonseLoanRate / 100)) / 12
  );
  const jeonseMonthlyOpportunityCost = Math.round(
    (jeonseOwnCash * (input.opportunityReturnRate / 100)) / 12
  );
  const jeonseTotalMonthlyCost = jeonseMonthlyLoanInterest + jeonseMonthlyOpportunityCost;

  const wolseMonthlyOpportunityCost = Math.round(
    (input.wolseDeposit * (input.opportunityReturnRate / 100)) / 12
  );
  const wolseTaxCreditSavings = input.applyTaxCredit ? Math.round(input.monthlyRent * 0.15) : 0;
  const wolseTotalMonthlyCost = Math.max(
    0,
    input.monthlyRent + wolseMonthlyOpportunityCost - wolseTaxCreditSavings
  );

  const diff = jeonseTotalMonthlyCost - wolseTotalMonthlyCost;
  const cheaperOption = diff < 0 ? 'jeonse' : diff > 0 ? 'wolse' : 'equal';

  return {
    jeonseMonthlyLoanInterest,
    jeonseMonthlyOpportunityCost,
    jeonseTotalMonthlyCost,
    wolseMonthlyRent: input.monthlyRent,
    wolseMonthlyOpportunityCost,
    wolseTaxCreditSavings,
    wolseTotalMonthlyCost,
    cheaperOption,
    monthlyDifference: Math.abs(diff),
    yearlyDifference: Math.abs(diff) * 12,
  };
}
