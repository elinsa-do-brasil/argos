import type { Metadata } from "next";
import { DashboardLimpeza } from "@/components/dashboard-limpeza";
import { MenuUsuario } from "@/components/menu-usuario";
import {
  carregarDashboardLimpeza,
  dashboardLimpezaFiltrosSchema,
} from "@/lib/dashboard-limpeza";
import { getDashboardUser } from "@/lib/sextans/dashboard-session";

export const metadata: Metadata = {
  title: "Dashboard de limpeza | Argos",
  description: "Acompanhe os registros, ambientes e ocorrências de limpeza.",
};

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function DashboardLimpezaPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await getDashboardUser("/dashboard/limpeza");
  const parametros = await searchParams;
  const resultadoFiltros = dashboardLimpezaFiltrosSchema.safeParse({
    base: parametros.base,
    de: parametros.de,
    ate: parametros.ate,
    turno: parametros.turno,
  });
  const filtros = resultadoFiltros.success
    ? resultadoFiltros.data
    : dashboardLimpezaFiltrosSchema.parse({});
  const dados = await carregarDashboardLimpeza(filtros);

  return (
    <DashboardLimpeza
      dados={dados}
      filtros={filtros}
      erroFiltro={
        resultadoFiltros.success
          ? null
          : (resultadoFiltros.error.issues[0]?.message ??
            "Os filtros informados são inválidos.")
      }
      userMenu={user ? <MenuUsuario user={user} /> : null}
    />
  );
}
