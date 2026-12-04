import { useMemo, useState } from 'react';
import { ArrowRight, ArrowLeftRight, Building2, Calculator, Clock, Heart, Scale, Search, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ToolCategory, ToolDefinition, ToolId } from '@/types/tool';

const TOOLS: ToolDefinition[] = [
  {
    id: 'capital-gains-tax',
    title: '장기보유특별공제 반영 양도소득세 계산기',
    subtitle: '양도세 · 비과세 · 법령 시나리오 비교',
    description:
      '1세대 1주택 비과세(12억원), 보유·거주기간별 장기보유특별공제, 다주택 중과 유예 및 개정안 시나리오별 예상 세액을 비교 계산합니다.',
    category: 'real-estate',
    categoryLabel: '부동산 세금',
    status: 'active',
    tags: ['양도소득세', '장기보유특별공제', '1세대 1주택', '법령 비교'],
  },
  {
    id: 'home-purchase-cost',
    title: '주택 매수 부대비용 계산기',
    subtitle: '취득세 · 중개보수 · 등기 · 국민주택채권',
    description:
      '주택 매매가격과 보유 주택 수, 지역 조건에 따른 취득세, 지방교육세, 농어촌특별세, 중개보수, 법무사·채권 비용을 종합 산출합니다.',
    category: 'real-estate',
    categoryLabel: '부동산 매수',
    status: 'active',
    tags: ['취득세', '중개보수', '법무사 비용', '국민주택채권'],
  },
  {
    id: 'mortgage-refinance',
    title: '주담대 갈아타기 손익분기점 계산기',
    subtitle: '대환대출 · 중도상환수수료 · 손익분기점',
    description:
      '기존 대출과 새 금리, 중도상환수수료를 비교해 몇 개월 뒤부터 갈아타기가 이득인지 시뮬레이션합니다.',
    category: 'real-estate',
    categoryLabel: '부동산 금융',
    status: 'active',
    tags: ['주담대', '대환대출', '손익분기점'],
  },
  {
    id: 'jeonse-vs-wolse',
    title: '전세 vs 월세 실부담 비교기',
    subtitle: '기회비용 · 대출이자 · 세액공제',
    description:
      '보증금의 기회비용과 전세대출 이자, 월세 세액공제를 반영해 실제 월 주거비 부담을 비교합니다.',
    category: 'real-estate',
    categoryLabel: '부동산 주거',
    status: 'active',
    tags: ['전세', '월세', '기회비용'],
  },
  {
    id: 'family-counter',
    title: '우리 가족 카운터',
    subtitle: '생후 일수 · 결혼기념일 · 다가오는 기념일',
    description:
      '김희중 · 이슬 · 김선율 · 김태율 가족의 생후 일수와 사귄 날 · 결혼기념일, 그리고 1000일 · 1111일 · 2222일 등 다가오는 기념일을 보여줍니다.',
    category: 'family',
    categoryLabel: '가족',
    status: 'active',
    tags: ['가족', '기념일', 'D-Day'],
  },
  {
    id: 'tbd-placeholder',
    title: '추가 도구 (TBD)',
    subtitle: '확장 예정 모듈',
    description:
      '추후 필요한 생활·금융·생산성 계산기가 독립적인 모듈로 추가될 예정입니다.',
    category: 'upcoming',
    categoryLabel: '예정 (TBD)',
    status: 'tbd',
    tags: ['TBD'],
  },
];

interface DashboardPageProps {
  onSelectTool: (toolId: ToolId) => void;
}

export function DashboardPage({ onSelectTool }: DashboardPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ToolCategory>('all');

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
      const matchesQuery =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 border border-blue-200/70">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Personal Utility Toolbox</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            일상에 필요한 계산을 한곳에서,{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Amy Tool House
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            복잡한 부동산 세금과 매수 부대비용을 법령 기준과 시나리오별로 차분하게 계산해 보세요.
            모든 계산은 브라우저 안에서만 처리됩니다.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="도구 이름, 키워드로 검색 (예: 양도세, 취득세)"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: '전체' },
                { id: 'real-estate', label: '부동산' },
                { id: 'family', label: '가족' },
                { id: 'upcoming', label: 'TBD' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredTools.map((tool) => {
          const isTbd = tool.status === 'tbd';
          return (
            <Card
              key={tool.id}
              className={`flex flex-col justify-between ${
                isTbd
                  ? 'border-dashed bg-stone-50/60 opacity-80'
                  : 'hover:border-stone-300 hover:shadow-sm'
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    {tool.id === 'capital-gains-tax' && <Calculator className="h-5 w-5" />}
                    {tool.id === 'home-purchase-cost' && <Building2 className="h-5 w-5" />}
                    {tool.id === 'mortgage-refinance' && <ArrowLeftRight className="h-5 w-5" />}
                    {tool.id === 'jeonse-vs-wolse' && <Scale className="h-5 w-5" />}
                    {tool.id === 'family-counter' && <Heart className="h-5 w-5" />}
                    {tool.id === 'tbd-placeholder' && <Clock className="h-5 w-5 text-slate-400" />}
                  </div>
                  <Badge variant={isTbd ? 'muted' : 'default'}>{tool.categoryLabel}</Badge>
                </div>
                <CardTitle className="text-base leading-snug">{tool.title}</CardTitle>
                <CardDescription className="text-xs font-medium text-stone-500">
                  {tool.subtitle}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between gap-5">
                <p className="text-sm text-stone-600 leading-relaxed">{tool.description}</p>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {tool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {isTbd ? (
                    <div className="w-full rounded-xl border border-stone-200 bg-white/70 py-2.5 text-center text-xs font-medium text-stone-400">
                      추후 확정 후 추가 예정
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectTool(tool.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <span>도구 열기</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
