'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { UploadZone } from '@/components/upload-zone';
import { DocumentGrid } from '@/components/document-grid';
import { ChatPanel } from '@/components/chat-panel';
import { SubscriptionCTA } from '@/components/subscription-cta';
import { LegalDocument } from '@/lib/types';
import { getDocuments, deleteDocument } from '@/lib/storage';
import { toast } from 'sonner';

export default function HomePage() {
  const [documents, setDocuments] = useState<LegalDocument[]>(() => getDocuments());
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);

  function handleDocumentProcessed(doc: LegalDocument) {
    setDocuments((prev) => {
      const exists = prev.findIndex((d) => d.id === doc.id);
      if (exists >= 0) {
        const updated = [...prev];
        updated[exists] = doc;
        return updated;
      }
      return [doc, ...prev];
    });
  }

  function handleDeleteDoc(id: string) {
    deleteDocument(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDoc?.id === id) setSelectedDoc(null);
    toast.success('Documento eliminado');
  }

  function handleOpenDoc(doc: LegalDocument) {
    setSelectedDoc(doc);
  }

  return (
    <>
      <Header documentCount={documents.length} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 md:py-10 space-y-8 md:space-y-10">
        <section className="relative overflow-hidden rounded-[28px] border border-[color:var(--border-soft)] bg-[linear-gradient(145deg,rgba(13,23,44,0.82),rgba(16,29,54,0.58))] px-6 py-7 md:px-8 md:py-9 shadow-[0_34px_80px_-36px_rgba(6,10,24,0.85)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_220px_at_10%_0%,rgba(95,140,235,0.24),transparent_70%)]" />
          <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div className="space-y-4">
              <div className="inline-flex items-center rounded-full border border-[rgba(145,177,238,0.34)] bg-[rgba(35,58,103,0.44)] px-3 py-1 text-[11px] font-medium text-[#bfd3ff]">
                Legal Intelligence Workspace
              </div>
              <h1 className="max-w-3xl text-2xl sm:text-3xl md:text-[2.15rem] md:leading-[1.12] font-semibold tracking-tight text-[#f2f6ff]">
                Analiza contratos y documentos legales con una interfaz diseñada para decisiones rápidas.
              </h1>
              <p className="max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[color:var(--text-muted)]">
                Sube un PDF y obtén estructura, entidades, alertas de riesgo y un chat contextual para
                auditoría legal asistida. Todo en un flujo único, claro y listo para operación.
              </p>
              <p className="text-xs text-[color:var(--text-subtle)]">
                Prueba inmediata: la app usa configuración segura en servidor, sin pedir API key al usuario final.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              <div className="rounded-2xl border border-[color:var(--border-soft)] bg-[rgba(19,33,61,0.72)] px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--text-subtle)]">
                  Estado de Biblioteca
                </p>
                <p className="mt-1 text-lg font-semibold text-[#eff4ff]">
                  {documents.length} {documents.length === 1 ? 'Documento' : 'Documentos'}
                </p>
              </div>
              <div className="rounded-2xl border border-[color:var(--border-soft)] bg-[rgba(19,33,61,0.72)] px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--text-subtle)]">
                  Flujo
                </p>
                <p className="mt-1 text-sm font-medium text-[#dbe6ff]">Extracción + Minería + Chat</p>
              </div>
              <div className="rounded-2xl border border-[color:var(--border-soft)] bg-[rgba(19,33,61,0.72)] px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--text-subtle)]">
                  Entregable
                </p>
                <p className="mt-1 text-sm font-medium text-[#dbe6ff]">Resumen, riesgos y obligaciones</p>
              </div>
            </div>
          </div>
        </section>

        <SubscriptionCTA />

        <UploadZone onDocumentProcessed={handleDocumentProcessed} />

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[#d9e6ff] font-semibold text-sm uppercase tracking-[0.16em]">
              Biblioteca Documental
              <span className="ml-2 text-[color:var(--text-subtle)] font-normal normal-case tracking-normal">
                ({documents.length})
              </span>
            </h2>
            {documents.length > 0 && (
              <span className="hidden sm:inline text-xs text-[color:var(--text-subtle)]">
                Haz clic en cualquier documento para abrir su panel de consulta.
              </span>
            )}
          </div>
          <DocumentGrid
            documents={documents}
            onOpenDoc={handleOpenDoc}
            onDeleteDoc={handleDeleteDoc}
          />
          {documents.length === 0 && (
            <p className="text-xs text-[color:var(--text-subtle)] px-1">
              Tu biblioteca está vacía. Sube tu primer PDF para iniciar el análisis.
            </p>
          )}
        </section>
      </main>

      {selectedDoc && (
        <ChatPanel
          doc={selectedDoc}
          onClose={() => setSelectedDoc(null)}
        />
      )}
    </>
  );
}
