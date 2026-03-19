'use client';

import { LegalDocument } from '@/lib/types';
import { DocumentCard } from '@/components/document-card';
import { FileText } from 'lucide-react';

interface DocumentGridProps {
  documents: LegalDocument[];
  onOpenDoc: (doc: LegalDocument) => void;
  onDeleteDoc: (id: string) => void;
}

export function DocumentGrid({ documents, onOpenDoc, onDeleteDoc }: DocumentGridProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center rounded-3xl border border-[color:var(--border-soft)] bg-[rgba(14,24,44,0.48)]">
        <div className="w-16 h-16 rounded-2xl bg-[rgba(24,39,70,0.8)] border border-[rgba(143,168,214,0.32)] flex items-center justify-center mb-4">
          <FileText className="w-7 h-7 text-[#b2c8f5]" />
        </div>
        <p className="text-[#e4edff] font-medium">Sin documentos todavía</p>
        <p className="text-[color:var(--text-subtle)] text-sm mt-1">
          Carga un PDF arriba para comenzar el análisis
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {documents.map((doc) => (
        <DocumentCard
          key={doc.id}
          doc={doc}
          onOpen={onOpenDoc}
          onDelete={onDeleteDoc}
        />
      ))}
    </div>
  );
}
