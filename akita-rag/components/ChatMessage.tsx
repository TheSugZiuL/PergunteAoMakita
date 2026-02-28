"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { ChatMessage as Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SourcesPanel } from "@/components/SourcesPanel";
import { MarkdownMessage } from "@/components/MarkdownMessage";

export function ChatMessage({ message, showSources }: { message: Message; showSources: boolean }) {
  const isUser = message.role === "user";

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "w-full max-w-3xl rounded-2xl border px-4 py-3 shadow-soft",
        isUser ? "ml-auto bg-primary/5" : "mr-auto bg-card"
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        {isUser ? null : (
          <Image src="/AkitaT1000.png" alt="Makita" width={24} height={24} className="h-6 w-6 rounded-md border border-border/70 object-cover" />
        )}
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{isUser ? "Voce" : "Makita"}</p>
      </div>
      {isUser ? (
        <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
      ) : (
        <MarkdownMessage content={message.content} />
      )}
      {showSources && message.role === "assistant" ? <SourcesPanel sources={message.sources ?? []} /> : null}
    </motion.article>
  );
}
