import * as React from "react";

export function Slider({ value, min, max, step, onValueChange }: { value: number; min: number; max: number; step: number; onValueChange: (v: number) => void }) {
  return <input type="range" className="w-full accent-primary" value={value} min={min} max={max} step={step} onChange={(e) => onValueChange(Number(e.target.value))} />;
}
