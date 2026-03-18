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
        parts.push(<strong key={key++} className="text-zinc-200 font-semibold">{first[1]}</strong>);
      } else if (first === italicMatch) {
        parts.push(<em key={key++} className="text-zinc-300">{first[1]}</em>);
      } else if (first === codeMatch) {
        parts.push(
          <code key={key++} className="bg-zinc-800 text-blue-300 text-xs px-1.5 py-0.5 rounded font-mono">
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
            ? 'bg-blue-600/20 border border-blue-500/30'
            : 'bg-zinc-800 border border-zinc-700'
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-blue-400" />
        ) : (
          <Scale className="w-3.5 h-3.5 text-zinc-400" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-blue-600/20 border border-blue-500/20 text-zinc-200 rounded-tr-sm'
            : 'bg-zinc-800/60 border border-zinc-700/50 text-zinc-300 rounded-tl-sm'
        )}
      >
        <div className="space-y-1">{renderMarkdown(message.content)}</div>
      </div>
    </div>
  );
}
