"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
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
  const apiBaseLabel = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Configuracoes locais</h2>
        <Separator />
        <div className="space-y-2">
          <label className="text-sm">Temperature: {settings.temperature.toFixed(1)}</label>
          <Slider value={settings.temperature} min={0} max={1.5} step={0.1} onValueChange={(v) => setSettings({ ...settings, temperature: v })} />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Top-p: {settings.top_p.toFixed(1)}</label>
          <Slider value={settings.top_p} min={0.1} max={1} step={0.1} onValueChange={(v) => setSettings({ ...settings, top_p: v })} />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Model</label>
          <Select
            value={settings.model}
            onValueChange={(v) => setSettings({ ...settings, model: v })}
            options={[
              { label: "gpt-4o-mini", value: "gpt-4o-mini" },
              { label: "gpt-4.1-mini", value: "gpt-4.1-mini" }
            ]}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Max tokens</label>
          <Input type="number" value={settings.max_tokens} onChange={(e) => setSettings({ ...settings, max_tokens: Number(e.target.value) || 800 })} />
        </div>
        <p className="rounded-md border border-border/70 bg-muted/50 p-3 text-xs text-muted-foreground">
          Endpoint atual da API: <span className="font-mono">{apiBaseLabel}</span>.
          <br />
          Chaves de API nunca sao salvas aqui no frontend; configure somente nas variaveis de ambiente do servidor.
          <br />
          Persona do Makita bloqueada no backend para manter posicionamento consistente.
        </p>
        <div className="flex items-center justify-between">
          <span className="text-sm">Mostrar fontes sempre</span>
          <Switch checked={settings.showSourcesAlways} onCheckedChange={(v) => setSettings({ ...settings, showSourcesAlways: v })} />
        </div>
        <div className="flex justify-between">
          <Button variant="outline" onClick={onReset}>Reset padrao</Button>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </div>
      </div>
    </Sheet>
  );
}
