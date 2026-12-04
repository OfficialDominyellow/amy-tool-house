import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatKRW, formatManWon } from '@/lib/utils';
import { calculateHousingCompare, type HousingCompareInput } from '../housing-compare-engine';

const DEFAULT_INPUT: HousingCompareInput = {
  jeonseDeposit: 500_000_000, // 5억
  jeonseLoanAmount: 300_000_000, // 3억
  jeonseLoanRate: 3.8,
  opportunityReturnRate: 3.5,
  wolseDeposit: 100_000_000, // 1억
  monthlyRent: 1_500_000, // 150만원
  applyTaxCredit: false,
};

export function JeonseVsWolseCalculator() {
  const [input, setInput] = useState<HousingCompareInput>(DEFAULT_INPUT);
  const result = useMemo(() => calculateHousingCompare(input), [input]);

  const chartData = [
    { name: '전세 월 실부담', 금액: result.jeonseTotalMonthlyCost },
    { name: '월세 월 실부담', 금액: result.wolseTotalMonthlyCost },
  ];

  const updateManWon = (
    key: 'jeonseDeposit' | 'jeonseLoanAmount' | 'wolseDeposit' | 'monthlyRent',
    raw: string
  ) => {
    const numeric = Number(raw.replace(/[^0-9]/g, ''));
    setInput((p) => ({ ...p, [key]: (Number.isNaN(numeric) ? 0 : numeric) * 10_000 }));
  };

  const updateRate = (key: 'jeonseLoanRate' | 'opportunityReturnRate', raw: string) => {
    const numeric = Number(raw.replace(/[^0-9.]/g, ''));
    setInput((p) => ({ ...p, [key]: Number.isNaN(numeric) ? 0 : numeric }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            전세 vs 월세 실부담 비교기
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            보증금의 기회비용(예금·투자 수익률)과 대출이자를 반영해 실제 월 주거비를 비교합니다.
          </p>
        </div>
        <Badge variant="default" className="self-start sm:self-auto bg-blue-50 text-blue-700 border-blue-200">
          기회비용 반영
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">주거 조건 입력</CardTitle>
            <CardDescription>금액은 만원 단위로 입력하세요.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">전세 보증금 (만원)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.jeonseDeposit / 10_000)}
                  onChange={(e) => updateManWon('jeonseDeposit', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
                <span className="text-[11px] text-slate-400">{formatManWon(input.jeonseDeposit)}</span>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">전세대출 (만원)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.jeonseLoanAmount / 10_000)}
                  onChange={(e) => updateManWon('jeonseLoanAmount', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
                <span className="text-[11px] text-slate-400">{formatManWon(input.jeonseLoanAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">전세대출 금리 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={input.jeonseLoanRate}
                  onChange={(e) => updateRate('jeonseLoanRate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">내 현금 기회수익률 (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={input.opportunityReturnRate}
                  onChange={(e) => updateRate('opportunityReturnRate', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">월세 보증금 (만원)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.wolseDeposit / 10_000)}
                  onChange={(e) => updateManWon('wolseDeposit', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
                <span className="text-[11px] font-medium text-blue-600">{formatManWon(input.wolseDeposit)}</span>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">월세 (만원)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.monthlyRent / 10_000)}
                  onChange={(e) => updateManWon('monthlyRent', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base sm:text-sm focus:border-blue-400 focus:outline-none"
                />
                <span className="text-[11px] font-medium text-blue-600">{formatManWon(input.monthlyRent)}</span>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={input.applyTaxCredit}
                onChange={(e) => setInput((p) => ({ ...p, applyTaxCredit: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>월세 세액공제 대상 (15% 환급 가정)</span>
            </label>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white border-transparent shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-blue-100">더 유리한 선택</CardDescription>
                <CardTitle className="text-2xl text-white">
                  {result.cheaperOption === 'jeonse'
                    ? '전세가 유리'
                    : result.cheaperOption === 'wolse'
                      ? '월세가 유리'
                      : '동일함'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-blue-100">
                  월 {formatKRW(result.monthlyDifference)} (연 {formatKRW(result.yearlyDifference)}) 절감
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>월 실부담 비교</CardDescription>
                <CardTitle className="text-lg text-slate-900">
                  전세 {formatKRW(result.jeonseTotalMonthlyCost)} vs 월세{' '}
                  {formatKRW(result.wolseTotalMonthlyCost)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-500">대출이자 + 기회비용 - 세액공제 기준</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">월 실부담액 비교</CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis
                    tickFormatter={(v: number) => `${Math.round(v / 10_000)}만`}
                    tick={{ fontSize: 11 }}
                    width={52}
                  />
                  <Tooltip formatter={(value) => formatKRW(Number(value ?? 0))} />
                  <Bar dataKey="금액" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
