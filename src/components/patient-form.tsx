import { useMemo } from "react";
import type { FormData, FormField, FormSection, FormValue } from "@/lib/form-schema";
import { FORM_SECTIONS } from "@/lib/form-schema";
import { getScale, type ScaleValue } from "@/lib/scales";
import type { CarePlanSet } from "@/lib/careplan";
import { ScaleField } from "@/components/scale-field";
import { ScalesField } from "@/components/scales-field";
import { CarePlanField } from "@/components/careplan-field";
import { COMPUTED_FIELDS, TRANSFORMS } from "@/lib/form-data";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Props {
  value: FormData;
  onChange: (next: FormData) => void;
  defaults?: FormData;
  showDefaultHints?: boolean;
  sections?: FormSection[];
  variant?: "accordion" | "plain";
}

export const ALL_FORM_SECTIONS = FORM_SECTIONS;

const widthClass: Record<NonNullable<FormField["width"]>, string> = {
  full: "col-span-12",
  half: "col-span-12 sm:col-span-6",
  third: "col-span-12 sm:col-span-6 lg:col-span-4",
};

export function PatientForm({
  value,
  onChange,
  defaults,
  showDefaultHints,
  sections = FORM_SECTIONS,
  variant = "accordion",
}: Props) {
  const allIds = useMemo(() => sections.map((s) => s.id), [sections]);

  const update = (key: string, v: FormValue) => onChange({ ...value, [key]: v });

  const renderField = (f: FormField) => {
    const v = value[f.key];
    const w = widthClass[f.width ?? "full"];
    const simpleType = f.type !== "scale" && f.type !== "scales" && f.type !== "careplan";
    const defaultHint =
      simpleType &&
      showDefaultHints &&
      defaults &&
      defaults[f.key] &&
      (Array.isArray(defaults[f.key])
        ? (defaults[f.key] as string[]).length > 0
        : defaults[f.key] !== "");

    const labelEl = (
      <div className="mb-1.5 flex items-center gap-2">
        <Label htmlFor={f.key} className="text-sm font-medium text-foreground">
          {f.label}
        </Label>
        {defaultHint ? (
          <span className="text-[10px] uppercase tracking-wider text-brand">padrão</span>
        ) : null}
      </div>
    );

    if (f.computed) {
      const calculado = COMPUTED_FIELDS[f.computed](value);
      return (
        <div key={f.key} className={w}>
          {labelEl}
          <Input
            id={f.key}
            value={calculado}
            readOnly
            tabIndex={-1}
            placeholder="Calculado automaticamente"
            className="bg-muted/60 text-muted-foreground"
          />
        </div>
      );
    }

    if (f.type === "text" || f.type === "number" || f.type === "date") {
      return (
        <div key={f.key} className={w}>
          {labelEl}
          <div className="relative">
            <Input
              id={f.key}
              type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
              value={(v as string) ?? ""}
              onChange={(e) => update(f.key, e.target.value)}
              onBlur={
                f.transform
                  ? (e) => {
                      const normalizado = TRANSFORMS[f.transform!](e.target.value);
                      if (normalizado !== e.target.value) update(f.key, normalizado);
                    }
                  : undefined
              }
              placeholder={f.placeholder}
              className={cn(f.suffix && "pr-12")}
              step={f.type === "number" ? "any" : undefined}
            />
            {f.suffix ? (
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {f.suffix}
              </span>
            ) : null}
          </div>
        </div>
      );
    }

    if (f.type === "textarea") {
      return (
        <div key={f.key} className={w}>
          {labelEl}
          <Textarea
            id={f.key}
            value={(v as string) ?? ""}
            onChange={(e) => update(f.key, e.target.value)}
            rows={3}
          />
        </div>
      );
    }

    if (f.type === "radio") {
      return (
        <div key={f.key} className={w}>
          {labelEl}
          <div className="flex flex-wrap gap-2">
            {f.options?.map((opt) => {
              const active = v === opt;
              return (
                <button
                  type="button"
                  key={opt}
                  onClick={() => update(f.key, active ? "" : opt)}
                  className={cn("chip", active && "chip-active")}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (f.type === "chips") {
      const arr = (v as string[]) ?? [];
      return (
        <div key={f.key} className="col-span-12">
          {labelEl}
          <div className="flex flex-wrap gap-2">
            {f.options?.map((opt) => {
              const active = arr.includes(opt);
              return (
                <button
                  type="button"
                  key={opt}
                  onClick={() =>
                    update(f.key, active ? arr.filter((x) => x !== opt) : [...arr, opt])
                  }
                  className={cn("chip", active && "chip-active")}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (f.type === "scale") {
      const scale = f.scaleId ? getScale(f.scaleId) : undefined;
      if (!scale) return null;
      return (
        <div key={f.key} className="col-span-12">
          <ScaleField
            scale={scale}
            value={(v as ScaleValue) ?? {}}
            onChange={(next) => update(f.key, next)}
          />
        </div>
      );
    }

    if (f.type === "scales") {
      return (
        <div key={f.key} className="col-span-12">
          <ScalesField
            value={(v as Record<string, ScaleValue>) ?? {}}
            onChange={(next) => update(f.key, next)}
          />
        </div>
      );
    }

    if (f.type === "careplan") {
      return (
        <div key={f.key} className="col-span-12">
          <CarePlanField
            value={(v as CarePlanSet[]) ?? []}
            onChange={(next) => update(f.key, next)}
          />
        </div>
      );
    }

    return null;
  };

  if (variant === "plain") {
    return (
      <div className="space-y-6">
        {sections.map((s) => (
          <div key={s.id} className="grid grid-cols-12 gap-4">
            {s.fields.map(renderField)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <Accordion type="multiple" defaultValue={allIds} className="space-y-3">
      {sections.map((s) => (
        <AccordionItem
          key={s.id}
          value={s.id}
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          <AccordionTrigger className="px-5 py-4 hover:no-underline">
            <div className="flex flex-col items-start text-left">
              <span className="font-display text-lg text-primary">{s.title}</span>
              {s.subtitle ? (
                <span className="text-xs text-muted-foreground">{s.subtitle}</span>
              ) : null}
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="grid grid-cols-12 gap-4">{s.fields.map(renderField)}</div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
