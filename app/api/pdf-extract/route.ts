import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let body: { base64: string; fileName: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Cuerpo inválido' }, { status: 400 });
  }

  const { base64, fileName } = body;

  if (!base64) {
    return NextResponse.json({ error: 'base64 requerido' }, { status: 400 });
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse') as (dataBuffer: Buffer) => Promise<{
      text?: string;
      numpages?: number;
    }>;

    // Convert base64 back to Buffer
    const buffer = Buffer.from(base64, 'base64');
    const result = await pdfParse(buffer);

    const text: string = result.text ?? '';
    const pageCount: number = result.numpages ?? 1;

    console.log(`[pdf-extract] ${fileName}: ${pageCount} pages, ${text.length} chars`);

    return NextResponse.json({ text, pageCount });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error procesando PDF';
    console.error('[pdf-extract]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
