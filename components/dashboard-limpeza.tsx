import {
  AlertTriangle,
  ArrowLeft,
  BrushCleaning,
  ClipboardCheck,
  Filter,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DashboardLimpezaFiltros } from "@/lib/dashboard-limpeza";
import { BASES } from "@/lib/ronda";
import { cn } from "@/lib/utils";

type DadosLimpeza = Awaited<
  ReturnType<typeof import("@/lib/dashboard-limpeza").carregarDashboardLimpeza>
>;

function dataBR(data: string) {
  const partes = data.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : data;
}

function horaBR(data: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(data));
}

function Barras({
  valores,
  formatarRotulo = (valor) => valor,
}: {
  valores: Array<{ rotulo: string; quantidade: number }>;
  formatarRotulo?: (valor: string) => string;
}) {
  const maiores = valores.slice(0, 7);
  const maximo = Math.max(1, ...maiores.map(({ quantidade }) => quantidade));

  if (!maiores.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Ainda não há dados para este filtro.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {maiores.map(({ rotulo, quantidade }) => (
        <li
          key={rotulo}
          className="grid grid-cols-[minmax(6rem,1fr)_minmax(5rem,2fr)_2rem] items-center gap-3 text-sm"
        >
          <span className="truncate" title={formatarRotulo(rotulo)}>
            {formatarRotulo(rotulo)}
          </span>
          <span
            role="progressbar"
            aria-label={`${formatarRotulo(rotulo)}: ${quantidade}`}
            aria-valuemin={0}
            aria-valuemax={maximo}
            aria-valuenow={quantidade}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <span
              className="block h-full rounded-full bg-primary"
              style={{ width: `${(quantidade / maximo) * 100}%` }}
            />
          </span>
          <strong className="text-right tabular-nums">{quantidade}</strong>
        </li>
      ))}
    </ul>
  );
}

