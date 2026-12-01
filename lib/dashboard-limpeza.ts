import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dashboardLimpezaFiltrosSchema = z
  .object({
    base: z.string().trim().max(120).optional().default(""),
    de: z
      .union([z.literal(""), z.iso.date()])
      .optional()
      .default(""),
    ate: z
      .union([z.literal(""), z.iso.date()])
      .optional()
      .default(""),
    turno: z
      .union([z.literal(""), z.enum(["Manhã", "Tarde"])])
      .optional()
      .default(""),
  })
  .refine(({ de, ate }) => !de || !ate || de <= ate, {
    path: ["ate"],
    message: "A data inicial deve ser anterior ou igual à data final.",
  });

export type DashboardLimpezaFiltros = z.infer<
  typeof dashboardLimpezaFiltrosSchema
>;

export async function carregarDashboardLimpeza(
  filtros: DashboardLimpezaFiltros,
) {
  const where = {
    ...(filtros.base ? { base: filtros.base } : {}),
    ...(filtros.turno ? { turno: filtros.turno } : {}),
    ...(filtros.de || filtros.ate
      ? {
          data: {
            ...(filtros.de ? { gte: filtros.de } : {}),
            ...(filtros.ate ? { lte: filtros.ate } : {}),
          },
        }
      : {}),
  };

  const [
    total,
    ocorrencias,
    ambientes,
    funcionarias,
    atividadePorDia,
    registros,
  ] = await Promise.all([
    prisma.limpeza.count({ where }),
    prisma.limpeza.count({ where: { ...where, observacao: { not: "" } } }),
    prisma.limpeza.groupBy({
      by: ["ambiente"],
      where,
      _count: { _all: true },
    }),
    prisma.limpeza.groupBy({
      by: ["funcionaria"],
      where,
      _count: { _all: true },
    }),
    prisma.limpeza.groupBy({
      by: ["data"],
      where,
      _count: { _all: true },
    }),
    prisma.limpeza.findMany({
      where,
      select: {
        id: true,
        base: true,
        data: true,
        turno: true,
        ambiente: true,
        funcionaria: true,
        observacao: true,
        registradoEm: true,
      },
      orderBy: [{ data: "desc" }, { registradoEm: "desc" }],
      take: 100,
    }),
  ]);

  return {
    total,
    ocorrencias,
    ambientes: ambientes
      .map(({ ambiente, _count }) => ({
        rotulo: ambiente,
        quantidade: _count._all,
      }))
      .sort((a, b) => b.quantidade - a.quantidade),
    funcionarias: funcionarias
      .map(({ funcionaria, _count }) => ({
        rotulo: funcionaria,
        quantidade: _count._all,
      }))
      .sort((a, b) => b.quantidade - a.quantidade),
    atividadePorDia: atividadePorDia
      .map(({ data, _count }) => ({
        rotulo: data,
        quantidade: _count._all,
      }))
      .sort((a, b) => a.rotulo.localeCompare(b.rotulo))
      .slice(-7),
    registros: registros.map((registro) => ({
      ...registro,
      registradoEm: registro.registradoEm.toISOString(),
    })),
  };
}
