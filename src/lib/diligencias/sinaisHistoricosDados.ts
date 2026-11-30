import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { uuidValido } from "@/lib/contratos/contratoDetalheDados";
import { ErroDiligencias, erroLeituraDiligencia } from "./diligenciasDados";

const uuid = z.string().refine(uuidValido);
const decisao = z.object({
  id_decisao: uuid,
  id_apresentacao: uuid,
  id_contestacao: uuid,
  versao: z.number().int().positive(),
  tipo_desfecho: z.enum([
    "contestacao_aceita",
    "contestacao_parcialmente_aceita",
    "contestacao_rejeitada",
  ]),
});
const origem = z.object({
  id: uuid,
  id_competencia: uuid,
  id_ciclo: uuid,
  id_vinculo: uuid,
  id_parecer_anterior: uuid,
  status: z.literal("pendente_revisao"),
});
const sinal = z.discriminatedUnion("tipo", [
  origem.extend({
    tipo: z.literal("reincidencia"),
    evidencias: z.object({ solucao_validada_em: z.string().datetime({ offset: true }) }),
  }),
  origem.extend({
    tipo: z.literal("mudanca_entendimento"),
    evidencias: z.object({ decisao_anterior: decisao, decisao_atual: decisao }),
  }),
]);
const leitura = z.object({
  id_apontamento: uuid,
  id_organizacao: uuid,
  id_contrato: uuid,
  id_competencia: uuid,
  pode_confirmar_origem: z.boolean(),
  id_vinculo_atual: uuid.nullable(),
  status: z.enum(["aguarda_origem", "avaliado"]),
  sinais: z.array(sinal).max(30),
});
export type HistoricoSinais = z.infer<typeof leitura>;
export type EscopoSinais = {
  id_apontamento: string;
  id_organizacao: string;
  id_contrato: string;
  id_competencia: string;
};
type Retorno = PromiseLike<{ data: unknown; error: { code?: string } | null; status: number }>;
const servico = supabase as unknown as {
  rpc(
    nome:
      | "obter_sinais_historicos_apontamento_v2"
      | "confirmar_origem_apontamento_v2"
      | "encaminhar_sinal_historico_v2",
    args: {
      p_id_apontamento: string;
      p_id_requisito?: string;
      p_fundamento?: string;
      p_id_apontamento_anterior?: string;
      p_tipo?: z.infer<typeof sinal>["tipo"];
    },
  ): { abortSignal(signal: AbortSignal): Retorno };
};

export function validarSinaisHistoricos(data: unknown, escopo: EscopoSinais): HistoricoSinais {
  const resultado = leitura.safeParse(data);
  if (!resultado.success) throw new ErroDiligencias("erro");
  const h = resultado.data;
  if (
    h.id_apontamento !== escopo.id_apontamento ||
    h.id_competencia !== escopo.id_competencia ||
    h.id_contrato !== escopo.id_contrato ||
    h.id_organizacao !== escopo.id_organizacao
  ) {
    throw new ErroDiligencias("sem_permissao");
  }
  if (
    (h.status === "aguarda_origem" && (h.sinais.length || h.id_vinculo_atual)) ||
    (h.status === "avaliado" && !h.id_vinculo_atual) ||
    h.sinais.some((candidato) => candidato.id_competencia === h.id_competencia)
  ) {
    throw new ErroDiligencias("erro");
  }
  return h;
}

export async function obterSinaisHistoricos(escopo: EscopoSinais, signal: AbortSignal) {
  const resposta = await servico
    .rpc("obter_sinais_historicos_apontamento_v2", { p_id_apontamento: escopo.id_apontamento })
    .abortSignal(signal);
  signal.throwIfAborted();
  if (resposta.error) throw erroLeituraDiligencia(resposta.status, resposta.error.code);
  return validarSinaisHistoricos(resposta.data, escopo);
}

export async function confirmarOrigemHistorica(
  escopo: EscopoSinais,
  requisito: string,
  fundamento: string,
  signal: AbortSignal,
) {
  const resposta = await servico
    .rpc("confirmar_origem_apontamento_v2", {
      p_id_apontamento: escopo.id_apontamento,
      p_id_requisito: requisito,
      p_fundamento: fundamento,
    })
    .abortSignal(signal);
  signal.throwIfAborted();
  if (resposta.error) throw erroLeituraDiligencia(resposta.status, resposta.error.code);
  return uuid.parse(resposta.data);
}

export async function encaminharSinalHistorico(
  escopo: EscopoSinais,
  anterior: string,
  tipo: z.infer<typeof sinal>["tipo"],
  signal: AbortSignal,
) {
  const resposta = await servico
    .rpc("encaminhar_sinal_historico_v2", {
      p_id_apontamento: escopo.id_apontamento,
      p_id_apontamento_anterior: anterior,
      p_tipo: tipo,
    })
    .abortSignal(signal);
  signal.throwIfAborted();
  if (resposta.error) throw erroLeituraDiligencia(resposta.status, resposta.error.code);
  return uuid.parse(resposta.data);
}

export const REQUISITOS_POR_PAGINA = 20;
export async function listarOrigensHistoricas(
  escopo: EscopoSinais,
  inicio: number,
  signal: AbortSignal,
) {
  const { data, error, status } = await supabase
    .from("requisitos_competencia")
    .select("id,codigo,descricao")
    .eq("id_competencia", escopo.id_competencia)
    .eq("id_contrato", escopo.id_contrato)
    .eq("id_organizacao", escopo.id_organizacao)
    .not("origem_id", "is", null)
    .not("origem_versao", "is", null)
    .neq("origem_versao", "")
    .neq("origem_tipo", "manual")
    .order("ordem")
    .order("id")
    .range(inicio, inicio + REQUISITOS_POR_PAGINA)
    .abortSignal(signal);
  signal.throwIfAborted();
  if (error) throw erroLeituraDiligencia(status, error.code);
  const itens = data || [];
  return {
    itens: itens.slice(0, REQUISITOS_POR_PAGINA),
    temProxima: itens.length > REQUISITOS_POR_PAGINA,
  };
}
