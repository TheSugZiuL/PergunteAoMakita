export type Role = "user" | "assistant" | "system";

export type Source = {
  title: string;
  url: string;
  snippet?: string;
};

export type ChatMessage = {
  role: Role;
  content: string;
  sources?: Source[];
  id: string;
};

export type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
};

export type ChatConfig = {
  temperature: number;
  top_p: number;
  model: string;
  max_tokens: number;
  showSourcesAlways: boolean;
};

export type ChatSettings = ChatConfig & {
  systemPrompt: string;
};

export type ChatResponse = {
  answer: string;
  sources: Source[];
};

export type AdminStatus = {
  documents: number;
  chunks: number;
  lastRunAt: string | null;
  provider?: string;
  chatModel?: string;
  embedModel?: string;
  embeddingDim?: number;
};
