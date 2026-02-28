import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Card>
        <CardHeader>
          <CardTitle>Sobre o projeto</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
          <p>
            O Makita Oibaf e um alter ego comico para um experimento de RAG sobre os conteudos do blog AkitaOnRails.
            O objetivo e estudar busca semantica, citacao de fontes e UX de chat, nao representar o autor real.
          </p>
          <p>
            Todas as respostas devem ser tratadas como apoio tecnico. Sempre valide contexto, fontes e datas antes de
            tomar decisoes em ambiente de producao.
          </p>
          <p>
            Este app e open-source e a proposta futura inclui um assistente de pair programming inspirado no mesmo
            acervo tecnico.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
