import { cn } from "@/lib/utils";
import {
  scaleBand,
  scaleTotal,
  type ScaleDef,
  type ScaleValue,
} from "@/lib/scales";

interface Props {
  scale: ScaleDef;
  value: ScaleValue;
  onChange: (next: ScaleValue) => void;
}

const toneClasses: Record<string, string> = {
  ok: "bg-brand-soft text-primary",
  warn: "bg-accent text-accent-foreground",
  danger: "bg-destructive text-destructive-foreground",
};

export function ScaleField({ scale, value, onChange }: Props) {
  const total = scaleTotal(scale, value);
  const band = total !== null ? scaleBand(scale, total) : null;

  const pick = (itemKey: string, optIdx: number) => {
    const next = { ...value };
    if (next[itemKey] === optIdx) {
      delete next[itemKey];
    } else {
      next[itemKey] = optIdx;
    }
    onChange(next);
  };

  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{scale.title}</p>
          {scale.description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {scale.description}
            </p>
          ) : null}
        </div>
        {total !== null ? (
          <div className="shrink-0 text-right">
            <span className="font-display text-2xl text-primary">{total}</span>
            <span className="ml-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              pts
            </span>
          </div>
        ) : null}
      </div>

      <div className="mt-3 space-y-4">
        {scale.items.map((item) => (
          <div key={item.key}>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {item.label}
            </p>
            <div className="flex flex-col gap-1.5">
              {item.options.map((opt, i) => {
                const active = value[item.key] === i;
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => pick(item.key, i)}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition",
                      active
                        ? "border-brand bg-brand-soft text-primary"
                        : "border-border bg-card text-foreground hover:border-brand/50",
                    )}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
                        active
                          ? "bg-brand text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {opt.points > 0 ? `+${opt.points}` : opt.points}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {band ? (
        <div
          className={cn(
            "mt-4 rounded-lg px-3 py-2.5 text-sm font-medium",
            toneClasses[band.tone],
          )}
        >
          {band.label}
          {band.detail ? (
            <span className="mt-0.5 block text-xs font-normal opacity-90">
              {band.detail}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
