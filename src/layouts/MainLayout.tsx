import React from 'react';
import { ArrowLeft, Home, ShieldCheck } from 'lucide-react';
import type { ToolId } from '@/types/tool';

interface MainLayoutProps {
  activeTool: ToolId | null;
  onNavigateHome: () => void;
  children: React.ReactNode;
}

export function MainLayout({ activeTool, onNavigateHome, children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-amber-300 shadow-xs group-hover:bg-stone-800 transition-colors">
              <Home className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-stone-900">
                  Amy Tool House
                </span>
                <span className="hidden sm:inline-block rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-500">
                  v0.1
                </span>
              </div>
              <p className="text-xs text-stone-500">A little house for useful tools.</p>
            </div>
          </button>

          {activeTool && (
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>대시보드</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>

      <footer className="border-t border-stone-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              모든 입력 정보는 브라우저 내에서만 계산되며 외부 서버로 전송되지 않습니다.
            </span>
          </div>
          <p>계산 결과는 참고용이며 전문 세무·법무 상담을 대체하지 않습니다.</p>
        </div>
      </footer>
    </div>
  );
}
