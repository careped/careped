import { Activity } from "lucide-react";
import type { ReactNode } from "react";

/** Moldura das telas de entrar/cadastrar. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_-10%,var(--color-brand-soft),transparent)]" />
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-2xl leading-tight text-primary">CarePed</p>
            <p className="text-xs text-muted-foreground">Coleta de dados de enfermagem</p>
          </div>
        </div>
        <div className="flex justify-center">{children}</div>
      </div>
    </div>
  );
}
