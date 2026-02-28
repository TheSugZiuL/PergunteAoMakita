"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  const [qrOpen, setQrOpen] = React.useState(false);

  return (
    <main className="relative min-h-screen bg-background px-4 py-8">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_15%,rgba(220,38,38,0.08),transparent_34%),radial-gradient(circle_at_80%_100%,rgba(15,23,42,0.08),transparent_34%)]" />

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 text-center">
        <Image
          src="/AkitaT1000.png"
          alt="Makita Oibaf"
          width={180}
          height={180}
          className="h-40 w-40 rounded-2xl border border-border/70 object-cover shadow-soft"
        />

        <Card className="w-full max-w-3xl text-left">
          <CardHeader>
            <CardTitle className="text-center text-xl">Sobre o projeto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p>
              Oi, Eu sou o SugZiuL e este repositório contém uma parte do cerébro de umas das principais lendas da
              programação brasileira{" "}
              <a
                href="https://x.com/AkitaOnRails"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Fábio Akita
              </a>
              . Seja bem-vindo ao <strong>Pergunte ao Makita</strong>.
            </p>

            <p>
              A proposta e simples: pegar o acervo tecnico do AkitaOnRails, indexar com RAG e transformar em um chatbot
              cômico chamado <strong>Makita Oibaf</strong>.
            </p>

            <p>
              Não é projeto oficial do Akita e não tenta imitar a pessoa real (Apesar de se inspirar no conteúdo do
              mesmo). É um experimento de engenharia, contexto e produto.
            </p>

            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-foreground">
              <p className="mb-1 text-sm font-semibold">AVISO</p>
              <p className="text-sm">
                <strong>LLMs ALUCINAM</strong> então POR FAVOR. NÃO ACHE QUE TUDO O QUE ELA DIZER é completamente
                verdadeiro e fidedigno.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle className="text-center text-lg">Apoie o projeto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Ajude o projeto a continuar. O objetivo é evoluir esse experimento para um assistente cada vez mais útil,
              inclusive com foco futuro em pair programming.
            </p>
            <div className="flex flex-col items-center gap-3">
              <Image
                src="/QRCode_Makita.png"
                alt="QR Code Pix para apoio ao projeto"
                width={240}
                height={240}
                className="h-[240px] w-[240px] rounded-xl border border-border bg-white p-1"
              />
              <Button variant="outline" size="sm" onClick={() => setQrOpen(true)}>
                Ampliar QR Code
              </Button>
              <p className="max-w-xl text-center text-xs">
                Se puder contribuir, qualquer valor já ajuda a manter custos de servidor e APIs. Obrigado pelo apoio.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle className="text-center text-lg">Links e privacidade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>
              Repositório oficial:{" "}
              <a
                href="https://github.com/TheSugZiuL/PergunteAoMakita"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                github.com/TheSugZiuL/PergunteAoMakita
              </a>
            </p>
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="mb-2 text-sm font-semibold text-foreground">Micro-política de privacidade</p>
              <ul className="space-y-1 text-xs leading-6">
                <li>Este chat pode armazenar histórico local no navegador para melhorar sua experiência.</li>
                <li>Evite enviar dados sensíveis, pessoais ou confidenciais nas mensagens.</li>
                <li>Contribuições de apoio via Pix são voluntárias e não vinculadas a qualquer serviço pago.</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium transition hover:bg-muted"
        >
          Voltar para o chat
        </Link>
      </div>

      {qrOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Fechar ampliacao do QR Code"
            className="absolute inset-0 bg-black/60"
            onClick={() => setQrOpen(false)}
          />
          <div className="relative rounded-2xl border bg-card p-4 shadow-2xl">
            <Image
              src="/QRCode_Makita.png"
              alt="QR Code Pix ampliado"
              width={460}
              height={460}
              className="h-auto w-[min(88vw,460px)] rounded-xl border border-border bg-white p-2"
            />
            <div className="mt-3 flex justify-end">
              <Button onClick={() => setQrOpen(false)}>Fechar</Button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
