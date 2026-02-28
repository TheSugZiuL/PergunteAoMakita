"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { Conversation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Pencil, Plus, Search, Settings, Trash2 } from "lucide-react";
import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";

type SidebarProps = {
  conversations: Conversation[];
  activeId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  search: string;
  onSearch: (v: string) => void;
  onOpenSettings: () => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  searchRef: React.RefObject<HTMLInputElement>;
};

export function Sidebar(props: SidebarProps) {
  return (
    <>
      <aside className="hidden w-[300px] border-r bg-background p-3 md:block">
        <SidebarInner {...props} closeMobile={() => props.setMobileOpen(false)} />
      </aside>

      <AnimatePresence>
        {props.mobileOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/30 md:hidden"
              onClick={() => props.setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.2 }}
              className="fixed inset-y-0 left-0 z-40 w-[86vw] max-w-[320px] border-r bg-background p-3 md:hidden"
            >
              <SidebarInner {...props} closeMobile={() => props.setMobileOpen(false)} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function SidebarInner({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onRename,
  search,
  onSearch,
  onOpenSettings,
  closeMobile,
  searchRef
}: SidebarProps & { closeMobile: () => void }) {
  return (
    <>
      <div className="space-y-3">
        <Button className="w-full justify-start" onClick={onNew}>
          <Plus className="mr-2 h-4 w-4" /> Nova conversa
        </Button>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input ref={searchRef} value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Buscar" className="pl-9" />
        </div>
      </div>

      <Separator className="my-3" />

      <ScrollArea className="h-[calc(100vh-220px)] pr-1">
        <ConversationGroups
          conversations={conversations}
          activeId={activeId}
          onSelect={(id) => {
            onSelect(id);
            closeMobile();
          }}
          onDelete={onDelete}
          onRename={onRename}
        />
      </ScrollArea>

      <div className="mt-3 flex items-center justify-between gap-2">
        <Button variant="outline" className="flex-1 justify-start" onClick={onOpenSettings}>
          <Settings className="mr-2 h-4 w-4" /> Configurações
        </Button>
        <ThemeToggle />
      </div>
    </>
  );
}

function ConversationGroups({
  conversations,
  activeId,
  onSelect,
  onDelete,
  onRename
}: {
  conversations: Conversation[];
  activeId: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}) {
  const groups = groupByDate(conversations);
  const order: Array<keyof typeof groups> = ["Hoje", "Ontem", "Esta semana", "Mais antigas"];

  return (
    <div className="space-y-3">
      {order.map((label) =>
        groups[label].length ? (
          <div key={label} className="space-y-1">
            <p className="px-2 text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
            {groups[label].map((c) => (
              <ConversationItem
                key={c.id}
                active={c.id === activeId}
                title={c.title}
                onSelect={() => onSelect(c.id)}
                onDelete={() => onDelete(c.id)}
                onRename={(title) => onRename(c.id, title)}
              />
            ))}
          </div>
        ) : null
      )}
    </div>
  );
}

function groupByDate(conversations: Conversation[]) {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const yesterday = startOfToday - 24 * 60 * 60 * 1000;
  const week = startOfToday - 7 * 24 * 60 * 60 * 1000;

  const out = {
    Hoje: [] as Conversation[],
    Ontem: [] as Conversation[],
    "Esta semana": [] as Conversation[],
    "Mais antigas": [] as Conversation[]
  };

  for (const c of conversations) {
    const t = new Date(c.createdAt).getTime();
    if (t >= startOfToday) out.Hoje.push(c);
    else if (t >= yesterday) out.Ontem.push(c);
    else if (t >= week) out["Esta semana"].push(c);
    else out["Mais antigas"].push(c);
  }

  return out;
}

function ConversationItem({
  title,
  active,
  onSelect,
  onDelete,
  onRename
}: {
  title: string;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: (title: string) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(title);

  React.useEffect(() => setValue(title), [title]);

  return (
    <div className={cn("group rounded-xl border px-2 py-2", active ? "border-primary/40 bg-primary/5" : "border-transparent hover:border-border hover:bg-muted/40")}>
      {editing ? (
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => {
            onRename(value.trim() || "Nova conversa");
            setEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onRename(value.trim() || "Nova conversa");
              setEditing(false);
            }
          }}
          autoFocus
          className="h-8"
        />
      ) : (
        <button className="w-full text-left text-sm" onClick={onSelect}>
          {title}
        </button>
      )}

      <div className="mt-1 flex items-center justify-end gap-1 opacity-0 transition group-hover:opacity-100">
        <Button variant="ghost" size="icon" onClick={() => setEditing(true)}>
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onDelete}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
