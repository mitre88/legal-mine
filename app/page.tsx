'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { UploadZone } from '@/components/upload-zone';
import { DocumentGrid } from '@/components/document-grid';
import { ChatPanel } from '@/components/chat-panel';
import { SettingsDialog } from '@/components/settings-dialog';
import { LegalDocument } from '@/lib/types';
import { getDocuments, deleteDocument } from '@/lib/storage';
import { toast } from 'sonner';

export default function HomePage() {
  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setDocuments(getDocuments());
  }, []);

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
      <Header onOpenSettings={() => setSettingsOpen(true)} documentCount={documents.length} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            Análisis de Documentos Legales
          </h1>
          <p className="text-zinc-500 text-sm max-w-xl">
            Carga un PDF y la IA extrae automáticamente partes, obligaciones, fechas, cláusulas y riesgos.
            Luego chatea directamente con el documento.
          </p>
        </div>

        <UploadZone
          onDocumentProcessed={handleDocumentProcessed}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {documents.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-zinc-300 font-semibold text-sm uppercase tracking-wider">
                Documentos
                <span className="ml-2 text-zinc-600 font-normal normal-case tracking-normal">
                  ({documents.length})
                </span>
              </h2>
            </div>
            <DocumentGrid
              documents={documents}
              onOpenDoc={handleOpenDoc}
              onDeleteDoc={handleDeleteDoc}
            />
          </section>
        )}
      </main>

      {selectedDoc && (
        <ChatPanel
          doc={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
