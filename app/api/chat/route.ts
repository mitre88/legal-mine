import { NextRequest, NextResponse } from 'next/server';
import { createKimiClient, CHAT_SYSTEM_PROMPT } from '@/lib/kimi';
import { ChatMessage } from '@/lib/types';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-api-key');
  if (!apiKey) {
    return NextResponse.json({ error: 'API key requerida' }, { status: 401 });
  }

  let body: { message: string; documentContent: string; history: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Cuerpo de solicitud inválido' }, { status: 400 });
  }

  const { message, documentContent, history } = body;

  if (!message || !documentContent) {
    return NextResponse.json({ error: 'Mensaje y contenido del documento son requeridos' }, { status: 400 });
  }

  // Limit document content to avoid token overflow
  const truncatedDoc = documentContent.slice(0, 28000);
  const systemPrompt = CHAT_SYSTEM_PROMPT.replace('{document_content}', truncatedDoc);

  try {
    const client = createKimiClient(apiKey);

    // Build message history — last 10 messages max to save tokens
    const recentHistory = history.slice(-10);
    const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: systemPrompt },
      ...recentHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user', content: message },
    ];

    const completion = await client.chat.completions.create({
      model: 'moonshot-v1-32k',
      messages,
      temperature: 0.2,
    });

    const response = completion.choices[0]?.message?.content ?? 'Sin respuesta del modelo.';
    return NextResponse.json({ response });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error desconocido';
    console.error('[chat]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
