import { z } from "zod";
import { uuidCanonico, uuidValido } from "@/lib/contratos/contratoDetalheDados";
import { supabase } from "@/integrations/supabase/client";
import { obterPreferenciaOrganizacao } from "@/lib/organizacao/preferenciaOrganizacao";
import { instante, ErroDiligencias, PAGINA_DILIGENCIAS } from "@/lib/diligencias/diligenciasDados";

export const rotuloEvento = {
  apresentacao: "Apresentação",
  reapresentacao: "Reapresentação",
  parecer: "Parecer do contratante",
  decisao_externa: "Decisão final favorável",
  rodada: "Rodada de diligência",
  contestacao_apresentada: "Contestação apresentada",
  desfecho: "Desfecho",
} as const;

const uuid = z.string().refine(uuidValido);
const tipo = z.enum(rotuloEventoKeys());
function rotuloEventoKeys() {
  return Object.keys(rotuloEvento) as [keyof typeof rotuloEvento, ...(keyof typeof rotuloEvento)[]];
}
const horario = z.string().refine(instante);
const cursorSchema = z.object({ instante: horario, tipo, id: uuid });
const evento = z.object({
  id: uuid,
  ocorrido_em: horario,
  tipo,
  id_apresentacao: uuid.nullable(),
  id_ciclo: uuid.nullable(),
  id_parecer: uuid.nullable(),
  id_apontamento: uuid.nullable(),
  id_contestacao: uuid.nullable(),
  numero_rodada: z.number().int().positive().nullable(),
  resultado: z.string().nullable(),
  vinculo_confirmado: z.boolean(),
});
const pagina = z.object({
  id_competencia: uuid,
  id_contrato: uuid,
  id_organizacao: uuid,
  itens: z.array(evento).max(PAGINA_DILIGENCIAS),
  proximo_cursor: cursorSchema.nullable(),
});
export type CursorLinhaTempo = z.infer<typeof cursorSchema>;
export type EventoLinhaTempo = z.infer<typeof evento>;
const clienteLinhaTempo = supabase as unknown as {
  rpc(
    nome: "listar_linha_tempo_externa_v2",
    args: {
      p_id_competencia: string;
      p_limite: number;
      p_cursor_instante?: string;
      p_cursor_tipo?: keyof typeof rotuloEvento;
      p_cursor_id?: string;
    },
  ): {
    abortSignal(
      signal: AbortSignal,
    ): PromiseLike<{ data: unknown; error: { code?: string } | null; status: number }>;
  };
};

export function lerPaginaLinhaTempo(data: unknown, competencia: string, organizacao: string) {
  const parsed = pagina.safeParse(data);
  if (!parsed.success) throw new ErroDiligencias("erro");
  const resultado = parsed.data;
  if (resultado.id_competencia !== competencia || resultado.id_organizacao !== organizacao)
    throw new ErroDiligencias("sem_permissao");
  const chaves = new Set(resultado.itens.map((item) => item.tipo + ":" + item.id));
  const ultimo = resultado.itens.at(-1);
  const cursor = resultado.proximo_cursor;
  if (
    chaves.size !== resultado.itens.length ||
    (cursor &&
      (!ultimo ||
        cursor.id !== ultimo.id ||
        cursor.tipo !== ultimo.tipo ||
        cursor.instante !== ultimo.ocorrido_em))
  )
    throw new ErroDiligencias("erro");
  return resultado;
}

export async function listarLinhaTempo(
  competencia: string,
  cursor: CursorLinhaTempo | null,
  signal: AbortSignal,
) {
  if (!uuid.safeParse(competencia).success || (cursor && !cursorSchema.safeParse(cursor).success)) {
    throw new ErroDiligencias("invalido");
  }
  signal.throwIfAborted();
  const sessao = await supabase.auth.getUser();
  signal.throwIfAborted();
  if (sessao.error || !sessao.data.user) throw new ErroDiligencias("sem_permissao");
  const organizacao = await obterPreferenciaOrganizacao(sessao.data.user.id);
  signal.throwIfAborted();
  if (!organizacao) throw new ErroDiligencias("sem_permissao");

  const resposta = await clienteLinhaTempo
    .rpc("listar_linha_tempo_externa_v2", {
      p_id_competencia: uuidCanonico(competencia),
      p_limite: PAGINA_DILIGENCIAS,
      ...(cursor && {
        p_cursor_instante: cursor.instante,
        p_cursor_tipo: cursor.tipo,
        p_cursor_id: cursor.id,
      }),
    })
    .abortSignal(signal);
  signal.throwIfAborted();
  if (resposta.error) {
    const codigo = resposta.error.code;
    if (
      resposta.status === 401 ||
      resposta.status === 403 ||
      codigo === "42501" ||
      codigo === "PGRST301" ||
      codigo === "PGRST303"
    ) {
      throw new ErroDiligencias("sem_permissao");
    }
    throw new ErroDiligencias("erro");
  }
  return lerPaginaLinhaTempo(resposta.data, uuidCanonico(competencia), uuidCanonico(organizacao));
}
