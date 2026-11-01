import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Calculator, RotateCcw, Ruler } from "lucide-react";
import { SCALES, type ScaleValue } from "@/lib/scales";
import { ScaleField } from "@/components/scale-field";
import { BsaCalculator } from "@/components/bsa-calculator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/tools")({
  component: ToolsPage,
  head: () => ({
    meta: [
      { title: "Calculadoras — CarePed" },
      { property: "og:title", content: "Calculadoras — CarePed" },
      {
        property: "og:description",
        content:
          "Calcule escalas clínicas pediátricas e superfície corporal no CarePed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "Calculadoras do CarePed: PEWS, Glasgow, RASS, Humpty Dumpty, Morse, Braden, Fugulin, EVA e superfície corporal a partir de peso e altura.",
      },
    ],
  }),
});

function ToolsPage() {
  const [values, setValues] = useState<Record<string, ScaleValue>>({});

  const setScale = (id: string, v: ScaleValue) =>
    setValues((prev) => ({ ...prev, [id]: v }));

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-8">
      <header className="mb-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-primary">
          <Calculator className="h-3.5 w-3.5" />
          Ferramentas
        </div>
        <h1 className="font-display text-3xl text-primary">Calculadoras</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Ferramentas rápidas de apoio — nada aqui é salvo na ficha do paciente.
          Use só o que o seu serviço adota.
        </p>
      </header>

      <Tabs defaultValue="escalas">
        <TabsList className="h-auto w-full flex-wrap gap-1 rounded-full bg-brand-soft p-1">
          <TabsTrigger
            value="escalas"
            className="rounded-full px-4 py-1.5 text-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
          >
            Escalas
          </TabsTrigger>
          <TabsTrigger
            value="superficie"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
          >
            <Ruler className="h-3.5 w-3.5" />
            Superfície corporal
          </TabsTrigger>
        </TabsList>

        <TabsContent value="escalas" className="mt-6">
          <p className="mb-4 text-sm text-muted-foreground">
            A escala que se aplica varia conforme a idade e o perfil do paciente —
            as pontuações são calculadas na hora.
          </p>
          <Accordion type="multiple" className="space-y-3">
            {SCALES.map((scale) => {
              const value = values[scale.id] ?? {};
              const hasValue = Object.keys(value).length > 0;
              return (
                <AccordionItem
                  key={scale.id}
                  value={scale.id}
                  className="rounded-2xl border border-border bg-card px-5 shadow-sm"
                >
                  <AccordionTrigger className="py-4 hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      <span className="font-display text-lg text-primary">
                        {scale.title}
                      </span>
                      {hasValue ? (
                        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-primary">
                          preenchida
                        </span>
                      ) : null}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-5">
                    <ScaleField
                      scale={scale}
                      value={value}
                      onChange={(v) => setScale(scale.id, v)}
                    />
                    {hasValue ? (
                      <div className="mt-3 flex justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-full text-muted-foreground"
                          onClick={() => setScale(scale.id, {})}
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Limpar
                        </Button>
                      </div>
                    ) : null}
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </TabsContent>

        <TabsContent value="superficie" className="mt-6">
          <BsaCalculator />
        </TabsContent>
      </Tabs>
    </main>
  );
}
