import { NextRequest, NextResponse } from 'next/server';
import { createKimiClient, MINING_SYSTEM_PROMPT } from '@/lib/kimi';
import { getMoonshotConfig } from '@/lib/server-config';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let body: { text: string; fileName: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Cuerpo de solicitud inválido' }, { status: 400 });
  }

  const { text, fileName } = body;

  if (!text || text.trim().length === 0) {
    return NextResponse.json({ error: 'No se pudo extraer texto del PDF' }, { status: 400 });
  }

  // Limit text to reduce token usage and latency on large documents
  const truncatedText = text.slice(0, 30000);

  try {
    const { apiKey, model } = getMoonshotConfig();
    const client = createKimiClient(apiKey);

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: MINING_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Analiza y extrae toda la información estructurada del siguiente documento legal:\n\nNOMBRE DEL ARCHIVO: ${fileName}\n\nCONTENIDO:\n${truncatedText}`,
        },
      ],
    });

    const rawContent = completion.choices[0]?.message?.content ?? '';

    // Parse JSON — strip any accidental markdown fences
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Respuesta inválida del modelo' }, { status: 500 });
    }

    const miningResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(miningResult);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error desconocido';
    console.error('[extract]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