export function DashboardLimpeza({
  dados,
  filtros,
  erroFiltro,
  userMenu,
}: {
  dados: DadosLimpeza;
  filtros: DashboardLimpezaFiltros;
  erroFiltro: string | null;
  userMenu: ReactNode;
}) {
  const opcoesBase = [...new Set([...BASES, filtros.base].filter(Boolean))];
  const indicadores = [
    {
      titulo: "Registros de limpeza",
      valor: dados.total,
      detalhe: "Salas registradas no período",
      Icone: ClipboardCheck,
    },
    {
      titulo: "Ambientes atendidos",
      valor: dados.ambientes.length,
      detalhe: "Ambientes diferentes",
      Icone: BrushCleaning,
    },
    {
      titulo: "Ocorrências anotadas",
      valor: dados.ocorrencias,
      detalhe: "Registros com observação",
      Icone: AlertTriangle,
    },
    {
      titulo: "Profissionais atuantes",
      valor: dados.funcionarias.length,
      detalhe: "Pessoas com registro",
      Icone: UsersRound,
    },
  ];

  return (
    <main className="argos-theme--corp argos-theme--ops dashboard-print mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
            Elinsa do Brasil · Facilities · Limpeza
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Dashboard de limpeza
          </h1>
          <p className="mt-2 text-muted-foreground">
            Acompanhe ambientes atendidos, registros e ocorrências.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Link
            href="/limpeza"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            <BrushCleaning data-icon="inline-start" /> Registrar limpeza
          </Link>
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <ArrowLeft data-icon="inline-start" /> Dashboard de Facilities
          </Link>
          <ModeToggle />
          {userMenu}
        </div>
      </header>

      {erroFiltro && (
        <Alert variant="destructive">
          <AlertDescription>
            {erroFiltro} Os filtros foram limpos; os indicadores mostram todo o
            histórico.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Refine os dados por unidade, período e turno.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action="/dashboard/limpeza"
            method="get"
            className="flex flex-col gap-4"
          >
            <FieldGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field>
                <FieldLabel htmlFor="filtro-base">Unidade / base</FieldLabel>
                <NativeSelect
                  id="filtro-base"
                  name="base"
                  defaultValue={filtros.base}
                  className="w-full"
                >
                  <NativeSelectOption value="">
                    Todas as unidades
                  </NativeSelectOption>
                  {opcoesBase.map((base) => (
                    <NativeSelectOption key={base} value={base}>
                      {base}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
              <Field>
                <FieldLabel htmlFor="filtro-de">Data inicial</FieldLabel>
                <Input
                  id="filtro-de"
                  name="de"
                  type="date"
                  defaultValue={filtros.de}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="filtro-ate">Data final</FieldLabel>
                <Input
                  id="filtro-ate"
                  name="ate"
                  type="date"
                  defaultValue={filtros.ate}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="filtro-turno">Turno</FieldLabel>
                <NativeSelect
                  id="filtro-turno"
                  name="turno"
                  defaultValue={filtros.turno}
                  className="w-full"
                >
                  <NativeSelectOption value="">
                    Todos os turnos
                  </NativeSelectOption>
                  <NativeSelectOption value="Manhã">Manhã</NativeSelectOption>
                  <NativeSelectOption value="Tarde">Tarde</NativeSelectOption>
                </NativeSelect>
              </Field>
            </FieldGroup>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                <Filter data-icon="inline-start" /> Aplicar filtros
              </Button>
              <Link
                href="/dashboard/limpeza"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Limpar filtros
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <section
        aria-label="Indicadores de limpeza"
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {indicadores.map(({ titulo, valor, detalhe, Icone }) => (
          <Card key={titulo} size="sm">
            <CardHeader>
              <CardTitle className="flex items-start justify-between gap-2 text-sm text-muted-foreground">
                {titulo}
                <Icone aria-hidden="true" />
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              <strong className="font-heading text-3xl font-semibold tabular-nums">
                {valor}
              </strong>
              <span className="text-xs text-muted-foreground">{detalhe}</span>
            </CardContent>
          </Card>
        ))}
      </section>

      <section
        aria-label="Análises dos registros de limpeza"
        className="grid gap-5 lg:grid-cols-3"
      >
        <Card>
          <CardHeader>
            <CardTitle>Limpezas por ambiente</CardTitle>
            <CardDescription>
              Ambientes com mais registros no filtro selecionado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Barras valores={dados.ambientes} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Registros por profissional</CardTitle>
            <CardDescription>
              Quantidade de salas registradas por pessoa.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Barras valores={dados.funcionarias} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Atividade por dia</CardTitle>
            <CardDescription>
              Até os sete dias mais recentes com registros.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Barras valores={dados.atividadePorDia} formatarRotulo={dataBR} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Registros recentes</CardTitle>
          <CardDescription>
            {dados.total === 0
              ? "Nenhum registro encontrado com os filtros atuais."
              : `Exibindo ${dados.registros.length} de ${dados.total} registro(s), do mais recente ao mais antigo.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dados.registros.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BrushCleaning />
                </EmptyMedia>
                <EmptyTitle>Sem registros de limpeza</EmptyTitle>
                <EmptyDescription>
                  Ajuste os filtros ou registre uma limpeza para acompanhar os
                  dados por aqui.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data / turno</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Ambiente</TableHead>
                  <TableHead>Profissional</TableHead>
                  <TableHead>Observação</TableHead>
                  <TableHead>Registrado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dados.registros.map((registro) => (
                  <TableRow key={registro.id}>
                    <TableCell>
                      <div className="font-medium">{dataBR(registro.data)}</div>
                      <div className="text-xs text-muted-foreground">
                        {registro.turno}
                      </div>
                    </TableCell>
                    <TableCell>{registro.base}</TableCell>
                    <TableCell className="font-medium">
                      {registro.ambiente}
                    </TableCell>
                    <TableCell>{registro.funcionaria}</TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      {registro.observacao ? (
                        <div className="flex flex-col items-start gap-1">
                          <Badge variant="outline">Atenção</Badge>
                          <span>{registro.observacao}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {horaBR(registro.registradoEm)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
