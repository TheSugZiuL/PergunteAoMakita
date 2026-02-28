"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { SendHorizontal, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  isLoading,
  centered = false,
  quoteSeed = ""
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  isLoading: boolean;
  centered?: boolean;
  quoteSeed?: string;
}) {
  const quotes = React.useMemo(
    () => [
      '"O recado é muito simples: não existe bala de prata."',
      '"Uma coisa que você vai ouvir sempre é depende."',
      '"Todo projeto é sempre caso a caso."',
      '"Na dúvida, comece fazendo um protótipo."',
      '"Programar não é só digitar código que nem um idiota."',
      '"Escreva e jogue fora."',
      '"Nem tudo que você faz é especial..."',
      '"Conhecimento tem que ser conquistado."',
      '"Se não está doendo, só quer dizer que você não está tentando com força o suficiente."',
      '"O mundo não foi feito pra ser fácil, tudo tem que ser conquistado."',
      '"Eu sempre abri as pernas pra IA."'
    ],
    []
  );
  const ref = React.useRef<HTMLTextAreaElement | null>(null);
  const quoteIndex = React.useMemo(() => {
    if (!quoteSeed) return 0;
    let hash = 0;
    for (let i = 0; i < quoteSeed.length; i += 1) {
      hash = (hash * 31 + quoteSeed.charCodeAt(i)) >>> 0;
    }
    return hash % quotes.length;
  }, [quoteSeed, quotes.length]);

  React.useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = `${Math.min(ref.current.scrollHeight, 220)}px`;
  }, [value]);

  return (
    <div
      className={
        centered
          ? "relative flex min-h-[62vh] items-center justify-center overflow-hidden px-4 pb-8 pt-16 md:px-8 md:pt-20"
          : "sticky bottom-0 border-t bg-background/92 px-3 py-3 backdrop-blur md:px-6"
      }
    >
      {centered ? (
        <>
          <div className="pointer-events-none absolute left-1/2 top-[-180px] h-[320px] w-[720px] -translate-x-1/2 rounded-full bg-primary/12 blur-3xl" />
          <div className="pointer-events-none absolute bottom-[-200px] left-[20%] h-[360px] w-[700px] rounded-full bg-foreground/6 blur-3xl" />
        </>
      ) : null}
      <div className="mx-auto w-full max-w-3xl">
        {centered ? (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }}>
            <div className="mb-3 flex items-center justify-center gap-4">
              <h2 className="text-center text-[3.1rem] font-semibold leading-none tracking-tight text-foreground md:text-[4.2rem]">Pergunte ao Makita</h2>
              <div className="relative">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={quoteIndex}
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.98 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="absolute -top-[76px] right-0 z-10 w-[280px] rounded-2xl border border-border/80 bg-card/95 px-3 py-2 text-xs leading-5 text-foreground shadow-soft"
                  >
                    {quotes[quoteIndex]}
                    <span className="absolute -bottom-2 right-6 h-4 w-4 rotate-45 border-b border-r border-border/80 bg-card/95" />
                  </motion.div>
                </AnimatePresence>
                <Image src="/AkitaT1000.png" alt="Mascote Makita" width={80} height={80} className="h-[80px] w-[80px] rounded-xl border border-border/70 object-cover shadow-soft" />
              </div>
            </div>
            <p className="mb-7 text-center text-sm text-muted-foreground md:text-base">
              Faca uma pergunta objetiva sobre o acervo para receber respostas com contexto.
            </p>
          </motion.div>
        ) : null}
        <div
          className={
            centered
              ? "rounded-2xl border bg-card/95 p-2 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.5)] backdrop-blur"
              : "rounded-2xl border bg-card p-2 shadow-soft"
          }
        >
          <Textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSubmit();
              }
            }}
            className="max-h-[220px] min-h-[56px] resize-none border-0 bg-transparent p-2 shadow-none focus-visible:ring-0"
            placeholder="Pergunte algo sobre o acervo..."
          />
          <div className="mt-2 flex items-center justify-between px-2 pb-1">
            <span className="text-xs text-muted-foreground">Enter para enviar · Shift+Enter nova linha</span>
            {isLoading ? (
              <Tooltip content="Interromper geração">
                <Button variant="outline" size="sm" onClick={onStop}>
                  <Square className="mr-1 h-4 w-4" /> Stop generating
                </Button>
              </Tooltip>
            ) : (
              <Tooltip content="Enviar mensagem">
                <Button size="sm" onClick={onSubmit} disabled={!value.trim()}>
                  <SendHorizontal className="mr-1 h-4 w-4" /> Enviar
                </Button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
