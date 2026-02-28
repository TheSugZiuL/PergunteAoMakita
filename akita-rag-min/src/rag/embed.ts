import { config } from "../config.js";

export interface EmbeddingsProvider {
  embed(text: string): Promise<number[]>;
}

class OllamaEmbeddingsProvider implements EmbeddingsProvider {
  async embed(text: string): Promise<number[]> {
    const res = await fetch(`${config.ollamaBaseUrl}/api/embeddings`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: config.ollamaEmbedModel,
        prompt: text
      })
    });

    if (!res.ok) {
      const details = await safeErrorDetails(res);
      throw new Error(`Ollama embeddings HTTP ${res.status}${details ? ` - ${details}` : ""}`);
    }
    const data = (await res.json()) as { embedding?: number[] };
    if (!data.embedding?.length) throw new Error("Ollama embeddings returned empty vector");
    assertEmbeddingDimension(data.embedding.length);
    return data.embedding;
  }
}

class OpenAIEmbeddingsProvider implements EmbeddingsProvider {
  async embed(text: string): Promise<number[]> {
    if (!config.openaiApiKey) throw new Error("OPENAI_API_KEY is required for openai provider");

    const res = await fetch(`${config.openaiBaseUrl}/embeddings`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${config.openaiApiKey}`
      },
      body: JSON.stringify({
        input: text,
        model: config.openaiEmbedModel,
        dimensions: maybeDimensions(config.openaiEmbedModel)
      })
    });

    if (!res.ok) {
      const details = await safeErrorDetails(res);
      throw new Error(`OpenAI embeddings HTTP ${res.status}${details ? ` - ${details}` : ""}`);
    }
    const data = (await res.json()) as { data?: Array<{ embedding: number[] }> };
    const embedding = data.data?.[0]?.embedding;
    if (!embedding?.length) throw new Error("OpenAI embeddings returned empty vector");
    assertEmbeddingDimension(embedding.length);
    return embedding;
  }
}

export function createEmbeddingsProvider(): EmbeddingsProvider {
  if (config.llmProvider === "openai") return new OpenAIEmbeddingsProvider();
  return new OllamaEmbeddingsProvider();
}

function maybeDimensions(model: string): number | undefined {
  if (model.startsWith("text-embedding-3")) return config.embeddingDim;
  return undefined;
}

function assertEmbeddingDimension(actual: number): void {
  if (actual !== config.embeddingDim) {
    throw new Error(
      `Embedding dimension mismatch: got ${actual}, expected ${config.embeddingDim}. ` +
        "Ajuste EMBEDDING_DIM ou OPENAI_EMBED_MODEL/OLLAMA_EMBED_MODEL para o mesmo tamanho."
    );
  }
}

async function safeErrorDetails(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: { message?: string }; message?: string };
    return data?.error?.message || data?.message || "";
  } catch {
    return "";
  }
}

