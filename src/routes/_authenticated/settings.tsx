import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PatientForm } from "@/components/patient-form";
import { emptyFormData, FORM_SECTIONS, type FormData } from "@/lib/form-schema";
import { Button } from "@/components/ui/button";

// Scales and the care plan are per-patient assessments, not defaults.
const DEFAULTABLE_SECTIONS = FORM_SECTIONS.filter((s) =>
  s.fields.every(
    (f) => f.type !== "scale" && f.type !== "scales" && f.type !== "careplan",
  ),
);

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [
    { title: "Respostas padrão — CarePed" },
    { name: "description", content: "Configure suas respostas padrão para agilizar avaliações de enfermagem." },
    { property: "og:title", content: "Respostas padrão — CarePed" },
    { property: "og:description", content: "Configure suas respostas padrão para agilizar avaliações de enfermagem." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [data, setData] = useState<FormData>(emptyFormData());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const initialLoadRef = useRef(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void (async () => {
      const { data: row } = await supabase
        .from("user_defaults")
        .select("data")
        .maybeSingle();
      setData({ ...emptyFormData(), ...((row?.data as FormData) ?? {}) });
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (loading) return;
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaving("saving");
    saveTimer.current = setTimeout(async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { error } = await supabase
        .from("user_defaults")
        .upsert({ user_id: u.user.id, data: data as never });
      if (error) {
        toast.error(error.message);
        setSaving("idle");
      } else {
        setSaving("saved");
        setTimeout(() => setSaving("idle"), 1500);
      }
    }, 700);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [data, loading]);

  const reset = () => {
    setData(emptyFormData());
    toast.success("Padrões limpos");
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3 w-3" /> Respostas padrão
          </div>
          <h1 className="font-display text-4xl text-primary">Configurações</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Defina respostas que você usa com frequência. Em cada novo paciente,
            toque em <strong>Aplicar padrões</strong> para preencher tudo de uma vez —
            só os campos vazios são afetados.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SaveBadge state={saving} />
          <Button variant="outline" onClick={reset} className="rounded-full">
            <RotateCcw className="h-4 w-4" /> Limpar
          </Button>
        </div>
      </div>

      <PatientForm value={data} onChange={setData} sections={DEFAULTABLE_SECTIONS} />
    </main>
  );
}

function SaveBadge({ state }: { state: "idle" | "saving" | "saved" }) {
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
  return null;
}
