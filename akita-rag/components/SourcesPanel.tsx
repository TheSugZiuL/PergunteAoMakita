import type { Source } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

export function SourcesPanel({ sources }: { sources: Source[] }) {
  if (!sources.length) return null;

  return (
    <div className="mt-3 grid gap-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fontes</p>
      {sources.map((source) => (
        <motion.div key={`${source.url}-${source.title}`} whileHover={{ scale: 1.01 }}>
          <Card className="rounded-2xl border">
            <CardContent className="space-y-1 p-3">
              <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                {source.title} <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {source.snippet ? <p className="text-xs text-muted-foreground">{source.snippet}</p> : null}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
