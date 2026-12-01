import type { Metadata } from "next";
import { RondaForm } from "@/components/ronda-form";

export const metadata: Metadata = {
  title: "Registro de limpeza | Argos",
  description: "Registre a limpeza dos ambientes da unidade.",
};

export default function LimpezaPage() {
  return <RondaForm modoInicial="limpeza" />;
}
