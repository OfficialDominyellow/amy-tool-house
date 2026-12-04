import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Info, Scale } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatKRW, formatManWon } from '@/lib/utils';
import { calculateCapitalGainsTax, calculateTimelineComparison } from '../tax-engine';
import type { TaxInput } from '../types';

const DEFAULT_INPUT: TaxInput = {
  acquisitionDate: '2019-03-15',
  transferDate: '2026-12-04',
  acquisitionPrice: 700_000_000, // 7억원
  transferPrice: 1_500_000_000, // 15억원
  necessaryExpenses: 0, // 0원
  houseCount: 1,
  isOneHouseholdOneHouse: true,
  residenceYears: 3,
  isAdjustedArea: true,
  applyLongTermDeduction: true,
};

export function CapitalGainsTaxCalculator() {
  const [input, setInput] = useState<TaxInput>(DEFAULT_INPUT);
  const [showExpenseHelp, setShowExpenseHelp] = useState(false);

  const result = useMemo(() => calculateCapitalGainsTax(input), [input]);
  const timeline = useMemo(() => calculateTimelineComparison(input), [input]);

  const chartData = timeline.map((item) => ({
    name: item.label,
    양도소득세: item.incomeTax,
    총세액: item.totalTax,
    공제율: item.deductionRate,
  }));

  const updateManWon = (key: 'acquisitionPrice' | 'transferPrice' | 'necessaryExpenses', raw: string) => {
    const numeric = Number(raw.replace(/[^0-9]/g, ''));
    const won = (Number.isNaN(numeric) ? 0 : numeric) * 10_000;
    setInput((prev) => ({ ...prev, [key]: won }));
  };

  const updateNumber = (key: 'residenceYears', raw: string) => {
    const numeric = Number(raw.replace(/[^0-9]/g, ''));
    setInput((prev) => ({ ...prev, [key]: Number.isNaN(numeric) ? 0 : numeric }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
            장기보유특별공제 반영 양도소득세 계산기
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            예상 양도일에 따라 달라지는 2027~2029년 장기보유특별공제 개편안을 자동 반영합니다.
          </p>
        </div>
        <Badge
          variant={
            result.appliedPolicy.status === 'enacted'
              ? 'enacted'
              : result.appliedPolicy.status === 'transitional'
                ? 'warning'
                : 'scenario'
          }
          className="self-start sm:self-auto"
        >
          {result.appliedPolicy.statusLabel}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 입력 영역 */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">거래 및 주택 정보 입력</CardTitle>
            <CardDescription>금액은 만원 단위로 입력하세요 (예: 70000 = 7억원).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700">취득일</label>
                <input
                  type="date"
                  value={input.acquisitionDate}
                  onChange={(e) => setInput((p) => ({ ...p, acquisitionDate: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700">예상 양도일</label>
                <input
                  type="date"
                  value={input.transferDate}
                  onChange={(e) => setInput((p) => ({ ...p, transferDate: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700">취득가액 (만원)</label>
                <span className="text-xs font-medium text-amber-700">
                  {formatManWon(input.acquisitionPrice)}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.acquisitionPrice / 10_000)}
                  onChange={(e) => updateManWon('acquisitionPrice', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 pr-12 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                  만원
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700">예상 양도가액 (만원)</label>
                <span className="text-xs font-medium text-amber-700">
                  {formatManWon(input.transferPrice)}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.transferPrice / 10_000)}
                  onChange={(e) => updateManWon('transferPrice', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 pr-12 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                  만원
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <label className="text-xs font-semibold text-stone-700">필요경비 (만원)</label>
                  <button
                    type="button"
                    onClick={() => setShowExpenseHelp((prev) => !prev)}
                    aria-label="필요경비 설명 보기"
                    className="text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-xs font-medium text-stone-500">
                  {formatManWon(input.necessaryExpenses)}
                </span>
              </div>
              {showExpenseHelp && (
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600 leading-relaxed space-y-1">
                  <p className="font-semibold text-stone-800">필요경비란?</p>
                  <p>
                    집을 사고팔고 고치는 데 들어간 실제 비용으로, 양도차익에서 빼주어 세금을 줄여줍니다.
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5 text-stone-500">
                    <li>매수 시 낸 취득세, 법무사 비용</li>
                    <li>매수·매도 시 낸 부동산 중개보수(복비)</li>
                    <li>샷시, 발코니 확장, 보일러 교체 등 자본적 지출</li>
                  </ul>
                </div>
              )}
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.necessaryExpenses / 10_000)}
                  onChange={(e) => updateManWon('necessaryExpenses', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 pr-12 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                  만원
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700">보유 주택 수</label>
                <select
                  value={input.houseCount}
                  onChange={(e) => {
                    const count = Number(e.target.value) as 1 | 2 | 3;
                    setInput((p) => ({
                      ...p,
                      houseCount: count,
                      isOneHouseholdOneHouse: count === 1 ? p.isOneHouseholdOneHouse : false,
                    }));
                  }}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                >
                  <option value={1}>1주택</option>
                  <option value={2}>2주택</option>
                  <option value={3}>3주택 이상</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700">실제 거주기간 (년)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={50}
                  value={input.residenceYears}
                  onChange={(e) => updateNumber('residenceYears', e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-stone-100">
              <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={input.isOneHouseholdOneHouse}
                  disabled={input.houseCount > 1}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, isOneHouseholdOneHouse: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>1세대 1주택 비과세 요건 충족</span>
              </label>

              <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={input.isAdjustedArea}
                  onChange={(e) => setInput((p) => ({ ...p, isAdjustedArea: e.target.checked }))}
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>조정대상지역 소재</span>
              </label>

              <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer py-0.5">
                <input
                  type="checkbox"
                  checked={input.applyLongTermDeduction}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, applyLongTermDeduction: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>장기보유특별공제 적용</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* 결과 영역 */}
        <div className="lg:col-span-7 space-y-6">
          {result.validationErrors.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {result.validationErrors.map((err) => (
                <p key={err}>• {err}</p>
              ))}
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                {result.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white border-transparent shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-blue-100">
                  예상 총 세액 (양도세+지방세)
                </CardDescription>
                <CardTitle className="text-2xl text-white">{formatKRW(result.totalTax)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-blue-100">
                  보유 {result.holdingYears}년 · 공제율 {result.longTermDeductionRate}% · 세율{' '}
                  {result.taxRate}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>세후 예상 양도금액</CardDescription>
                <CardTitle className="text-2xl text-emerald-700">
                  {formatKRW(result.netProceeds)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-stone-500">양도가액 - 필요경비 - 예상 총 세액</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">양도 시점별 세금 변화 (2027~2030년)</CardTitle>
              <CardDescription>
                2028년 보유공제 축소(연 2%), 2029년 보유공제 폐지(거주만 연 8%) 기준 비교
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis
                    tickFormatter={(v: number) =>
                      v >= 100_000_000
                        ? `${(v / 100_000_000).toFixed(1)}억`
                        : `${Math.round(v / 10_000)}만`
                    }
                    tick={{ fontSize: 11 }}
                    width={52}
                  />
                  <Tooltip
                    formatter={(value, name) => [formatKRW(Number(value ?? 0)), String(name)]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="양도소득세"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="총세액"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">세액 산출 내역</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="divide-y divide-stone-100 text-sm">
                {[
                  ['양도차익', formatKRW(result.capitalGain)],
                  ['비과세 양도차익', formatKRW(result.exemptGain)],
                  ['과세대상 양도차익', formatKRW(result.taxableGain)],
                  [
                    `장기보유특별공제 (${result.longTermDeductionRate}%)`,
                    `-${formatKRW(result.longTermDeductionAmount)}`,
                  ],
                  ['양도소득 기본공제', `-${formatKRW(result.basicDeduction)}`],
                  ['과세표준', formatKRW(result.taxBase)],
                  ['양도소득세 (산출세액)', formatKRW(result.incomeTax)],
                  ['지방소득세 (10%)', formatKRW(result.localIncomeTax)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-2.5">
                    <dt className="text-stone-600">{label}</dt>
                    <dd className="font-medium text-stone-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-stone-600" />
                <CardTitle className="text-base">적용 규정 및 법령 근거</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-stone-600 leading-relaxed">
              <div className="rounded-xl bg-stone-50 p-3.5 space-y-1.5">
                <p className="font-semibold text-stone-800">{result.appliedPolicy.name}</p>
                <p>{result.appliedPolicy.summary}</p>
                <p>근거: {result.appliedPolicy.legalBasis}</p>
                <p>적용 기준: {result.appliedPolicy.transitionalRule}</p>
              </div>

              <ul className="space-y-1.5">
                {result.appliedRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-start gap-2 pt-2 border-t border-stone-100 text-stone-500">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  본 계산 결과는 입력된 조건과 공개된 세법 및 개편 기준을 바탕으로 한 참고용
                  시뮬레이션이며, 실제 신고 시에는 세무사 등 전문가의 검토가 필요합니다.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
