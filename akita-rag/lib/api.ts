import type { AdminStatus, ChatMessage, ChatResponse, ChatSettings } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

async function parseApiResponse<T>(res: Response, endpoint: string): Promise<T> {
  const contentType = res.headers.get("content-type") ?? "";
  const raw = await res.text();
  let data: unknown = null;

  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const errorMessage = typeof (data as { error?: unknown } | null)?.error === "string" ? (data as { error: string }).error : null;
    if (errorMessage) throw new Error(errorMessage);

    if (!contentType.includes("application/json")) {
      throw new Error(
        `A API em ${endpoint} retornou ${res.status} (${res.statusText}) em formato nao JSON. Ajuste NEXT_PUBLIC_API_BASE_URL no .env.local.`
      );
    }

    throw new Error(`Falha na requisicao para ${endpoint} (${res.status}).`);
  }

  if (data === null) {
    throw new Error(`Resposta invalida da API em ${endpoint}: JSON ausente ou mal formatado.`);
  }

  return data as T;
}

export async function sendChat(params: {
  messages: ChatMessage[];
  settings: ChatSettings;
  signal?: AbortSignal;
}): Promise<ChatResponse> {
  const payload = {
    messages: params.messages.map((m) => ({ role: m.role, content: m.content })),
    config: {
      temperature: params.settings.temperature,
      top_p: params.settings.top_p,
      max_tokens: params.settings.max_tokens,
      model: params.settings.model
    },
    systemPrompt: params.settings.systemPrompt
  };

  const res = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    signal: params.signal
  });

  return parseApiResponse<ChatResponse>(res, `${API_BASE_URL}/chat`);
}

export async function getStatus(): Promise<AdminStatus> {
  const res = await fetch(`${API_BASE_URL}/admin/status`, { cache: "no-store" });
  return parseApiResponse<AdminStatus>(res, `${API_BASE_URL}/admin/status`);
}

export async function runIngest() {
  const res = await fetch(`${API_BASE_URL}/admin/ingest/run`, { method: "POST" });
  return parseApiResponse<Record<string, unknown>>(res, `${API_BASE_URL}/admin/ingest/run`);
}

export async function runReindex() {
  const res = await fetch(`${API_BASE_URL}/admin/reindex`, { method: "POST" });
  return parseApiResponse<Record<string, unknown>>(res, `${API_BASE_URL}/admin/reindex`);
}
