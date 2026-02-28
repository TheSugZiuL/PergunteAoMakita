import * as React from "react";

export function Tooltip({ children, content }: { children: React.ReactNode; content: string }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 rounded-lg border bg-card px-2 py-1 text-xs text-muted-foreground shadow-soft group-hover:block">
        {content}
      </span>
    </span>
  );
}
