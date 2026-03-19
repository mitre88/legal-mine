'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Send, Trash2, FileText, AlertTriangle, Users, Calendar, DollarSign, Scale } from 'lucide-react';
import { LegalDocument, ChatMessage } from '@/lib/types';
import { getConversation, saveMessage, clearConversation } from '@/lib/storage';
import { generateId, formatDate } from '@/lib/utils';
import { ChatMessageBubble } from '@/components/chat-message';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ChatPanelProps {
  doc: LegalDocument;
  onClose: () => void;
}

type ActiveTab = 'chat' | 'details';

export function ChatPanel({ doc, onClose }: ChatPanelProps) {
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
  }, [input, loading, doc, messages]);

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
        className="absolute inset-0 bg-[rgba(2,6,13,0.6)] backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-xl flex flex-col border-l border-[color:var(--border-soft)] bg-[linear-gradient(165deg,rgba(10,19,36,0.96),rgba(14,25,46,0.93))] shadow-[0_40px_90px_-36px_rgba(4,8,20,0.95)]">
        {/* Header */}
        <div className="flex-shrink-0 border-b border-[rgba(124,151,200,0.28)] px-5 pt-5 pb-0">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-[rgba(30,47,82,0.86)] border border-[rgba(125,152,198,0.34)] flex items-center justify-center">
                <FileText className="w-4 h-4 text-[#c4d8ff]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[#edf3ff] font-semibold text-sm line-clamp-1">{doc.name}</h2>
                <p className="text-[color:var(--text-subtle)] text-xs mt-0.5">
                  {doc.pageCount} {doc.pageCount === 1 ? 'página' : 'páginas'} · {formatDate(doc.uploadedAt)}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-[color:var(--text-subtle)] hover:text-[#edf3ff] hover:bg-[rgba(29,45,78,0.72)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 pb-1">
            {(['chat', 'details'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded-xl transition-all border',
                  activeTab === tab
                    ? 'text-[#eff4ff] border-[rgba(136,168,234,0.54)] bg-[rgba(55,86,150,0.44)] shadow-[0_18px_32px_-24px_rgba(103,144,231,0.95)]'
                    : 'text-[color:var(--text-subtle)] border-transparent hover:text-[#d9e6ff] hover:bg-[rgba(24,38,67,0.62)]'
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
                    <div className="w-12 h-12 rounded-2xl bg-[rgba(32,50,84,0.84)] border border-[rgba(125,151,197,0.36)] flex items-center justify-center mx-auto mb-3">
                      <Scale className="w-5 h-5 text-[#c4d7ff]" />
                    </div>
                    <p className="text-[#e4edff] font-medium text-sm">Asistente Legal</p>
                    <p className="text-[color:var(--text-subtle)] text-xs mt-1 max-w-xs mx-auto">
                      Haz preguntas sobre el documento. Solo responderé con información que esté en él.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[color:var(--text-subtle)] text-xs font-medium px-1">Preguntas sugeridas</p>
                    {suggestedQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setInput(q);
                          inputRef.current?.focus();
                        }}
                        className="w-full text-left text-xs text-[#d4e2ff] bg-[rgba(20,34,61,0.72)] hover:bg-[rgba(25,41,73,0.84)] border border-[rgba(121,147,191,0.32)] hover:border-[rgba(141,170,227,0.44)] rounded-xl px-3 py-2.5 transition-colors"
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
                      <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-[rgba(26,42,74,0.88)] border border-[rgba(123,149,197,0.34)] flex items-center justify-center">
                        <Scale className="w-3.5 h-3.5 text-[#bfd2fb]" />
                      </div>
                      <div className="bg-[rgba(17,31,57,0.75)] border border-[rgba(119,145,192,0.3)] rounded-2xl rounded-tl-sm px-4 py-3">
                        <div className="flex gap-1 items-center h-4">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#8fb1f8] animate-bounce [animation-delay:0ms]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-[#8fb1f8] animate-bounce [animation-delay:150ms]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-[#8fb1f8] animate-bounce [animation-delay:300ms]" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <div className="flex-shrink-0 border-t border-[rgba(124,151,200,0.28)] p-4 space-y-3">
              {messages.length > 0 && (
                <div className="flex justify-end">
                  <button
                    onClick={handleClearChat}
                    className="flex items-center gap-1 text-xs text-[color:var(--text-subtle)] hover:text-[color:var(--danger)] transition-colors"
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
                    'flex-1 bg-[rgba(20,33,60,0.82)] border border-[rgba(125,151,194,0.34)] rounded-xl px-4 py-3',
                    'text-[#ebf2ff] text-sm placeholder-[color:var(--text-subtle)]',
                    'focus:outline-none focus:ring-2 focus:ring-[color:var(--ring)] focus:border-[rgba(147,177,231,0.58)]',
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
                  className="flex-shrink-0 h-[44px] w-[44px] p-0 rounded-xl"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-[color:var(--text-subtle)] text-xs text-center">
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
                <h3 className="text-[#cedcfb] text-xs font-semibold uppercase tracking-wider">Resumen</h3>
                <p className="text-[#dde8ff] text-sm leading-relaxed bg-[rgba(18,32,57,0.68)] rounded-xl p-4 border border-[rgba(121,147,192,0.32)]">
                  {doc.summary}
                </p>
              </section>
            )}

            {/* Risk Flags */}
            {doc.structure?.riskFlags && doc.structure.riskFlags.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#f5d3a5] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#f7c067]" />
                  Alertas de Riesgo
                </h3>
                <div className="space-y-1.5">
                  {doc.structure.riskFlags.map((flag, i) => (
                    <div key={i} className="flex gap-2 bg-[rgba(104,75,31,0.38)] border border-[rgba(238,185,94,0.36)] rounded-xl p-3">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#f7c067] flex-shrink-0 mt-0.5" />
                      <p className="text-[#ffe1bc] text-xs leading-relaxed">{flag}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Parties */}
            {doc.entities?.parties && doc.entities.parties.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#cedcfb] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Partes Involucradas
                </h3>
                <div className="space-y-1">
                  {doc.entities.parties.map((party, i) => (
                    <div key={i} className="flex items-center gap-2 bg-[rgba(18,33,58,0.68)] rounded-lg px-3 py-2 border border-[rgba(120,146,191,0.3)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#8fb1ff] flex-shrink-0" />
                      <span className="text-[#dce8ff] text-xs">{party}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Dates */}
            {doc.entities?.dates && doc.entities.dates.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#cedcfb] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Fechas Importantes
                </h3>
                <div className="space-y-1">
                  {doc.entities.dates.map((date, i) => (
                    <div key={i} className="bg-[rgba(18,33,58,0.68)] rounded-lg px-3 py-2 border border-[rgba(120,146,191,0.3)]">
                      <span className="text-[#dce8ff] text-xs">{date}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Amounts */}
            {doc.entities?.amounts && doc.entities.amounts.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#b9ecd9] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" />
                  Montos y Valores
                </h3>
                <div className="space-y-1">
                  {doc.entities.amounts.map((amount, i) => (
                    <div key={i} className="flex items-center gap-2 bg-[rgba(25,71,58,0.34)] rounded-lg px-3 py-2 border border-[rgba(98,196,160,0.32)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[color:var(--success)] flex-shrink-0" />
                      <span className="text-[#c7f7e8] text-xs">{amount}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Provisions */}
            {doc.structure?.keyProvisions && doc.structure.keyProvisions.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#cedcfb] text-xs font-semibold uppercase tracking-wider">Disposiciones Clave</h3>
                <div className="space-y-1.5">
                  {doc.structure.keyProvisions.map((prov, i) => (
                    <div key={i} className="bg-[rgba(18,33,58,0.68)] rounded-xl px-3 py-2.5 border border-[rgba(120,146,191,0.3)]">
                      <p className="text-[#dce8ff] text-xs leading-relaxed">{prov}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Obligations */}
            {doc.entities?.obligations && doc.entities.obligations.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#cedcfb] text-xs font-semibold uppercase tracking-wider">Obligaciones</h3>
                <div className="space-y-1.5">
                  {doc.entities.obligations.map((obl, i) => (
                    <div key={i} className="flex gap-2 bg-[rgba(18,33,58,0.68)] rounded-xl px-3 py-2.5 border border-[rgba(120,146,191,0.3)]">
                      <span className="text-[color:var(--text-subtle)] text-xs font-mono flex-shrink-0 mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                      <p className="text-[#dce8ff] text-xs leading-relaxed">{obl}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Sections */}
            {doc.structure?.sections && doc.structure.sections.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[#cedcfb] text-xs font-semibold uppercase tracking-wider">Estructura del Documento</h3>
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
