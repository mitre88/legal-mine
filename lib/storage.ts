import { LegalDocument, DocumentConversation, ChatMessage } from './types';

const DOCUMENTS_KEY = 'legalmine_documents';
const CONVERSATIONS_KEY = 'legalmine_conversations';
const API_KEY_KEY = 'legalmine_api_key';

// Documents
export function getDocuments(): LegalDocument[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DOCUMENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveDocument(doc: LegalDocument): void {
  if (typeof window === 'undefined') return;
  const docs = getDocuments();
  const existing = docs.findIndex((d) => d.id === doc.id);
  if (existing >= 0) {
    docs[existing] = doc;
  } else {
    docs.unshift(doc);
  }
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(docs));
}

export function deleteDocument(id: string): void {
  if (typeof window === 'undefined') return;
  const docs = getDocuments().filter((d) => d.id !== id);
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(docs));
  deleteConversation(id);
}

export function getDocument(id: string): LegalDocument | null {
  return getDocuments().find((d) => d.id === id) ?? null;
}

// Conversations
export function getConversation(documentId: string): DocumentConversation {
  if (typeof window === 'undefined') return { documentId, messages: [] };
  try {
    const raw = localStorage.getItem(`${CONVERSATIONS_KEY}_${documentId}`);
    return raw ? JSON.parse(raw) : { documentId, messages: [] };
  } catch {
    return { documentId, messages: [] };
  }
}

export function saveMessage(documentId: string, message: ChatMessage): void {
  if (typeof window === 'undefined') return;
  const conv = getConversation(documentId);
  conv.messages.push(message);
  localStorage.setItem(`${CONVERSATIONS_KEY}_${documentId}`, JSON.stringify(conv));
}

export function deleteConversation(documentId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(`${CONVERSATIONS_KEY}_${documentId}`);
}

export function clearConversation(documentId: string): void {
  if (typeof window === 'undefined') return;
  const conv: DocumentConversation = { documentId, messages: [] };
  localStorage.setItem(`${CONVERSATIONS_KEY}_${documentId}`, JSON.stringify(conv));
}

// API Key
export function getApiKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(API_KEY_KEY) ?? '';
}

export function saveApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(API_KEY_KEY, key);
}
