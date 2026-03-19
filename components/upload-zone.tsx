'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { LegalDocument, DocumentEntities, DocumentStructure } from '@/lib/types';
import { saveDocument } from '@/lib/storage';
import { generateId } from '@/lib/utils';

interface UploadZoneProps {
  onDocumentProcessed: (doc: LegalDocument) => void;
}

type ProcessingStep = 'idle' | 'reading' | 'extracting' | 'mining' | 'done';

const stepLabels: Record<ProcessingStep, string> = {
  idle: '',
  reading: 'Leyendo PDF...',
  extracting: 'Extrayendo texto...',
  mining: 'Minando con IA...',
  done: 'Completado',
};

export function UploadZone({ onDocumentProcessed }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [step, setStep] = useState<ProcessingStep>('idle');
  const [fileName, setFileName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        toast.error('Solo se aceptan archivos PDF');
        return;
      }

      setFileName(file.name);

      try {
        // Step 1: Read the PDF as ArrayBuffer
        setStep('reading');
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        // Step 2: Extract text client-side via API (pdf-parse runs server-side)
        setStep('extracting');
        const formData = new FormData();
        formData.append('file', file);

        // We send the raw bytes as base64 to a text extraction endpoint
        // Actually we use pdf-parse server-side via a separate route
        const base64 = btoa(String.fromCharCode(...uint8Array));
        const extractResponse = await fetch('/api/pdf-extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64, fileName: file.name }),
        });

        if (!extractResponse.ok) {
          const err = await extractResponse.json();
          throw new Error(err.error ?? 'Error extrayendo texto del PDF');
        }

        const { text, pageCount } = await extractResponse.json();

        if (!text || text.trim().length < 50) {
          throw new Error('El PDF no contiene texto legible. Puede ser un PDF escaneado.');
        }

        // Step 3: Mine the document with Kimi
        setStep('mining');
        const mineResponse = await fetch('/api/extract', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text, fileName: file.name }),
        });

        if (!mineResponse.ok) {
          const err = await mineResponse.json();
          throw new Error(err.error ?? 'Error analizando el documento');
        }

        const miningResult = await mineResponse.json();

        // Build the document object
        const doc: LegalDocument = {
          id: generateId(),
          name: file.name.replace(/\.pdf$/i, ''),
          uploadedAt: new Date().toISOString(),
          pageCount: pageCount ?? 1,
          rawText: text,
          summary: miningResult.summary ?? '',
          entities: (miningResult.entities ?? {}) as DocumentEntities,
          structure: (miningResult.structure ?? {}) as DocumentStructure,
          miningStatus: 'done',
        };

        saveDocument(doc);
        setStep('done');
        onDocumentProcessed(doc);
        toast.success(`"${doc.name}" procesado correctamente`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error desconocido';
        toast.error(message);
      } finally {
        setStep('idle');
        setFileName('');
      }
    },
    [onDocumentProcessed]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      e.target.value = '';
    },
    [processFile]
  );

  const isProcessing = step !== 'idle';

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !isProcessing && inputRef.current?.click()}
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-dashed p-8 sm:p-10 flex flex-col items-center justify-center gap-4',
        'transition-all duration-300 cursor-pointer select-none',
        'before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(500px_220px_at_8%_0%,rgba(98,141,235,0.2),transparent_70%)] before:opacity-90',
        isDragging
          ? 'border-[rgba(142,181,255,0.58)] bg-[rgba(27,48,84,0.7)] scale-[1.01]'
          : 'border-[color:var(--border-soft)] hover:border-[color:var(--border-strong)] bg-[color:var(--surface-1)] hover:bg-[color:var(--surface-2)]',
        isProcessing && 'cursor-default pointer-events-none'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {isProcessing ? (
        <div className="relative flex flex-col items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-[rgba(71,115,205,0.26)] border border-[rgba(128,164,234,0.44)] flex items-center justify-center shadow-[0_20px_36px_-24px_rgba(106,146,231,0.95)]">
              <Loader2 className="w-5 h-5 text-[#d0e1ff] animate-spin" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-[#e7efff] font-medium text-sm">{stepLabels[step]}</p>
            {fileName && (
              <p className="text-[color:var(--text-subtle)] text-xs mt-1 max-w-xs truncate">{fileName}</p>
            )}
          </div>
          <div className="w-52 h-1.5 bg-[rgba(23,35,61,0.92)] rounded-full overflow-hidden border border-[rgba(128,153,204,0.2)]">
            <div
              className="h-full bg-[linear-gradient(90deg,#6f9eff,#8ab2ff)] rounded-full transition-all duration-500"
              style={{
                width:
                  step === 'reading' ? '25%' : step === 'extracting' ? '55%' : step === 'mining' ? '85%' : '100%',
              }}
            />
          </div>
        </div>
      ) : (
        <>
          <div
            className={cn(
              'relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200',
              isDragging
                ? 'bg-[rgba(68,110,198,0.35)] border border-[rgba(143,175,243,0.52)]'
                : 'bg-[rgba(20,33,57,0.88)] border border-[color:var(--border-soft)]'
            )}
          >
            {isDragging ? (
              <FileText className="w-5 h-5 text-[#d4e4ff]" />
            ) : (
              <Upload className="w-5 h-5 text-[#bed2ff]" />
            )}
          </div>

          <div className="relative z-10 text-center space-y-1">
            <p className="text-[#e8efff] font-medium text-sm">
              {isDragging ? 'Suelta el PDF aquí' : 'Arrastra un PDF o haz clic para seleccionar'}
            </p>
            <p className="text-[color:var(--text-subtle)] text-xs">
              Contratos, acuerdos, convenios, poderes notariales y anexos.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
