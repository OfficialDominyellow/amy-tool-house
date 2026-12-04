import { useMemo, useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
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
import { calculatePurchaseCosts } from '../cost-engine';
import type { PropertyType, PurchaseCostInput } from '../types';

const DEFAULT_INPUT: PurchaseCostInput = {
  purchasePrice: 900_000_000,
  propertyType: 'apartment',
  houseCountAfterPurchase: 1,
  isAdjustedArea: false,
  isFirstTimeBuyer: false,
  areaOver85: false,
  includeBrokerage: true,
  includeLegalFee: true,
  includeHousingBond: true,
  bondDiscountRate: 7.5,
};

export function HomePurchaseCostCalculator() {
  const [input, setInput] = useState<PurchaseCostInput>(DEFAULT_INPUT);

  const result = useMemo(() => calculatePurchaseCosts(input), [input]);

  const chartData = [
    { name: '세금 합계', 금액: result.totalTax },
    { name: '수수료/등기', 금액: result.totalFees },
    { name: '채권 할인', 금액: result.totalBondCost },
  ];

  const updateNumber = (key: keyof PurchaseCostInput, raw: string) => {
    const numeric = Number(raw.replace(/[^0-9.]/g, ''));
    setInput((prev) => ({ ...prev, [key]: Number.isNaN(numeric) ? 0 : numeric }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            주택 매수 부대비용 계산기
          </h1>
          <p className="text-sm text-stone-500">
            취득세, 지방교육세, 중개보수, 등기·법무사 비용 및 국민주택채권 할인 비용을 종합 계산합니다.
          </p>
        </div>
        <Badge variant="default">총 필요자금 산출</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">매수 조건 입력</CardTitle>
            <CardDescription>조건 변경 시 부대비용이 실시간으로 계산됩니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700">매매가격 (만원)</label>
                <span className="text-xs font-medium text-amber-700">
                  {formatManWon(input.purchasePrice)}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  value={Math.round(input.purchasePrice / 10_000)}
                  onChange={(e) => {
                    const numeric = Number(e.target.value.replace(/[^0-9]/g, ''));
                    setInput((p) => ({
                      ...p,
                      purchasePrice: (Number.isNaN(numeric) ? 0 : numeric) * 10_000,
                    }));
                  }}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 pr-12 text-base sm:text-sm focus:border-stone-400 focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                  만원
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700">주택 유형</label>
                <select
                  value={input.propertyType}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, propertyType: e.target.value as PropertyType }))
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-400 focus:outline-none"
                >
                  <option value="apartment">아파트</option>
                  <option value="villa">빌라/다세대</option>
                  <option value="officetel">오피스텔</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700">취득 후 주택 수</label>
                <select
                  value={input.houseCountAfterPurchase}
                  onChange={(e) =>
                    setInput((p) => ({
                      ...p,
                      houseCountAfterPurchase: Number(e.target.value) as 1 | 2 | 3,
                    }))
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-400 focus:outline-none"
                >
                  <option value={1}>1주택</option>
                  <option value={2}>2주택</option>
                  <option value={3}>3주택 이상</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.isAdjustedArea}
                  onChange={(e) => setInput((p) => ({ ...p, isAdjustedArea: e.target.checked }))}
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>조정대상지역</span>
              </label>

              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.isFirstTimeBuyer}
                  onChange={(e) => setInput((p) => ({ ...p, isFirstTimeBuyer: e.target.checked }))}
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>생애최초 주택구입 (최대 200만원 감면)</span>
              </label>

              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.areaOver85}
                  onChange={(e) => setInput((p) => ({ ...p, areaOver85: e.target.checked }))}
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>전용면적 85㎡ 초과 (농어촌특별세 과세)</span>
              </label>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.includeBrokerage}
                  onChange={(e) => setInput((p) => ({ ...p, includeBrokerage: e.target.checked }))}
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>부동산 중개보수 포함</span>
              </label>

              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.includeLegalFee}
                  onChange={(e) => setInput((p) => ({ ...p, includeLegalFee: e.target.checked }))}
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>법무사 보수 및 등기비용 포함</span>
              </label>

              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.includeHousingBond}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, includeHousingBond: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-stone-300"
                />
                <span>국민주택채권 할인 비용 포함</span>
              </label>

              {input.includeHousingBond && (
                <div className="space-y-1 pt-1">
                  <label className="text-xs font-semibold text-stone-700">
                    국민주택채권 할인율 (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={input.bondDiscountRate}
                    onChange={(e) => updateNumber('bondDiscountRate', e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-stone-400 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          {result.validationErrors.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {result.validationErrors.map((err) => (
                <p key={err}>• {err}</p>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 flex gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              {result.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white border-transparent shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription className="text-blue-100">총 매수 부대비용</CardDescription>
                <CardTitle className="text-2xl text-white">
                  {formatKRW(result.totalAdditionalCost)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-blue-100">
                  매매가의{' '}
                  {input.purchasePrice > 0
                    ? ((result.totalAdditionalCost / input.purchasePrice) * 100).toFixed(2)
                    : '0.00'}
                  %
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>매수 필요 총자금 (매매가+부대비용)</CardDescription>
                <CardTitle className="text-2xl text-stone-900">
                  {formatKRW(result.totalRequiredCash)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-stone-500">대출 제외 총 소요 자금 기준</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">항목별 부대비용 명세</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-stone-100">
                {result.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-stone-900">{item.label}</span>
                        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-600">
                          {item.rateDescription}
                        </span>
                        {item.isEstimated && <Badge variant="warning">추정치</Badge>}
                      </div>
                      {item.note && <p className="text-xs text-stone-500 mt-0.5">{item.note}</p>}
                    </div>
                    <span className="text-sm font-semibold text-stone-900 shrink-0">
                      {formatKRW(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">부대비용 구성 비교</CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis
                    tickFormatter={(v: number) => `${Math.round(v / 10_000)}만`}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => formatKRW(Number(value ?? 0))} />
                  <Bar dataKey="금액" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="flex items-start gap-2 text-xs text-stone-500 px-1">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              실제 취득세 및 채권 매입액은 계약 시점의 시가표준액, 지자체 조례, 법무사 견적에 따라
              차이가 발생할 수 있습니다.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
