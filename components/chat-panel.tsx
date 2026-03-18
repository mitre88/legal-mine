'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Send, Trash2, FileText, AlertTriangle, Users, Calendar, DollarSign, Scale } from 'lucide-react';
import { LegalDocument, ChatMessage } from '@/lib/types';
import { getConversation, saveMessage, clearConversation } from '@/lib/storage';
import { getApiKey } from '@/lib/storage';
import { generateId, formatDate } from '@/lib/utils';
import { ChatMessageBubble } from '@/components/chat-message';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  doc: LegalDocument;
  onClose: () => void;
  onOpenSettings: () => void;
}

type ActiveTab = 'chat' | 'details';

export function ChatPanel({ doc, onClose, onOpenSettings }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load persisted conversation
  useEffect(() => {
    const conv = getConversation(doc.id);
    setMessages(conv.messages);
  }, [doc.id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when switching to chat tab
  useEffect(() => {
    if (activeTab === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [activeTab]);

  const sendMessage = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const apiKey = getApiKey();
    if (!apiKey) {
      toast.error('Configura tu API key primero', {
        action: { label: 'Configurar', onClick: onOpenSettings },
      });
      return;
    }

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    saveMessage(doc.id, userMsg);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          message: trimmed,
          documentContent: doc.rawText,
          history: messages.slice(-10),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Error en el chat');
      }

      const { response } = await res.json();

      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      saveMessage(doc.id, assistantMsg);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [input, loading, doc, messages, onOpenSettings]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClearChat = () => {
    clearConversation(doc.id);
    setMessages([]);
    toast.success('Conversación limpiada');
  };

  const suggestedQuestions = [
    '¿Cuáles son las obligaciones principales de cada parte?',
    '¿Qué fechas importantes contiene este documento?',
    '¿Existen cláusulas de penalización?',
    '¿Cuál es la vigencia del contrato?',
    '¿Hay alguna cláusula de rescisión?',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-xl flex flex-col bg-zinc-950 border-l border-zinc-800 shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="flex-shrink-0 border-b border-zinc-800 px-5 pt-5 pb-0">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                <FileText className="w-4 h-4 text-zinc-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-zinc-100 font-semibold text-sm line-clamp-1">{doc.name}</h2>
                <p className="text-zinc-600 text-xs mt-0.5">
                  {doc.pageCount} {doc.pageCount === 1 ? 'página' : 'páginas'} · {formatDate(doc.uploadedAt)}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1">
            {(['chat', 'details'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-px',
                  activeTab === tab
                    ? 'text-blue-400 border-blue-500 bg-blue-500/5'
                    : 'text-zinc-500 border-transparent hover:text-zinc-300'
                )}
              >
                {tab === 'chat' ? 'Chat con IA' : 'Detalles'}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
              {messages.length === 0 ? (
                <div className="space-y-5">
                  <div className="text-center py-6">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mx-auto mb-3">
                      <Scale className="w-5 h-5 text-zinc-500" />
                    </div>
                    <p className="text-zinc-400 font-medium text-sm">Asistente Legal</p>
                    <p className="text-zinc-600 text-xs mt-1 max-w-xs mx-auto">
                      Haz preguntas sobre el documento. Solo responderé con información que esté en él.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-zinc-600 text-xs font-medium px-1">Preguntas sugeridas</p>
                    {suggestedQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setInput(q);
                          inputRef.current?.focus();
                        }}
                        className="w-full text-left text-xs text-zinc-400 bg-zinc-800/40 hover:bg-zinc-800 border border-zinc-700/50 hover:border-zinc-600 rounded-xl px-3 py-2.5 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <ChatMessageBubble key={msg.id} message={msg} />
                  ))}
                  {loading && (
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                        <Scale className="w-3.5 h-3.5 text-zinc-400" />
                      </div>
                      <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-2xl rounded-tl-sm px-4 py-3">
                        <div className="flex gap-1 items-center h-4">
                          <div className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0ms]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:150ms]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:300ms]" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <div className="flex-shrink-0 border-t border-zinc-800 p-4 space-y-3">
              {messages.length > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={handleClearChat}
                    className="flex items-center gap-1 text-xs text-zinc-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Limpiar chat
                  </button>
                </div>
              )}
              <div className="flex gap-2 items-end">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Pregunta sobre el documento..."
                  rows={1}
                  className={cn(
                    'flex-1 bg-zinc-800/60 border border-zinc-700 rounded-xl px-4 py-3',
                    'text-zinc-100 text-sm placeholder-zinc-600',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/30',
                    'resize-none transition-all min-h-[44px] max-h-[120px]'
                  )}
                  style={{ height: 'auto' }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                  }}
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={sendMessage}
                  disabled={!input.trim() || loading}
                  className="flex-shrink-0 h-[44px] w-[44px] p-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-zinc-700 text-xs text-center">
                Enter para enviar · Shift+Enter para nueva línea
              </p>
            </div>
          </>
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5 min-h-0">
            {/* Summary */}
            {doc.summary && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Resumen</h3>
                <p className="text-zinc-300 text-sm leading-relaxed bg-zinc-800/40 rounded-xl p-4 border border-zinc-700/50">
                  {doc.summary}
                </p>
              </section>
            )}

            {/* Risk Flags */}
            {doc.structure?.riskFlags && doc.structure.riskFlags.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Alertas de Riesgo
                </h3>
                <div className="space-y-1.5">
                  {doc.structure.riskFlags.map((flag, i) => (
                    <div key={i} className="flex gap-2 bg-amber-950/20 border border-amber-800/30 rounded-xl p-3">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-amber-200/80 text-xs leading-relaxed">{flag}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Parties */}
            {doc.entities?.parties && doc.entities.parties.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Partes Involucradas
                </h3>
                <div className="space-y-1">
                  {doc.entities.parties.map((party, i) => (
                    <div key={i} className="flex items-center gap-2 bg-zinc-800/40 rounded-lg px-3 py-2 border border-zinc-700/40">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                      <span className="text-zinc-300 text-xs">{party}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Dates */}
            {doc.entities?.dates && doc.entities.dates.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Fechas Importantes
                </h3>
                <div className="space-y-1">
                  {doc.entities.dates.map((date, i) => (
                    <div key={i} className="bg-zinc-800/40 rounded-lg px-3 py-2 border border-zinc-700/40">
                      <span className="text-zinc-300 text-xs">{date}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Amounts */}
            {doc.entities?.amounts && doc.entities.amounts.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" />
                  Montos y Valores
                </h3>
                <div className="space-y-1">
                  {doc.entities.amounts.map((amount, i) => (
                    <div key={i} className="flex items-center gap-2 bg-emerald-950/20 rounded-lg px-3 py-2 border border-emerald-800/30">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                      <span className="text-emerald-200/80 text-xs">{amount}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Provisions */}
            {doc.structure?.keyProvisions && doc.structure.keyProvisions.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Disposiciones Clave</h3>
                <div className="space-y-1.5">
                  {doc.structure.keyProvisions.map((prov, i) => (
                    <div key={i} className="bg-zinc-800/40 rounded-xl px-3 py-2.5 border border-zinc-700/40">
                      <p className="text-zinc-300 text-xs leading-relaxed">{prov}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Obligations */}
            {doc.entities?.obligations && doc.entities.obligations.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Obligaciones</h3>
                <div className="space-y-1.5">
                  {doc.entities.obligations.map((obl, i) => (
                    <div key={i} className="flex gap-2 bg-zinc-800/40 rounded-xl px-3 py-2.5 border border-zinc-700/40">
                      <span className="text-zinc-600 text-xs font-mono flex-shrink-0 mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                      <p className="text-zinc-300 text-xs leading-relaxed">{obl}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Sections */}
            {doc.structure?.sections && doc.structure.sections.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Estructura del Documento</h3>
                <div className="flex flex-wrap gap-1.5">
                  {doc.structure.sections.map((section, i) => (
                    <Badge key={i} variant="default">{section}</Badge>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
