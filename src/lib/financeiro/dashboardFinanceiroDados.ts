import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { uuidValido } from "@/lib/contratos/contratoDetalheDados";

const uuid = z.string().refine(uuidValido);
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const decimal = z.string().regex(/^-?\d+\.\d{2}$/);
const quantidade = z.number().int().nonnegative();
const contrato = z.object({
  id_contrato: uuid,
  id_organizacao: uuid,
  inicio: data,
  fim: data,
  quantidade_movimentos: quantidade,
  totais_por_tipo: z.array(z.object({ tipo: z.string(), quantidade, total_registrado: decimal })),
  ultimos_movimentos: z.array(z.object({
    id: uuid, data, descricao: z.string(), tipo: z.string(), valor: decimal, status_fluxo: z.string(),
  })).max(12),
  conciliacoes: z.array(z.object({
    id: uuid, periodo: data, tipo: z.string(), status: z.string(), diferenca: decimal.nullable(),
  })).max(6),
  alertas_em_aberto: z.array(z.object({ severidade: z.string(), quantidade })).max(4),
  importacoes_recentes: z.array(z.object({
    id: uuid, status: z.string(), total_importado: quantidade, total_rejeitado: quantidade,
  })).max(6),
});

export type DashboardFinanceiro = z.infer<typeof contrato>;
export type PeriodoFinanceiro = { inicio: string; fim: string };
export type EscopoFinanceiro = PeriodoFinanceiro & { id: string; org: string };

export class ErroFinanceiro extends Error {
  constructor(readonly tipo: "periodo" | "negado" | "erro") {
    super(tipo);
  }
}

export function validarDashboardFinanceiro(raw: unknown, escopo: EscopoFinanceiro) {
  const resultado = contrato.safeParse(raw);
  if (!resultado.success) throw new ErroFinanceiro("erro");
  const r = resultado.data;
  if (r.id_contrato !== escopo.id || r.id_organizacao !== escopo.org) throw new ErroFinanceiro("negado");
  if (r.inicio !== escopo.inicio || r.fim !== escopo.fim) throw new ErroFinanceiro("erro");
  return r;
}

const milhar = new Intl.NumberFormat("pt-BR");
export function reaisExatos(valor: string | null) {
  if (valor === null) return "Não informado";
  const negativo = valor.startsWith("-");
  const [inteiro = "0", centavos = "00"] = valor.replace(/^-/, "").split(".");
  return (negativo ? "-" : "") + "R$\u00a0" + milhar.format(BigInt(inteiro)) + "," + centavos;
}

export function mesFinanceiro(agora = new Date()): PeriodoFinanceiro {
  const partes = new Intl.DateTimeFormat("pt-BR", {
    year: "numeric", month: "2-digit", timeZone: "America/Sao_Paulo",
  }).formatToParts(agora);
  const mes = partes.find((p) => p.type === "month")?.value;
  const ano = partes.find((p) => p.type === "year")?.value;
  const ultimo = new Date(Date.UTC(Number(ano), Number(mes), 0)).getUTCDate();
  return { inicio: ano + "-" + mes + "-01", fim: ano + "-" + mes + "-" + ultimo };
}

const financeiro = supabase as unknown as {
  rpc(name: "obter_dashboard_financeiro_v3", args: { p_id_contrato: string; p_inicio: string; p_fim: string }): {
    abortSignal(signal: AbortSignal): PromiseLike<{ status: number; data: unknown; error: { code?: string } | null }>;
  };
};

export async function obterDashboardFinanceiro(escopo: EscopoFinanceiro, signal: AbortSignal) {
  if (!uuidValido(escopo.id) || !uuidValido(escopo.org)) throw new ErroFinanceiro("negado");
  if (!data.safeParse(escopo.inicio).success || !data.safeParse(escopo.fim).success || escopo.fim < escopo.inicio) {
    throw new ErroFinanceiro("periodo");
  }
  const r = await financeiro.rpc("obter_dashboard_financeiro_v3", {
    p_id_contrato: escopo.id, p_inicio: escopo.inicio, p_fim: escopo.fim,
  }).abortSignal(signal);
  signal.throwIfAborted();
  if (r.error) {
    if (r.status === 403 || r.status === 401 || r.error.code === "42501") throw new ErroFinanceiro("negado");
    throw new ErroFinanceiro(r.error.code === "PT400" ? "periodo" : "erro");
  }
  return validarDashboardFinanceiro(r.data, escopo);
}
