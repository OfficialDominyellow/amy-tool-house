export type RepaymentMethod = 'equal-payment' | 'equal-principal';

export interface RefinanceInput {
  loanBalance: number; // 원
  currentStartDate: string; // 기존 대출 받은 날 (YYYY-MM-DD)
  currentTotalMonths: number; // 기존 대출 총 만기 (개월, 예: 360)
  currentRate: number; // %
  currentRepaymentMethod: RepaymentMethod;
  newTotalMonths: number; // 갈아탈 대출 만기 (개월, 예: 360)
  newRate: number; // %
  newRepaymentMethod: RepaymentMethod;
  prepaymentFeeRate: number; // %
  extraCost: number; // 원 (인지세 등)
}

export interface RefinanceChartPoint {
  month: number;
  label: string;
  기존누적이자: number;
  대환후누적이자: number;
  누적순절감액: number;
  기존누적원리금: number;
  대환후누적원리금: number;
  누적원리금차이: number;
  기존월상환액: number;
  대환후월상환액: number;
}

export interface RefinanceResult {
  remainingMonths: number;
  currentFirstMonthPayment: number;
  newFirstMonthPayment: number;
  firstMonthSavings: number;
  initialSwitchCost: number;
  breakEvenMonths: number | null;
  totalNetSavings: number;
  chartData: RefinanceChartPoint[];
}

export function getRemainingMonths(
  startDateStr: string,
  totalMonths: number,
  today: Date = new Date()
): number {
  const [y, m] = startDateStr.split('-').map(Number);
  if (!y || !m) return Math.max(1, totalMonths);
  const elapsed = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  return Math.max(1, totalMonths - Math.max(0, elapsed));
}

function simulateLoanSchedule(
  principal: number,
  annualRatePercent: number,
  months: number,
  method: RepaymentMethod
): {
  firstMonthPayment: number;
  cumulativeInterest: number[];
  cumulativeTotal: number[];
  monthlyPayments: number[];
} {
  if (principal <= 0 || months <= 0) {
    return {
      firstMonthPayment: 0,
      cumulativeInterest: [0],
      cumulativeTotal: [0],
      monthlyPayments: [0],
    };
  }

  const r = annualRatePercent / 100 / 12;
  const cumulativeInterest: number[] = [0];
  const cumulativeTotal: number[] = [0];
  const monthlyPayments: number[] = [0];
  let remaining = principal;
  let totalInterest = 0;
  let totalPaid = 0;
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
      totalPaid += payment;
      cumulativeInterest.push(Math.round(totalInterest));
      cumulativeTotal.push(Math.round(totalPaid));
      monthlyPayments.push(Math.round(payment));
    }
  } else {
    const monthlyPrincipal = principal / months;
    for (let m = 1; m <= months; m++) {
      const interest = remaining * r;
      const payment = monthlyPrincipal + interest;
      if (m === 1) {
        firstMonthPayment = Math.round(payment);
      }
      remaining = Math.max(0, remaining - monthlyPrincipal);
      totalInterest += interest;
      totalPaid += payment;
      cumulativeInterest.push(Math.round(totalInterest));
      cumulativeTotal.push(Math.round(totalPaid));
      monthlyPayments.push(Math.round(payment));
    }
  }

  return { firstMonthPayment, cumulativeInterest, cumulativeTotal, monthlyPayments };
}

export function calculateRefinance(input: RefinanceInput): RefinanceResult {
  const remainingMonths = getRemainingMonths(input.currentStartDate, input.currentTotalMonths);
  const newMonths = Math.max(1, Math.round(input.newTotalMonths));

  const before = simulateLoanSchedule(
    input.loanBalance,
    input.currentRate,
    remainingMonths,
    input.currentRepaymentMethod
  );
  const after = simulateLoanSchedule(
    input.loanBalance,
    input.newRate,
    newMonths,
    input.newRepaymentMethod
  );

  const prepaymentFee = Math.round(input.loanBalance * (input.prepaymentFeeRate / 100));
  const initialSwitchCost = prepaymentFee + input.extraCost;

  const compareMonths = Math.min(remainingMonths, newMonths);
  let breakEvenMonths: number | null = null;
  for (let m = 1; m <= compareMonths; m++) {
    const netSavingsAtM =
      before.cumulativeInterest[m] - after.cumulativeInterest[m] - initialSwitchCost;
    if (netSavingsAtM >= 0) {
      breakEvenMonths = m;
      break;
    }
  }

  const totalNetSavings =
    before.cumulativeInterest[remainingMonths] -
    after.cumulativeInterest[newMonths] -
    initialSwitchCost;

  const chartData: RefinanceChartPoint[] = [];
  const maxChartMonths = Math.min(compareMonths, 60);
  const step = Math.max(1, Math.floor(maxChartMonths / 10));

  for (let m = 0; m <= maxChartMonths; m += step) {
    const beforeInt = before.cumulativeInterest[m];
    const afterInt = after.cumulativeInterest[m];
    const beforeTot = before.cumulativeTotal[m];
    const afterTot = after.cumulativeTotal[m];
    chartData.push({
      month: m,
      label: m === 0 ? '시작' : `${m}개월`,
      기존누적이자: beforeInt,
      대환후누적이자: afterInt,
      누적순절감액: beforeInt - afterInt - initialSwitchCost,
      기존누적원리금: beforeTot,
      대환후누적원리금: afterTot,
      누적원리금차이: beforeTot - afterTot - initialSwitchCost,
      기존월상환액: before.monthlyPayments[m === 0 ? 1 : m] ?? before.firstMonthPayment,
      대환후월상환액: after.monthlyPayments[m === 0 ? 1 : m] ?? after.firstMonthPayment,
    });
  }

  return {
    remainingMonths,
    currentFirstMonthPayment: before.firstMonthPayment,
    newFirstMonthPayment: after.firstMonthPayment,
    firstMonthSavings: before.firstMonthPayment - after.firstMonthPayment,
    initialSwitchCost,
    breakEvenMonths,
    totalNetSavings,
    chartData,
  };
}
