import type { ChatSettings, Conversation } from "@/lib/types";

const CHAT_KEY = "akita-rag.conversations";
const SETTINGS_KEY = "akita-rag.settings";

export const defaultSettings: ChatSettings = {
  temperature: 0.7,
  top_p: 0.9,
  model: "gpt-4o-mini",
  max_tokens: 800,
  systemPrompt: "",
  showSourcesAlways: true
};

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CHAT_KEY) || "[]") as Conversation[];
  } catch {
    return [];
  }
}

export function saveConversations(items: Conversation[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHAT_KEY, JSON.stringify(items));
}

export function loadSettings(): ChatSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    return { ...defaultSettings, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") as Partial<ChatSettings>) };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: ChatSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
