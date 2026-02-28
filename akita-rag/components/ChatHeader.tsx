import { Badge } from "@/components/ui/badge";

export function ChatHeader({ indexStatus }: { indexStatus: string }) {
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
      <Badge className="border-primary/30 text-primary">{indexStatus}</Badge>
    </header>
  );
}
