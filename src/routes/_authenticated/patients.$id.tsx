import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PatientForm } from "@/components/patient-form";
import { emptyFormData, type FormData } from "@/lib/form-schema";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/patients/$id")({
  component: PatientEditor,
});

function PatientEditor() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<FormData>(emptyFormData());
  const [defaults, setDefaults] = useState<FormData>(emptyFormData());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const initialLoadRef = useRef(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void (async () => {
      const [pRes, dRes] = await Promise.all([
        supabase.from("patients").select("data,name").eq("id", id).maybeSingle(),
        supabase.from("user_defaults").select("data").maybeSingle(),
      ]);
      if (pRes.error) toast.error(pRes.error.message);
      const merged = {
        ...emptyFormData(),
        ...((dRes.data?.data as FormData) ?? {}),
        ...((pRes.data?.data as FormData) ?? {}),
      };
      // Ensure top-level name reflects the patient row
      if (pRes.data?.name && !merged.nome) merged.nome = pRes.data.name;
      setDefaults({ ...emptyFormData(), ...((dRes.data?.data as FormData) ?? {}) });
      setData(merged);
      setLoading(false);
    })();
  }, [id]);

  // Auto-save debounced
  useEffect(() => {
    if (loading) return;
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaving("saving");
    saveTimer.current = setTimeout(async () => {
      const { error } = await supabase
        .from("patients")
        .update({
          data: data as never,
          name: (data.nome as string) || "Sem nome",
          bed: (data.leito as string) || null,
          medical_record_no: (data.prontuario as string) || null,
          birth_date: (data.data_nasc as string) || null,
          sex: (data.sexo as string) || null,
        })
        .eq("id", id);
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
  }, [data, id, loading]);

  const applyDefaults = () => {
    const next = { ...data };
    let count = 0;
    for (const [k, v] of Object.entries(defaults)) {
      const isEmpty = Array.isArray(next[k]) ? (next[k] as string[]).length === 0 : !next[k];
      const hasDefault = Array.isArray(v) ? v.length > 0 : !!v;
      if (isEmpty && hasDefault) {
        next[k] = v;
        count++;
      }
    }
    setData(next);
    toast.success(count > 0 ? `${count} campos preenchidos` : "Nada a preencher");
  };

  const patientLabel = useMemo(
    () => (data.nome as string) || "Novo paciente",
    [data.nome],
  );

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          to="/patients"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Pacientes
        </Link>
        <SaveBadge state={saving} />
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Ficha de enfermagem</p>
          <h1 className="font-display text-3xl text-primary">{patientLabel}</h1>
        </div>
        <Button variant="outline" onClick={applyDefaults} className="rounded-full">
          <Sparkles className="h-4 w-4" />
          Aplicar padrões
        </Button>
      </div>

      <PatientForm
        value={data}
        onChange={setData}
        defaults={defaults}
        showDefaultHints
      />

      <div className="mt-8 flex justify-end">
        <Button onClick={() => navigate({ to: "/patients" })} className="rounded-full">
          <Check className="h-4 w-4" /> Concluir
        </Button>
      </div>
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
  return <span className="text-xs text-muted-foreground">Salvamento automático</span>;
}
