import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatKRW(amount: number): string {
  if (!Number.isFinite(amount)) return '0원';
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString('ko-KR')}원`;
}

export function formatManWon(amount: number): string {
  if (!Number.isFinite(amount)) return '0원';
  const rounded = Math.round(amount);
  if (Math.abs(rounded) >= 100_000_000) {
    const eok = Math.floor(Math.abs(rounded) / 100_000_000);
    const man = Math.round((Math.abs(rounded) % 100_000_000) / 10_000);
    const sign = rounded < 0 ? '-' : '';
    return man > 0 ? `${sign}${eok}억 ${man.toLocaleString('ko-KR')}만원` : `${sign}${eok}억원`;
  }
  if (Math.abs(rounded) >= 10_000) {
    return `${Math.round(rounded / 10_000).toLocaleString('ko-KR')}만원`;
  }
  return `${rounded.toLocaleString('ko-KR')}원`;
}

export function formatPercent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '0%';
  return `${value.toFixed(digits)}%`;
}
