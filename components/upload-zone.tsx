'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { LegalDocument, DocumentEntities, DocumentStructure } from '@/lib/types';
import { getApiKey, saveDocument } from '@/lib/storage';
import { generateId } from '@/lib/utils';

interface UploadZoneProps {
  onDocumentProcessed: (doc: LegalDocument) => void;
  onOpenSettings: () => void;
}

type ProcessingStep = 'idle' | 'reading' | 'extracting' | 'mining' | 'done';

const stepLabels: Record<ProcessingStep, string> = {
  idle: '',
  reading: 'Leyendo PDF...',
  extracting: 'Extrayendo texto...',
  mining: 'Minando con IA...',
  done: 'Completado',
};

export function UploadZone({ onDocumentProcessed, onOpenSettings }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [step, setStep] = useState<ProcessingStep>('idle');
  const [fileName, setFileName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      const apiKey = getApiKey();
      if (!apiKey) {
        toast.error('Configura tu API key primero', {
          action: { label: 'Configurar', onClick: onOpenSettings },
        });
        return;
      }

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
            'x-api-key': apiKey,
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
    [onDocumentProcessed, onOpenSettings]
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
        'relative rounded-2xl border-2 border-dashed p-10 flex flex-col items-center justify-center gap-4',
        'transition-all duration-200 cursor-pointer select-none',
        isDragging
          ? 'border-blue-500 bg-blue-500/5 scale-[1.01]'
          : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/40 hover:bg-zinc-900/60',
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
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-zinc-300 font-medium text-sm">{stepLabels[step]}</p>
            {fileName && (
              <p className="text-zinc-600 text-xs mt-1 max-w-xs truncate">{fileName}</p>
            )}
          </div>
          <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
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
              'w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200',
              isDragging
                ? 'bg-blue-600/20 border border-blue-500/40'
                : 'bg-zinc-800 border border-zinc-700'
            )}
          >
            {isDragging ? (
              <FileText className="w-5 h-5 text-blue-400" />
            ) : (
              <Upload className="w-5 h-5 text-zinc-400" />
            )}
          </div>

          <div className="text-center space-y-1">
            <p className="text-zinc-300 font-medium text-sm">
              {isDragging ? 'Suelta el PDF aquí' : 'Arrastra un PDF o haz clic para seleccionar'}
            </p>
            <p className="text-zinc-600 text-xs">Contratos, acuerdos, convenios, poderes notariales...</p>
          </div>
        </>
      )}
    </div>
  );
}
