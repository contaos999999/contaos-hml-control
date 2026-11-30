import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { uuidValido } from "@/lib/contratos/contratoDetalheDados";
import {
  ErroFinanceiro,
  mesFinanceiro,
  obterDashboardFinanceiro,
} from "./dashboardFinanceiroDados";

export const estadosImportacao = {
  pendente: "Pendente",
  processando: "Em processamento",
  concluida: "Concluída",
  falhou: "Falhou",
  cancelada: "Cancelada",
} as const;

const uuid = z.string().refine(uuidValido);
const quantidade = z.number().int().nonnegative();
const registro = z.object({
  id: uuid,
  id_contrato: uuid,
  id_organizacao: uuid,
  criado_em: z.string().datetime({ offset: true }),
  status: z.enum(["pendente", "processando", "concluida", "falhou", "cancelada"]),
  total_registros: quantidade,
  total_importado: quantidade,
  total_rejeitado: quantidade,
});

const tamanho = 20;
type Escopo = { id: string; org: string };
type Estado = keyof typeof estadosImportacao;

export function validarPaginaImportacoes(raw: unknown, escopo: Escopo) {
  const pagina = z
    .array(registro)
    .max(tamanho + 1)
    .safeParse(raw);
  if (!pagina.success) throw new ErroFinanceiro("erro");
  const linhas = pagina.data;
  if (linhas.some((item) => item.id_contrato !== escopo.id || item.id_organizacao !== escopo.org)) {
    throw new ErroFinanceiro("negado");
  }
  return { itens: linhas.slice(0, tamanho), temProxima: linhas.length > tamanho };
}

export async function listarImportacoesFinanceiras(
  escopo: Escopo,
  pagina: number,
  status: Estado | "",
  signal: AbortSignal,
) {
  if (!Number.isSafeInteger(pagina) || pagina < 0 || pagina > 100_000) {
    throw new ErroFinanceiro("erro");
  }
  // A RPC distingue negação de acesso de uma lista vazia sob RLS.
  await obterDashboardFinanceiro({ ...escopo, ...mesFinanceiro() }, signal);
  signal.throwIfAborted();
  const inicio = pagina * tamanho;
  let consulta = supabase
    .from("importacoes_financeiras")
    .select(
      "id,id_contrato,id_organizacao,criado_em,status,total_registros,total_importado,total_rejeitado",
    )
    .eq("id_organizacao", escopo.org)
    .eq("id_contrato", escopo.id)
    .order("criado_em", { ascending: false })
    .order("id", { ascending: false })
    .range(inicio, inicio + tamanho);
  if (status) consulta = consulta.eq("status", status);
  const r = await consulta.abortSignal(signal);
  signal.throwIfAborted();
  if (r.error) {
    const negado = [401, 403].includes(r.status) || r.error.code === "42501";
    throw new ErroFinanceiro(negado ? "negado" : "erro");
  }
  return validarPaginaImportacoes(r.data, escopo);
}
