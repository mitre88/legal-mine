'use client';

import { Scale, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  onOpenSettings: () => void;
  documentCount: number;
}

export function Header({ onOpenSettings, documentCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30">
            <Scale className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <span className="text-zinc-100 font-semibold text-base tracking-tight">LegalMine</span>
            {documentCount > 0 && (
              <span className="ml-2 text-xs text-zinc-500">
                {documentCount} {documentCount === 1 ? 'documento' : 'documentos'}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onOpenSettings}>
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Configuración</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
