export interface LegalDocument {
  id: string;
  name: string;
  uploadedAt: string;
  pageCount: number;
  rawText: string;
  summary: string;
  entities: DocumentEntities;
  structure: DocumentStructure;
  miningStatus: 'pending' | 'processing' | 'done' | 'error';
}

export interface DocumentEntities {
  parties: string[];
  dates: string[];
  obligations: string[];
  clauses: string[];
  amounts: string[];
  signatures: string[];
}

export interface DocumentStructure {
  title: string;
  type: string;
  sections: string[];
  keyProvisions: string[];
  riskFlags: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface DocumentConversation {
  documentId: string;
  messages: ChatMessage[];
}
