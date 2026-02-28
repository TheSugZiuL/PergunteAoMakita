"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, RefreshCw } from "lucide-react";
import Image from "next/image";
import { ChatComposer } from "@/components/ChatComposer";
import { ChatHeader } from "@/components/ChatHeader";
import { ChatMessage } from "@/components/ChatMessage";
import { SettingsSheet } from "@/components/SettingsSheet";
import { Sidebar } from "@/components/Sidebar";
import { SupportModal } from "@/components/SupportModal";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { sendChat } from "@/lib/api";
import { DEFAULT_SYSTEM_PROMPT } from "@/lib/prompts";
import { defaultSettings, loadConversations, loadSettings, saveConversations, saveSettings } from "@/lib/storage";
import type { ChatMessage as Message, Conversation } from "@/lib/types";

function makeConversation(): Conversation {
  return {
    id: crypto.randomUUID(),
    title: "Nova conversa",
    createdAt: new Date().toISOString(),
    messages: []
  };
}

export default function ChatPage() {
  const [bootstrapped, setBootstrapped] = React.useState(false);
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [activeId, setActiveId] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [supportModalOpen, setSupportModalOpen] = React.useState(false);
  const [userMessageCount, setUserMessageCount] = React.useState(0);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [settings, setSettings] = React.useState(loadSettings);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    const stored = loadConversations();
    const userMessages = stored.reduce(
      (total, conversation) => total + conversation.messages.filter((message) => message.role === "user").length,
      0
    );
    setUserMessageCount(userMessages);
    if (stored.length) {
      setConversations(stored);
      setActiveId(stored[0].id);
    } else {
      const first = makeConversation();
      setConversations([first]);
      setActiveId(first.id);
    }
    setBootstrapped(true);
  }, []);

  React.useEffect(() => {
    if (!bootstrapped) return;
    saveConversations(conversations);
  }, [bootstrapped, conversations]);

  React.useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (mod && e.key === "/") {
        e.preventDefault();
        setSettingsOpen(true);
      }
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  React.useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [activeId, conversations, loading]);

  const filteredConversations = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      if (c.title.toLowerCase().includes(q)) return true;
      return c.messages.some((m) => m.content.toLowerCase().includes(q));
    });
  }, [conversations, search]);

  const activeConversation = React.useMemo(
    () => conversations.find((c) => c.id === activeId),
    [conversations, activeId]
  );
  React.useEffect(() => {
    if (!bootstrapped) return;
    if (activeConversation) return;
    if (conversations.length) {
      setActiveId(conversations[0].id);
      return;
    }
    const fresh = makeConversation();
    setConversations([fresh]);
    setActiveId(fresh.id);
  }, [bootstrapped, activeConversation, conversations]);
  const isEmptyConversation = Boolean(activeConversation && activeConversation.messages.length === 0 && !loading && !error);

  function updateConversation(id: string, updater: (c: Conversation) => Conversation) {
    setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  }

  function handleNewConversation() {
    const c = makeConversation();
    setConversations((prev) => [c, ...prev]);
    setActiveId(c.id);
  }

  function handleDeleteConversation(id: string) {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (!next.length) {
        const fresh = makeConversation();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
  }

  async function handleSend() {
    if (!draft.trim() || loading) return;
    setError(null);

    const convo = activeConversation;
    if (!convo) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: draft.trim()
    };

    const nextMessages = [...convo.messages, userMsg];
    updateConversation(convo.id, (c) => ({
      ...c,
      title: c.messages.length ? c.title : userMsg.content.slice(0, 42),
      messages: nextMessages
    }));
    const nextUserMessageCount = userMessageCount + 1;
    setUserMessageCount(nextUserMessageCount);
    if (nextUserMessageCount >= 3 && nextUserMessageCount <= 5) {
      setSupportModalOpen(true);
    }

    setDraft("");
    setLoading(true);
    abortRef.current = new AbortController();

    try {
      const response = await sendChat({
        messages: nextMessages,
        settings: {
          ...settings,
          systemPrompt: settings.systemPrompt || DEFAULT_SYSTEM_PROMPT
        },
        signal: abortRef.current.signal
      });

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer,
        sources: response.sources
      };

      updateConversation(convo.id, (c) => ({ ...c, messages: [...c.messages, assistantMsg] }));
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      const message = err instanceof Error ? err.message : "Falha ao gerar resposta";
      setError(message);
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function handleStop() {
    abortRef.current?.abort();
    setLoading(false);
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        conversations={filteredConversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
        onRename={(id, title) => updateConversation(id, (c) => ({ ...c, title }))}
        search={search}
        onSearch={setSearch}
        onOpenSettings={() => setSettingsOpen(true)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        searchRef={searchRef}
      />

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_15%,rgba(220,38,38,0.08),transparent_34%),radial-gradient(circle_at_80%_100%,rgba(15,23,42,0.08),transparent_34%)]" />
        <div className="md:hidden border-b px-3 py-2">
          <Button variant="outline" size="icon" onClick={() => setMobileOpen(true)}>
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        <ChatHeader indexStatus="Index: OK" />

        <ScrollArea ref={listRef} className={isEmptyConversation || !bootstrapped ? "hidden" : "flex-1"}>
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 px-4 py-5">
            {activeConversation?.messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} showSources={settings.showSourcesAlways} />
            ))}

            <AnimatePresence>
              {loading ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mr-auto w-full max-w-3xl rounded-2xl border p-4"
                >
                  <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    <Image src="/AkitaT1000.png" alt="Makita" width={22} height={22} className="h-[22px] w-[22px] rounded border border-border/70 object-cover" />
                    <span>Makita</span>
                  </div>
                  <div className="h-4 w-2/3 rounded bg-gradient-to-r from-muted via-muted/50 to-muted bg-[length:200%_100%] animate-shimmer" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-gradient-to-r from-muted via-muted/50 to-muted bg-[length:200%_100%] animate-shimmer" />
                  <div className="mt-3 flex gap-1">
                    <motion.span
                      className="h-2 w-2 rounded-full bg-muted-foreground/70"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                    />
                    <motion.span
                      className="h-2 w-2 rounded-full bg-muted-foreground/70"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0.15 }}
                    />
                    <motion.span
                      className="h-2 w-2 rounded-full bg-muted-foreground/70"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0.3 }}
                    />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {error ? (
              <div className="mr-auto w-full max-w-3xl rounded-2xl border border-primary/40 bg-primary/5 p-3 text-sm">
                <p className="mb-2">Erro: {error}</p>
                <Button variant="outline" size="sm" onClick={handleSend}>
                  <RefreshCw className="mr-2 h-4 w-4" /> Retry
                </Button>
              </div>
            ) : null}
          </div>
        </ScrollArea>

        {!isEmptyConversation ? <Separator /> : null}

        <ChatComposer
          value={draft}
          onChange={setDraft}
          onSubmit={handleSend}
          onStop={handleStop}
          isLoading={loading}
          centered={!bootstrapped || isEmptyConversation}
          quoteSeed={activeId}
        />
      </main>

      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        setSettings={setSettings}
        onReset={() => setSettings(defaultSettings)}
      />
      <SupportModal open={supportModalOpen} onClose={() => setSupportModalOpen(false)} />
    </div>
  );
}
