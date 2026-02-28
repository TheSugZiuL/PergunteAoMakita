"use client";

import * as React from "react";
import { getStatus, runIngest, runReindex } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AdminStatus } from "@/lib/types";

export default function AdminPage() {
  const [tab, setTab] = React.useState("status");
  const [status, setStatus] = React.useState<AdminStatus | null>(null);
  const [logs, setLogs] = React.useState<string[]>([]);

  async function refresh() {
    try {
      const data = await getStatus();
      setStatus(data);
      setLogs((prev) => [`${new Date().toLocaleTimeString()} status atualizado`, ...prev].slice(0, 20));
    } catch (err) {
      setLogs((prev) => [`${new Date().toLocaleTimeString()} erro: ${(err as Error).message}`, ...prev].slice(0, 20));
    }
  }

  React.useEffect(() => {
    refresh();
  }, []);

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="status">Status</TabsTrigger>
          <TabsTrigger value="actions">Ações</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="status" className="pt-3">
          <Card>
            <CardHeader>
              <CardTitle>Status da indexação</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="overflow-auto rounded-xl bg-muted p-3 text-xs">{JSON.stringify(status, null, 2)}</pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions" className="pt-3">
          <Card>
            <CardHeader>
              <CardTitle>Ações</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button onClick={async () => {
                await runIngest();
                await refresh();
              }}>Rodar ingest</Button>
              <Button variant="outline" onClick={async () => {
                await runReindex();
                await refresh();
              }}>Reindex</Button>
              <Button variant="secondary" onClick={refresh}>Atualizar</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="pt-3">
          <Card>
            <CardHeader>
              <CardTitle>Logs simples</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm">
                {logs.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
