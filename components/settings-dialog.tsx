'use client';

import { useState, useEffect } from 'react';
import { X, Key, CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getApiKey, saveApiKey } from '@/lib/storage';
import { toast } from 'sonner';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setApiKey(getApiKey());
      setSaved(false);
    }
  }, [open]);

  function handleSave() {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      toast.error('Ingresa una API key válida');
      return;
    }
    saveApiKey(trimmed);
    setSaved(true);
    toast.success('API key guardada correctamente');
    setTimeout(() => onClose(), 800);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md mx-4 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div>
            <h2 className="text-zinc-100 font-semibold text-lg">Configuración</h2>
            <p className="text-zinc-500 text-sm mt-0.5">API key de Kimi / Moonshot AI</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-zinc-400 text-sm font-medium flex items-center gap-2">
              <Key className="w-3.5 h-3.5" />
              Moonshot API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="sk-..."
              className="w-full bg-zinc-800/60 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 text-sm placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all font-mono"
            />
            <p className="text-zinc-600 text-xs">
              Obtén tu key en{' '}
              <a
                href="https://platform.moonshot.cn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-400 inline-flex items-center gap-1"
              >
                platform.moonshot.cn
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>

          <div className="bg-zinc-800/40 rounded-xl p-4 border border-zinc-700/50 space-y-1.5">
            <p className="text-zinc-400 text-xs font-medium">Modelo utilizado</p>
            <p className="text-zinc-300 text-sm font-mono">moonshot-v1-32k</p>
            <p className="text-zinc-600 text-xs">Ventana de contexto 32K tokens — ideal para contratos extensos</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Guardado
              </>
            ) : (
              'Guardar'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
