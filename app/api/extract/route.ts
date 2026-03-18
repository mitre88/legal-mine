import { NextRequest, NextResponse } from 'next/server';
import { createKimiClient, MINING_SYSTEM_PROMPT } from '@/lib/kimi';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-api-key');
  if (!apiKey) {
    return NextResponse.json({ error: 'API key requerida' }, { status: 401 });
  }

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

  // Limit text to avoid token overflow — 30k chars is safe for moonshot-v1-32k
  const truncatedText = text.slice(0, 30000);

  try {
    const client = createKimiClient(apiKey);

    const completion = await client.chat.completions.create({
      model: 'moonshot-v1-32k',
      messages: [
        { role: 'system', content: MINING_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Analiza y extrae toda la información estructurada del siguiente documento legal:\n\nNOMBRE DEL ARCHIVO: ${fileName}\n\nCONTENIDO:\n${truncatedText}`,
        },
      ],
      temperature: 0.1,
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
