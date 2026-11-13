import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export type SaveState = "idle" | "saving" | "saved";

/**
 * Salva `value` 700ms depois da última alteração. Ignora a primeira renderização
 * (o valor recém-carregado do servidor) para não gravar de volta o que acabou de chegar.
 */
export function useAutosave<T>(value: T, save: (value: T) => Promise<unknown>, enabled = true) {
  const [state, setState] = useState<SaveState>("idle");
  const saveRef = useRef(save);
  const isFirstRun = useRef(true);

  saveRef.current = save;

  useEffect(() => {
    if (!enabled) {
      // Recarregou (outro paciente, ou erro): o próximo valor é do servidor, não do usuário.
      isFirstRun.current = true;
      return;
    }
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    setState("saving");
    const timer = setTimeout(async () => {
      try {
        await saveRef.current(value);
        setState("saved");
        setTimeout(() => setState("idle"), 1500);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
        setState("idle");
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [value, enabled]);

  return state;
}
