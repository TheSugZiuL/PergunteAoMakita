import Link from "next/link";

export function ChatHeader() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/78 px-4 py-3 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.6)] backdrop-blur">
      <div>
        <h1 className="editorial text-lg font-semibold">Makita Oibaf</h1>
        <p className="text-xs text-muted-foreground">
          Feito por{" "}
          <a
            href="https://x.com/Sugziul"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-primary transition-colors hover:text-red-600"
          >
            SugZiuL
          </a>
          .
        </p>
      </div>
      <Link
        href="/about"
        className="inline-flex h-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/5 px-3 text-sm font-medium text-primary transition hover:bg-primary/10"
      >
        Sobre o projeto
      </Link>
    </header>
  );
}
