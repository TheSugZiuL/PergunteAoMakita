"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";

type SupportModalProps = {
  open: boolean;
  onClose: () => void;
  shownCount: number;
};

export function SupportModal({ open, onClose, shownCount }: SupportModalProps) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40"
            onClick={onClose}
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Apoie o projeto"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto w-full max-w-xl -translate-y-1/2 rounded-2xl border bg-card p-5 shadow-2xl"
          >
            <p className="mb-2 text-xs uppercase tracking-wide text-primary">Ajude o projeto a continuar</p>
            <h2 className="mb-3 text-lg font-semibold">Makita Oibaf e uma brincadeira tecnica com RAG</h2>
            <div className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>
                A proposta e criar um chatbot comico e fiel ao estilo editorial do Fabio Akita, usando como base os
                textos do AkitaOnRails extraidos para indexacao.
              </p>
              <p>
                No futuro, a ideia e evoluir para um assistente de pair programming inspirado nesse material. Se curtir
                a proposta, considere apoiar para ajudar nos custos de servidor e APIs.
              </p>
              <p className="text-xs">Exibicao de apoio: {shownCount}/5 mensagens iniciais.</p>
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={onClose}>Entendi</Button>
            </div>
          </motion.section>
        </>
      ) : null}
    </AnimatePresence>
  );
}
