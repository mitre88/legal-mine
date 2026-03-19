'use client';

import { ChatMessage as ChatMessageType } from '@/lib/types';
import { Scale, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: ChatMessageType;
}

// Very simple markdown renderer for bold, italic, inline code, and line breaks
function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    // Split by bold (**...**), italic (*...*), inline code (`...`)
    const parts: React.ReactNode[] = [];
    let remaining = line;
    let key = 0;

    while (remaining.length > 0) {
      // Bold
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
      // Italic
      const italicMatch = remaining.match(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/);
      // Inline code
      const codeMatch = remaining.match(/`(.+?)`/);

      const matches = [boldMatch, italicMatch, codeMatch]
        .filter(Boolean)
        .sort((a, b) => (a!.index ?? 0) - (b!.index ?? 0));

      if (matches.length === 0) {
        parts.push(<span key={key++}>{remaining}</span>);
        break;
      }

      const first = matches[0]!;
      const before = remaining.slice(0, first.index);
      if (before) parts.push(<span key={key++}>{before}</span>);

      if (first === boldMatch) {
        parts.push(<strong key={key++} className="text-[#e9f1ff] font-semibold">{first[1]}</strong>);
      } else if (first === italicMatch) {
        parts.push(<em key={key++} className="text-[#d1defd]">{first[1]}</em>);
      } else if (first === codeMatch) {
        parts.push(
          <code key={key++} className="bg-[rgba(25,42,76,0.88)] text-[#b8d0ff] text-xs px-1.5 py-0.5 rounded font-mono border border-[rgba(130,159,213,0.3)]">
            {first[1]}
          </code>
        );
      }

      remaining = remaining.slice((first.index ?? 0) + first[0].length);
    }

    return (
      <span key={lineIdx}>
        {parts}
        {lineIdx < lines.length - 1 && line.trim() === '' ? (
          <span className="block h-2" />
        ) : lineIdx < lines.length - 1 ? (
          <br />
        ) : null}
      </span>
    );
  });
}

export function ChatMessageBubble({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div
        className={cn(
          'flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5',
          isUser
            ? 'bg-[rgba(68,111,202,0.33)] border border-[rgba(138,170,237,0.5)]'
            : 'bg-[rgba(28,45,77,0.86)] border border-[rgba(124,149,194,0.32)]'
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-[#e8f0ff]" />
        ) : (
          <Scale className="w-3.5 h-3.5 text-[#bdd1fb]" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-[rgba(70,112,202,0.27)] border border-[rgba(128,159,226,0.44)] text-[#eef4ff] rounded-tr-sm'
            : 'bg-[rgba(17,31,58,0.7)] border border-[rgba(121,149,198,0.28)] text-[#d6e2fd] rounded-tl-sm'
        )}
      >
        <div className="space-y-1">{renderMarkdown(message.content)}</div>
      </div>
    </div>
  );
}
