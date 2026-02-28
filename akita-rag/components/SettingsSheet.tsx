"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { ChatSettings } from "@/lib/types";

export function SettingsSheet({
  open,
  onOpenChange,
  settings,
  setSettings,
  onReset
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  settings: ChatSettings;
  setSettings: (next: ChatSettings) => void;
  onReset: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Preferencias do chat</h2>
        <Separator />
        <div className="space-y-2">
          <label className="text-sm">Temperature: {settings.temperature.toFixed(1)}</label>
          <Slider value={settings.temperature} min={0} max={1.5} step={0.1} onValueChange={(v) => setSettings({ ...settings, temperature: v })} />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Top-p: {settings.top_p.toFixed(1)}</label>
          <Slider value={settings.top_p} min={0.1} max={1} step={0.1} onValueChange={(v) => setSettings({ ...settings, top_p: v })} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Mostrar fontes sempre</span>
          <Switch checked={settings.showSourcesAlways} onCheckedChange={(v) => setSettings({ ...settings, showSourcesAlways: v })} />
        </div>
        <div className="space-y-2 rounded-md border border-border/70 bg-muted/50 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Como usar melhor</p>
          <p>Use perguntas especificas para respostas mais objetivas e com fontes mais relevantes.</p>
          <p>Atalhos: `Ctrl/Cmd + K` para buscar conversa e `Ctrl/Cmd + /` para abrir este painel.</p>
          <p>Seu historico e preferencias ficam salvos localmente no navegador.</p>
        </div>
        <div className="flex justify-between">
          <Button variant="outline" onClick={onReset}>Reset padrao</Button>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </div>
      </div>
    </Sheet>
  );
}
