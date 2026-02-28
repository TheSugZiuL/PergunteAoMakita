import type { NextRequest } from "next/server";

const INTERNAL_API_BASE_URL = process.env.INTERNAL_API_BASE_URL;
const UPSTREAM_TIMEOUT_MS = 30_000;

function getSafeInternalBaseUrl(): URL {
  if (!INTERNAL_API_BASE_URL) {
    throw new Error("INTERNAL_API_BASE_URL nao configurado.");
  }

  let parsed: URL;
  try {
    parsed = new URL(INTERNAL_API_BASE_URL);
  } catch {
    throw new Error("INTERNAL_API_BASE_URL invalido.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("INTERNAL_API_BASE_URL deve usar http ou https.");
  }
  if (parsed.username || parsed.password) {
    throw new Error("INTERNAL_API_BASE_URL nao deve conter credenciais embutidas.");
  }

  return parsed;
}

function getTargetUrl(path: string[], request: NextRequest): string {
  const baseUrl = getSafeInternalBaseUrl().toString();
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const url = new URL(path.join("/"), base);
  url.search = request.nextUrl.search;
  return url.toString();
}

function copyHeaders(req: NextRequest): Headers {
  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  return headers;
}

async function proxy(request: NextRequest, path: string[]) {
  if (!INTERNAL_API_BASE_URL) {
    return Response.json(
      { error: "INTERNAL_API_BASE_URL nao configurado no ambiente do frontend." },
      { status: 500 }
    );
  }

  try {
    const targetUrl = getTargetUrl(path, request);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers: copyHeaders(request),
      body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
      redirect: "manual",
      signal: controller.signal
    }).finally(() => clearTimeout(timeout));

    const responseHeaders = new Headers(upstream.headers);
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("transfer-encoding");

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao conectar com a API interna.";
    return Response.json({ error: message }, { status: 502 });
  }
}

export async function GET(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}

export async function POST(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}

export async function PUT(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}

export async function PATCH(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}

export async function DELETE(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}

export async function OPTIONS(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}

export async function HEAD(request: NextRequest, context: { params: { path: string[] } }) {
  return proxy(request, context.params.path);
}
