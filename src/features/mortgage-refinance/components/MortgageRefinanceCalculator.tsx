import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatKRW, formatManWon } from '@/lib/utils';
import {
  calculateRefinance,
  type RefinanceInput,
  type RepaymentMethod,
} from '../refinance-engine';

const DEFAULT_INPUT: RefinanceInput = {
  loanBalance: 400_000_000, // 4억원
  remainingYears: 25,
  currentRate: 4.5,
  newRate: 3.6,
  prepaymentFeeRate: 1.2,
  extraCost: 500_000, // 50만원
  repaymentMethod: 'equal-payment',
};

export function MortgageRefinanceCalculator() {
  const [input, setInput] = useState<RefinanceInput>(DEFAULT_INPUT);
  const result = useMemo(() => calculateRefinance(input), [input]);

  const updateManWon = (key: 'loanBalance' | 'extraCost', raw: string) => {
    const numeric = Number(raw.replace(/[^0-9]/g, ''));
    setInput((p) => ({ ...p, [key]: (Number.isNaN(numeric) ? 0 : numeric) * 10_000 }));
  };

  const updateNumber = (
    key: 'remainingYears' | 'currentRate' | 'newRate' | 'prepaymentFeeRate',
    raw: string
  ) => {
    const numeric = Number(raw.replace(/[^0-9.]/g, ''));
    setInput((p) => ({ ...p, [key]: Number.isNaN(numeric) ? 0 : numeric }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            주담대 갈아타기 손익분기점 계산기
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            상환 방식과 중도상환수수료를 반영해 대환 전·후 누적이자와 손익분기점을 비교합니다.
          </p>
        </div>
        <Badge
          variant="default"
          className="self-start sm:self-auto bg-blue-50 text-blue-700 border-blue-200"
        >
          {input.repaymentMethod === 'equal-payment' ? '원리금균등상환' : '원금균등상환'}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">대출 조건 입력</CardTitle>
            <CardDescription>금액은 만원 단위로 입력하세요.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">상환 방식</label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'equal-payment', label: '원리금균등상환' },
                    { id: 'equal-principal', label: '원금균등상환' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setInput((p) => ({ ...p, repaymentMethod: m.id as RepaymentMethod }))
                    }
                    className={`rounded-xl py-2.5 px-3 text-xs font-medium border transition-colors cursor-pointer ${
                      input.repaymentMethod === m.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">대출 잔액 (만원)</label>
                <span className="text-xs font-medium text-blue-600">
                  {formatManWon(input.loanBalance)}
                </span>
              </div>
              <input
                type="number"
                inputMode="numeric"
                value={Math.round(input.loanBalance / 10_000)}
                onChange={(e) => updateManWon('loanBalance', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">기존 금리 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={input.currentRate}
                  onChange={(e) => updateNumber('currentRate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">새 금리 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={input.newRate}
                  onChange={(e) => updateNumber('newRate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">남은 기간 (년)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={input.remainingYears}
                  onChange={(e) => updateNumber('remainingYears', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">중도상환수수료 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={input.prepaymentFeeRate}
                  onChange={(e) => updateNumber('prepaymentFeeRate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">기타 부대비용 (만원)</label>
                <span className="text-xs text-slate-500">{formatManWon(input.extraCost)}</span>
              </div>
              <input
                type="number"
                inputMode="numeric"
                value={Math.round(input.extraCost / 10_000)}
                onChange={(e) => updateManWon('extraCost', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
              />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white border-transparent shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-blue-100">손익분기점 도달</CardDescription>
                <CardTitle className="text-2xl text-white">
                  {result.breakEvenMonths !== null
                    ? `${result.breakEvenMonths}개월 후 이득`
                    : '금리 인하 효과 없음'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-blue-100">
                  초기 전환 비용 {formatKRW(result.initialSwitchCost)} 회수 기준
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>첫 달 상환액 절감</CardDescription>
                <CardTitle className="text-2xl text-emerald-700">
                  {formatKRW(result.firstMonthSavings)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-500">
                  기존 {formatKRW(result.currentFirstMonthPayment)} → 변경{' '}
                  {formatKRW(result.newFirstMonthPayment)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                대환 전(Before) · 후(After) 누적이자 및 순절감액(Diff)
              </CardTitle>
              <CardDescription>
                왼쪽 축: 누적이자(Before/After) · 오른쪽 축: 누적 순절감액(Diff)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis
                    yAxisId="left"
                    tickFormatter={(v: number) => `${Math.round(v / 10_000)}만`}
                    tick={{ fontSize: 11 }}
                    width={52}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickFormatter={(v: number) => `${Math.round(v / 10_000)}만`}
                    tick={{ fontSize: 11 }}
                    width={52}
                  />
                  <ReferenceLine yAxisId="right" y={0} stroke="#94a3b8" strokeDasharray="3 3" />
                  <Tooltip
                    formatter={(value, name) => [formatKRW(Number(value ?? 0)), String(name)]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="기존누적이자"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="대환후누적이자"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="누적순절감액"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
