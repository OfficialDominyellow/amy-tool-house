export interface FamilyMilestone {
  days: number;
  daysLeft: number;
  targetDate: string;
  isSpecial: boolean;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  birthDate: string;
  zodiac: string;
  emoji: string;
}

export interface CoupleAnniversary {
  id: string;
  title: string;
  date: string;
  emoji: string;
}

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'husband',
    name: '김희중',
    role: '남편 · 아빠',
    birthDate: '1992-01-14',
    zodiac: '양띠',
    emoji: '🐑',
  },
  {
    id: 'wife',
    name: '이슬',
    role: '아내 · 엄마',
    birthDate: '1991-01-24',
    zodiac: '말띠',
    emoji: '🐴',
  },
  {
    id: 'son1',
    name: '김선율',
    role: '아들 1',
    birthDate: '2022-10-21',
    zodiac: '호랑이띠',
    emoji: '🐯',
  },
  {
    id: 'son2',
    name: '김태율',
    role: '아들 2',
    birthDate: '2025-03-05',
    zodiac: '뱀띠',
    emoji: '🐍',
  },
];

export const COUPLE_ANNIVERSARIES: CoupleAnniversary[] = [
  {
    id: 'first-met',
    title: '처음 사귄 날',
    date: '2020-05-23',
    emoji: '💕',
  },
  {
    id: 'wedding',
    title: '결혼기념일',
    date: '2021-08-29',
    emoji: '💍',
  },
];

const SPECIAL_NUMBERS = new Set([
  777, 1111, 2222, 3333, 4444, 5555, 6666, 7777, 8888, 9999, 10000, 11111, 12345, 15000, 20000,
]);

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/**
 * 기준일을 1일째로 계산한 경과 일수
 */
export function getDaysSince(dateStr: string, today: Date = new Date()): number {
  const start = parseLocalDate(dateStr);
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffMs = current.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * 다가오는 딱 떨어지는 기념일(100일 단위, 1000일 단위, 777/1111/2222 등) 중 가장 가까운 N개 반환
 */
export function getUpcomingMilestones(
  dateStr: string,
  today: Date = new Date(),
  count = 3
): FamilyMilestone[] {
  const currentDays = getDaysSince(dateStr, today);
  const start = parseLocalDate(dateStr);

  const candidates = new Set<number>(SPECIAL_NUMBERS);
  // 100일 단위 후보 생성 (현재 일수 기준 앞으로 3,000일 범위 내)
  const startHundred = Math.max(100, Math.ceil((currentDays + 1) / 100) * 100);
  for (let d = startHundred; d <= currentDays + 3000; d += 100) {
    candidates.add(d);
  }

  return Array.from(candidates)
    .filter((d) => d > currentDays)
    .sort((a, b) => a - b)
    .slice(0, count)
    .map((days) => {
      const target = new Date(start);
      target.setDate(start.getDate() + (days - 1));
      return {
        days,
        daysLeft: days - currentDays,
        targetDate: formatDate(target),
        isSpecial: SPECIAL_NUMBERS.has(days) || days % 1000 === 0 || days % 500 === 0,
      };
    });
}

/**
 * 다음 생일 / 주년 D-Day 계산
 */
export function getNextYearlyAnniversary(
  dateStr: string,
  today: Date = new Date()
): { years: number; daysLeft: number; targetDate: string } {
  const start = parseLocalDate(dateStr);
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  let nextYear = current.getFullYear();
  let nextDate = new Date(nextYear, start.getMonth(), start.getDate());

  if (nextDate.getTime() < current.getTime()) {
    nextYear += 1;
    nextDate = new Date(nextYear, start.getMonth(), start.getDate());
  }

  const diffDays = Math.round(
    (nextDate.getTime() - current.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    years: nextYear - start.getFullYear(),
    daysLeft: diffDays,
    targetDate: formatDate(nextDate),
  };
}
