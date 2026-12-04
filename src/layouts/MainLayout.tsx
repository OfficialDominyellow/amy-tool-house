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
    <div className="min-h-screen flex flex-col bg-[#F8FAFD] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-xs group-hover:opacity-95 transition-opacity">
              <Home className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  Amy Tool House
                </span>
                <span className="hidden sm:inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                  v0.1
                </span>
              </div>
              <p className="text-xs text-slate-500">A little house for useful tools.</p>
            </div>
          </button>

          {activeTool && (
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>대시보드</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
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
