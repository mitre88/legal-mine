'use client';

import { FileText, Calendar, MessageSquare, Trash2, ChevronRight, AlertTriangle } from 'lucide-react';
import { LegalDocument } from '@/lib/types';
import { formatDateShort, truncate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DocumentCardProps {
  doc: LegalDocument;
  onOpen: (doc: LegalDocument) => void;
  onDelete: (id: string) => void;
}

const docTypeColors: Record<string, 'default' | 'info' | 'success' | 'warning'> = {
  contrato: 'info',
  acuerdo: 'success',
  convenio: 'success',
  poder: 'warning',
  estatuto: 'default',
};

function getTypeVariant(type: string): 'default' | 'info' | 'success' | 'warning' {
  const lower = type.toLowerCase();
  for (const [key, value] of Object.entries(docTypeColors)) {
    if (lower.includes(key)) return value;
  }
  return 'default';
}

export function DocumentCard({ doc, onOpen, onDelete }: DocumentCardProps) {
  const riskCount = doc.structure?.riskFlags?.length ?? 0;
  const docType = doc.structure?.type ?? 'Documento';

  return (
    <div
      className={cn(
        'group relative rounded-3xl border border-[color:var(--border-soft)] bg-[linear-gradient(155deg,rgba(18,31,56,0.82),rgba(13,24,45,0.66))] backdrop-blur-md',
        'hover:border-[color:var(--border-strong)] hover:-translate-y-[2px] transition-all duration-300',
        'cursor-pointer overflow-hidden'
      )}
      onClick={() => onOpen(doc)}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#8fb1ff]/70 to-transparent opacity-30 group-hover:opacity-100 transition-opacity" />
      <div className="pointer-events-none absolute inset-x-0 -top-20 h-32 bg-[radial-gradient(220px_80px_at_center,rgba(113,156,245,0.22),transparent_70%)] opacity-70" />

      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-[rgba(28,45,77,0.84)] border border-[rgba(132,159,206,0.34)] flex items-center justify-center mt-0.5">
              <FileText className="w-4 h-4 text-[#b9d0ff]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[#edf3ff] font-medium text-sm leading-snug line-clamp-2">
                {doc.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <Badge variant={getTypeVariant(docType)}>
                  {truncate(docType, 24)}
                </Badge>
                {riskCount > 0 && (
                  <Badge variant="warning">
                    <AlertTriangle className="w-2.5 h-2.5 mr-1" />
                    {riskCount} {riskCount === 1 ? 'riesgo' : 'riesgos'}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(doc.id);
            }}
            className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-[color:var(--text-subtle)] hover:text-[color:var(--danger)] hover:bg-[rgba(115,36,54,0.4)] transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Summary */}
        {doc.summary && (
          <p className="text-[color:var(--text-muted)] text-xs leading-relaxed line-clamp-3">
            {doc.summary}
          </p>
        )}

        {/* Parties */}
        {doc.entities?.parties && doc.entities.parties.length > 0 && (
          <div className="space-y-1">
            <p className="text-[color:var(--text-subtle)] text-xs font-medium uppercase tracking-wide">Partes</p>
            <div className="flex flex-wrap gap-1">
              {doc.entities.parties.slice(0, 3).map((party, i) => (
                <span key={i} className="text-[#c8d7fa] text-xs bg-[rgba(28,45,77,0.72)] rounded-md px-2 py-0.5 truncate max-w-[120px] border border-[rgba(125,151,197,0.25)]">
                  {party}
                </span>
              ))}
              {doc.entities.parties.length > 3 && (
                <span className="text-[color:var(--text-subtle)] text-xs px-2 py-0.5">
                  +{doc.entities.parties.length - 3} más
                </span>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[rgba(121,147,194,0.26)]">
          <div className="flex items-center gap-3 text-[color:var(--text-subtle)]">
            <span className="flex items-center gap-1 text-xs">
              <Calendar className="w-3 h-3" />
              {formatDateShort(doc.uploadedAt)}
            </span>
            <span className="text-xs">
              {doc.pageCount} {doc.pageCount === 1 ? 'página' : 'páginas'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[#99b8ff] text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            <MessageSquare className="w-3 h-3" />
            <span>Chatear</span>
            <ChevronRight className="w-3 h-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
