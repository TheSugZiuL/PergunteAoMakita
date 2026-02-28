import { config } from "../config.js";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type ChatOptions = {
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
};

export interface ChatProvider {
  chat(messages: ChatMessage[], options: ChatOptions): Promise<string>;
}

class OllamaChatProvider implements ChatProvider {
  async chat(messages: ChatMessage[], options: ChatOptions): Promise<string> {
    const res = await fetch(`${config.ollamaBaseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: config.ollamaChatModel,
        stream: false,
        messages,
        options: {
          temperature: options.temperature,
          top_p: options.top_p,
          num_predict: options.max_tokens
        }
      })
    });

    if (!res.ok) {
      const details = await safeErrorDetails(res);
      throw new Error(`Ollama chat HTTP ${res.status}${details ? ` - ${details}` : ""}`);
    }

    const data = (await res.json()) as { message?: { content?: string } };
    const text = data.message?.content?.trim();
    if (!text) throw new Error("Ollama chat returned empty content");
    return text;
  }
}

class OpenAIChatProvider implements ChatProvider {
  async chat(messages: ChatMessage[], options: ChatOptions): Promise<string> {
    if (!config.openaiApiKey) throw new Error("OPENAI_API_KEY is required for openai provider");

    const res = await fetch(`${config.openaiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${config.openaiApiKey}`
      },
      body: JSON.stringify({
        model: config.openaiChatModel,
        messages,
        temperature: options.temperature,
        top_p: options.top_p,
        max_tokens: options.max_tokens
      })
    });

    if (!res.ok) {
      const details = await safeErrorDetails(res);
      throw new Error(`OpenAI chat HTTP ${res.status}${details ? ` - ${details}` : ""}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("OpenAI chat returned empty content");
    return text;
  }
}

export function createChatProvider(): ChatProvider {
  if (config.llmProvider === "openai") return new OpenAIChatProvider();
  return new OllamaChatProvider();
}

async function safeErrorDetails(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: { message?: string }; message?: string };
    return data?.error?.message || data?.message || "";
  } catch {
    return "";
  }
}

