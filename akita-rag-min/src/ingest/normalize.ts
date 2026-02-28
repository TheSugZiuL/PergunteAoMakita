export function normalizePostUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    url.hash = "";
    url.search = "";
    if (url.hostname === "www.akitaonrails.com") {
      url.hostname = "akitaonrails.com";
    }
    url.pathname = url.pathname.replace(/\/+$/, "/");
    return url.toString();
  } catch {
    return rawUrl.trim();
  }
}

