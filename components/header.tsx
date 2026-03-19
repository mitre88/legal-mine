'use client';

import { Scale, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  documentCount: number;
}

export function Header({ documentCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--border-soft)] bg-[rgba(7,12,23,0.7)] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-[72px] min-h-[72px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-[linear-gradient(145deg,rgba(91,132,224,0.28),rgba(43,75,138,0.26))] border border-[color:var(--border-strong)] shadow-[0_20px_34px_-22px_rgba(90,134,226,0.95)]">
            <Scale className="w-4 h-4 text-[#b7ccff]" />
          </div>
          <div className="min-w-0">
            <span className="text-[#edf3ff] font-semibold text-base tracking-tight">LegalMine</span>
            <p className="text-[11px] text-[color:var(--text-subtle)] truncate">
              Copiloto documental con análisis jurídico asistido por IA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-[color:var(--border-soft)] bg-[color:var(--surface-1)] px-3 py-2 text-xs text-[color:var(--text-muted)]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9fbeff]" />
            <span>
              {documentCount}{' '}
              {documentCount === 1 ? 'documento indexado' : 'documentos indexados'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
