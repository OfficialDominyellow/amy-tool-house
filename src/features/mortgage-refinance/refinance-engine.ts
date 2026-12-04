export interface RefinanceInput {
  loanBalance: number; // 원
  remainingYears: number;
  currentRate: number; // %
  newRate: number; // %
  prepaymentFeeRate: number; // %
  extraCost: number; // 원 (인지세 등)
}

export interface RefinanceChartPoint {
  month: number;
  label: string;
  누적절감액: number;
}

export interface RefinanceResult {
  currentMonthlyPayment: number;
  newMonthlyPayment: number;
  monthlySavings: number;
  initialSwitchCost: number;
  breakEvenMonths: number | null; // null if newRate >= currentRate
  totalNetSavings: number;
  chartData: RefinanceChartPoint[];
}

function calcMonthlyPayment(principal: number, annualRatePercent: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (annualRatePercent <= 0) return Math.round(principal / months);
  const r = annualRatePercent / 100 / 12;
  const factor = Math.pow(1 + r, months);
  return Math.round((principal * r * factor) / (factor - 1));
}

export function calculateRefinance(input: RefinanceInput): RefinanceResult {
  const months = Math.max(1, Math.round(input.remainingYears * 12));
  const currentMonthlyPayment = calcMonthlyPayment(input.loanBalance, input.currentRate, months);
  const newMonthlyPayment = calcMonthlyPayment(input.loanBalance, input.newRate, months);

  const monthlySavings = currentMonthlyPayment - newMonthlyPayment;
  const prepaymentFee = Math.round(input.loanBalance * (input.prepaymentFeeRate / 100));
  const initialSwitchCost = prepaymentFee + input.extraCost;

  const breakEvenMonths =
    monthlySavings > 0 ? Math.ceil(initialSwitchCost / monthlySavings) : null;

  const totalNetSavings = monthlySavings * months - initialSwitchCost;

  const chartData: RefinanceChartPoint[] = [];
  const maxChartMonths = Math.min(months, 60);
  const step = Math.max(1, Math.floor(maxChartMonths / 10));

  for (let m = 0; m <= maxChartMonths; m += step) {
    chartData.push({
      month: m,
      label: m === 0 ? '시작' : `${m}개월`,
      누적절감액: monthlySavings * m - initialSwitchCost,
    });
  }

  return {
    currentMonthlyPayment,
    newMonthlyPayment,
    monthlySavings,
    initialSwitchCost,
    breakEvenMonths,
    totalNetSavings,
    chartData,
  };
}
