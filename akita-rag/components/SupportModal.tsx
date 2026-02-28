"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";

type SupportModalProps = {
  open: boolean;
  onClose: () => void;
};

export function SupportModal({ open, onClose }: SupportModalProps) {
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label="Apoie o projeto"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="w-full max-w-xl rounded-2xl border bg-card p-5 shadow-2xl"
            >
              <p className="mb-2 text-xs uppercase tracking-wide text-primary">Ajude o projeto a continuar</p>
              <h2 className="mb-3 text-lg font-semibold">Makita Oibaf é uma brincadeira técnica com RAG.</h2>
              <div className="space-y-3 text-sm leading-6 text-muted-foreground">
                <p>
                  A proposta é criar um chatbot cômico e fiel ao estilo editorial do Fábio Akita, usando como base os
                  textos do AkitaOnRails extraídos para indexação.
                </p>
                <p>
                  No futuro, a ideia é evoluir para um assistente de pair programming inspirado nesse material. Se
                  curtir a proposta, considere apoiar para ajudar nos custos de servidor e APIs.
                </p>
              </div>
              <div className="mt-4 rounded-xl border border-border/70 bg-muted/40 p-3">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-foreground">Apoie via Pix</p>
                <div className="flex items-center gap-3">
                  <Image
                    src="/QRCode_Makita.png"
                    alt="QR Code Pix para apoiar o projeto"
                    width={96}
                    height={96}
                    className="h-24 w-24 rounded-md border border-border bg-white object-contain p-1"
                  />
                  <p className="text-xs leading-5 text-muted-foreground">
                    Se puder contribuir, qualquer valor já ajuda bastante a manter o projeto no ar.
                    <br />
                    Agradeço de coração o apoio.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={onClose}>Entendi</Button>
              </div>
            </motion.section>
          </div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
