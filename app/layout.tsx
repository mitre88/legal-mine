import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'LegalMine — Análisis Inteligente de Documentos Legales',
  description: 'Carga contratos y documentos legales. La IA extrae y estructura toda la información clave. Haz preguntas directamente al documento.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full dark">
      <body className="min-h-full flex flex-col text-[color:var(--foreground)] antialiased">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'rgba(13, 24, 45, 0.92)',
              border: '1px solid rgba(145, 168, 214, 0.28)',
              color: '#e8ecf8',
              backdropFilter: 'blur(12px)',
            },
          }}
        />
      </body>
    </html>
  );
}
