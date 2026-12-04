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
  currentStartDate: '2023-06-01',
  currentTotalMonths: 360, // 30년
  currentRate: 4.5,
  currentRepaymentMethod: 'equal-payment',
  newTotalMonths: 360, // 30년
  newRate: 3.6,
  newRepaymentMethod: 'equal-payment',
  prepaymentFeeRate: 1.2,
  extraCost: 500_000, // 50만원
};

export function MortgageRefinanceCalculator() {
  const [input, setInput] = useState<RefinanceInput>(DEFAULT_INPUT);
  const [chartTab, setChartTab] = useState<'interest' | 'total' | 'monthly'>('interest');
  const result = useMemo(() => calculateRefinance(input), [input]);

  const updateManWon = (key: 'loanBalance' | 'extraCost', raw: string) => {
    const numeric = Number(raw.replace(/[^0-9]/g, ''));
    setInput((p) => ({ ...p, [key]: (Number.isNaN(numeric) ? 0 : numeric) * 10_000 }));
  };

  const updateNumber = (
    key: 'currentTotalMonths' | 'newTotalMonths' | 'currentRate' | 'newRate' | 'prepaymentFeeRate',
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
            기존 대출의 남은 기간과 갈아탈 대출의 만기·상환방식을 반영해 손익분기점을 계산합니다.
          </p>
        </div>
        <Badge
          variant="default"
          className="self-start sm:self-auto bg-blue-50 text-blue-700 border-blue-200"
        >
          기존 잔여 {result.remainingMonths}개월
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">대출 조건 입력</CardTitle>
            <CardDescription>오늘 바로 갈아탄다고 가정하여 계산합니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">현재 대출 잔액 (만원)</label>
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

            {/* 기존 대출 */}
            <div className="rounded-2xl bg-slate-50 p-3.5 space-y-3">
              <p className="text-xs font-bold text-slate-700">기존 대출 (Before)</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">대출 받은 날</label>
                  <input
                    type="date"
                    value={input.currentStartDate}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, currentStartDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">만기 (개월)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={input.currentTotalMonths}
                    onChange={(e) => updateNumber('currentTotalMonths', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">기존 금리 (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={input.currentRate}
                    onChange={(e) => updateNumber('currentRate', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">상환 방식</label>
                  <select
                    value={input.currentRepaymentMethod}
                    onChange={(e) =>
                      setInput((p) => ({
                        ...p,
                        currentRepaymentMethod: e.target.value as RepaymentMethod,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                  >
                    <option value="equal-payment">원리금균등</option>
                    <option value="equal-principal">원금균등</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 갈아탈 대출 */}
            <div className="rounded-2xl bg-blue-50/60 p-3.5 space-y-3 border border-blue-100">
              <p className="text-xs font-bold text-blue-900">갈아탈 대출 (After)</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">새 만기 (개월)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={input.newTotalMonths}
                    onChange={(e) => updateNumber('newTotalMonths', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">새 금리 (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={input.newRate}
                    onChange={(e) => updateNumber('newRate', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600">새 상환 방식</label>
                <select
                  value={input.newRepaymentMethod}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      newRepaymentMethod: e.target.value as RepaymentMethod,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-blue-400 focus:outline-none"
                >
                  <option value="equal-payment">원리금균등상환</option>
                  <option value="equal-principal">원금균등상환</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">중도상환수수료 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={input.prepaymentFeeRate}
                  onChange={(e) => updateNumber('prepaymentFeeRate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">기타 부대비용 (만원)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.extraCost / 10_000)}
                  onChange={(e) => updateManWon('extraCost', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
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
                <CardDescription>첫 달 상환액 변화</CardDescription>
                <CardTitle className="text-2xl text-emerald-700">
                  {result.firstMonthSavings >= 0
                    ? `-${formatKRW(result.firstMonthSavings)}`
                    : `+${formatKRW(Math.abs(result.firstMonthSavings))}`}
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
            <CardHeader className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">상환 시뮬레이션 비교</CardTitle>
                <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1 self-start sm:self-auto">
                  {(
                    [
                      { id: 'interest', label: '누적 이자' },
                      { id: 'total', label: '누적 원리금' },
                      { id: 'monthly', label: '월 상환액' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setChartTab(t.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        chartTab === t.id
                          ? 'bg-white text-blue-600 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <CardDescription>
                {chartTab === 'interest' &&
                  '왼쪽 축: 누적이자(Before/After) · 오른쪽 축: 누적 순절감액(Diff)'}
                {chartTab === 'total' &&
                  '왼쪽 축: 누적 원리금(Before/After) · 오른쪽 축: 누적 원리금 차이(Diff)'}
                {chartTab === 'monthly' &&
                  '원리금 포함 매달 실제로 나가는 월 상환액 비교'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={result.chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis
                    yAxisId="left"
                    tickFormatter={(v: number) => `${Math.round(v / 10_000)}만`}
                    tick={{ fontSize: 11 }}
                    width={52}
                  />
                  {chartTab !== 'monthly' && (
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tickFormatter={(v: number) => `${Math.round(v / 10_000)}만`}
                      tick={{ fontSize: 11 }}
                      width={52}
                    />
                  )}
                  {chartTab !== 'monthly' && (
                    <ReferenceLine yAxisId="right" y={0} stroke="#94a3b8" strokeDasharray="3 3" />
                  )}
                  <Tooltip
                    formatter={(value, name) => [formatKRW(Number(value ?? 0)), String(name)]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {chartTab === 'interest' && (
                    <Line yAxisId="left" type="monotone" dataKey="기존누적이자" stroke="#94a3b8" strokeWidth={2} dot={false} />
                  )}
                  {chartTab === 'interest' && (
                    <Line yAxisId="left" type="monotone" dataKey="대환후누적이자" stroke="#2563eb" strokeWidth={2} dot={false} />
                  )}
                  {chartTab === 'interest' && (
                    <Line yAxisId="right" type="monotone" dataKey="누적순절감액" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 3 }} />
                  )}
                  {chartTab === 'total' && (
                    <Line yAxisId="left" type="monotone" dataKey="기존누적원리금" stroke="#94a3b8" strokeWidth={2} dot={false} />
                  )}
                  {chartTab === 'total' && (
                    <Line yAxisId="left" type="monotone" dataKey="대환후누적원리금" stroke="#2563eb" strokeWidth={2} dot={false} />
                  )}
                  {chartTab === 'total' && (
                    <Line yAxisId="right" type="monotone" dataKey="누적원리금차이" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 3 }} />
                  )}
                  {chartTab === 'monthly' && (
                    <Line yAxisId="left" type="monotone" dataKey="기존월상환액" stroke="#94a3b8" strokeWidth={2.5} dot={{ r: 3 }} />
                  )}
                  {chartTab === 'monthly' && (
                    <Line yAxisId="left" type="monotone" dataKey="대환후월상환액" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
