import { useMemo } from 'react';
import { CalendarHeart, Sparkles, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  COUPLE_ANNIVERSARIES,
  FAMILY_MEMBERS,
  getDaysSince,
  getNextYearlyAnniversary,
  getUpcomingMilestones,
} from '../family-engine';

export function FamilyCounterPage() {
  const today = useMemo(() => new Date(), []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            우리 가족 카운터
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            오늘({today.getFullYear()}.{String(today.getMonth() + 1).padStart(2, '0')}.
            {String(today.getDate()).padStart(2, '0')}) 기준 우리가 함께한 날들과 다가오는 기념일
          </p>
        </div>
        <Badge variant="default" className="self-start sm:self-auto bg-blue-50 text-blue-700 border-blue-200">
          Family Counter
        </Badge>
      </div>

      {/* 커플 & 결혼 기념일 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <CalendarHeart className="h-4 w-4 text-blue-600" />
          <span>우리 부부 기념일</span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {COUPLE_ANNIVERSARIES.map((item) => {
            const days = getDaysSince(item.date, today);
            const nextAnniv = getNextYearlyAnniversary(item.date, today);
            const milestones = getUpcomingMilestones(item.date, today, 3);

            return (
              <Card key={item.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white pb-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-100">
                      {item.emoji} {item.title} ({item.date})
                    </span>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium text-white">
                      {nextAnniv.daysLeft === 0
                        ? `오늘 ${nextAnniv.years}주년!`
                        : `${nextAnniv.years}주년 D-${nextAnniv.daysLeft}`}
                    </span>
                  </div>
                  <CardTitle className="text-3xl font-bold text-white pt-1">
                    {days.toLocaleString('ko-KR')}일째
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                    <span>다가오는 기념일</span>
                  </div>
                  <div className="space-y-2">
                    {milestones.map((m) => (
                      <div
                        key={m.days}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {m.days.toLocaleString('ko-KR')}일
                          </span>
                          {m.isSpecial && (
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                              특별
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="font-semibold text-blue-600">D-{m.daysLeft}</span>
                          <span className="ml-2 text-xs text-slate-400">{m.targetDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 가족 구성원 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Users className="h-4 w-4 text-blue-600" />
          <span>우리 가족</span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {FAMILY_MEMBERS.map((member) => {
            const days = getDaysSince(member.birthDate, today);
            const nextBday = getNextYearlyAnniversary(member.birthDate, today);
            const milestones = getUpcomingMilestones(member.birthDate, today, 3);

            return (
              <Card key={member.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                        {member.emoji}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-base">{member.name}</CardTitle>
                          <span className="text-xs text-slate-400">{member.zodiac}</span>
                        </div>
                        <CardDescription className="text-xs">
                          {member.role} · {member.birthDate}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="default" className="bg-slate-100 text-slate-700">
                      {nextBday.daysLeft === 0
                        ? '오늘 생일!'
                        : `생일 D-${nextBday.daysLeft}`}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="rounded-2xl bg-slate-50 px-4 py-3 flex items-baseline justify-between">
                    <span className="text-xs font-medium text-slate-500">태어난 지</span>
                    <span className="text-2xl font-bold text-slate-900">
                      {days.toLocaleString('ko-KR')}일
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">다가오는 기념일</p>
                    {milestones.map((m) => (
                      <div
                        key={m.days}
                        className="flex items-center justify-between text-sm py-1 border-b border-slate-100 last:border-0"
                      >
                        <span className="font-medium text-slate-800">
                          {m.days.toLocaleString('ko-KR')}일
                        </span>
                        <div>
                          <span className="font-semibold text-blue-600">D-{m.daysLeft}</span>
                          <span className="ml-2 text-xs text-slate-400">{m.targetDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
