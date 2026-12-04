export type RepaymentMethod = 'equal-payment' | 'equal-principal';

export interface RefinanceInput {
  loanBalance: number; // 원
  remainingYears: number;
  currentRate: number; // %
  newRate: number; // %
  prepaymentFeeRate: number; // %
  extraCost: number; // 원 (인지세 등)
  repaymentMethod: RepaymentMethod;
}

export interface RefinanceChartPoint {
  month: number;
  label: string;
  기존누적이자: number;
  대환후누적이자: number;
  누적순절감액: number;
}

export interface RefinanceResult {
  currentFirstMonthPayment: number;
  newFirstMonthPayment: number;
  firstMonthSavings: number;
  initialSwitchCost: number;
  breakEvenMonths: number | null;
  totalNetSavings: number;
  chartData: RefinanceChartPoint[];
}

function simulateLoanSchedule(
  principal: number,
  annualRatePercent: number,
  months: number,
  method: RepaymentMethod
): { firstMonthPayment: number; cumulativeInterest: number[] } {
  if (principal <= 0 || months <= 0) {
    return { firstMonthPayment: 0, cumulativeInterest: [0] };
  }

  const r = annualRatePercent / 100 / 12;
  const cumulativeInterest: number[] = [0];
  let remaining = principal;
  let totalInterest = 0;
  let firstMonthPayment = 0;

  if (method === 'equal-payment') {
    const payment =
      r <= 0
        ? principal / months
        : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    firstMonthPayment = Math.round(payment);

    for (let m = 1; m <= months; m++) {
      const interest = remaining * r;
      const principalPaid = payment - interest;
      remaining = Math.max(0, remaining - principalPaid);
      totalInterest += interest;
      cumulativeInterest.push(Math.round(totalInterest));
    }
  } else {
    const monthlyPrincipal = principal / months;
    for (let m = 1; m <= months; m++) {
      const interest = remaining * r;
      if (m === 1) {
        firstMonthPayment = Math.round(monthlyPrincipal + interest);
      }
      remaining = Math.max(0, remaining - monthlyPrincipal);
      totalInterest += interest;
      cumulativeInterest.push(Math.round(totalInterest));
    }
  }

  return { firstMonthPayment, cumulativeInterest };
}

export function calculateRefinance(input: RefinanceInput): RefinanceResult {
  const months = Math.max(1, Math.round(input.remainingYears * 12));
  const before = simulateLoanSchedule(
    input.loanBalance,
    input.currentRate,
    months,
    input.repaymentMethod
  );
  const after = simulateLoanSchedule(
    input.loanBalance,
    input.newRate,
    months,
    input.repaymentMethod
  );

  const prepaymentFee = Math.round(input.loanBalance * (input.prepaymentFeeRate / 100));
  const initialSwitchCost = prepaymentFee + input.extraCost;

  let breakEvenMonths: number | null = null;
  for (let m = 1; m <= months; m++) {
    const netSavingsAtM =
      before.cumulativeInterest[m] - after.cumulativeInterest[m] - initialSwitchCost;
    if (netSavingsAtM >= 0) {
      breakEvenMonths = m;
      break;
    }
  }

  const totalNetSavings =
    before.cumulativeInterest[months] - after.cumulativeInterest[months] - initialSwitchCost;

  const chartData: RefinanceChartPoint[] = [];
  const maxChartMonths = Math.min(months, 60);
  const step = Math.max(1, Math.floor(maxChartMonths / 10));

  for (let m = 0; m <= maxChartMonths; m += step) {
    const beforeInt = before.cumulativeInterest[m];
    const afterInt = after.cumulativeInterest[m];
    chartData.push({
      month: m,
      label: m === 0 ? '시작' : `${m}개월`,
      기존누적이자: beforeInt,
      대환후누적이자: afterInt,
      누적순절감액: beforeInt - afterInt - initialSwitchCost,
    });
  }

  return {
    currentFirstMonthPayment: before.firstMonthPayment,
    newFirstMonthPayment: after.firstMonthPayment,
    firstMonthSavings: before.firstMonthPayment - after.firstMonthPayment,
    initialSwitchCost,
    breakEvenMonths,
    totalNetSavings,
    chartData,
  };
}
