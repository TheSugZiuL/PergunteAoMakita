import * as React from "react";
import { cn } from "@/lib/utils";

export function Select({ value, onValueChange, options, className }: { value: string; onValueChange: (v: string) => void; options: Array<{ label: string; value: string }>; className?: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      className={cn("h-10 w-full rounded-2xl border border-input bg-background px-3 text-sm", className)}
    >
      {options.map((opt) => (
        <option value={opt.value} key={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
