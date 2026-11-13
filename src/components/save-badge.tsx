import { Check, Loader2 } from "lucide-react";

import type { SaveState } from "@/hooks/use-autosave";

export function SaveBadge({ state, idleLabel }: { state: SaveState; idleLabel?: string }) {
  if (state === "saving")
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" /> Salvando…
      </span>
    );
  if (state === "saved")
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-brand">
        <Check className="h-3 w-3" /> Salvo
      </span>
    );
  return idleLabel ? <span className="text-xs text-muted-foreground">{idleLabel}</span> : null;
}
