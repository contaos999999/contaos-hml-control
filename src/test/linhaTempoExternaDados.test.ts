import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { lerPaginaLinhaTempo } from "@/lib/diligencias/linhaTempoExternaDados";

const id = "aeec2374-597f-43b0-a52a-6a3760edb480";
const org = "27b1c30b-57b8-4362-a97f-c92d7c9f6b6d";
const instante = "2026-11-29T14:11:34.123456+00:00";
const desfecho = {
  id,
  ocorrido_em: instante,
  tipo: "desfecho",
  id_apresentacao: null,
  id_ciclo: null,
  id_parecer: null,
  id_apontamento: id,
  id_contestacao: null,
  numero_rodada: null,
  resultado: "aceita",
  vinculo_confirmado: false,
};
const pagina = {
  id_competencia: id,
  id_organizacao: org,
  id_contrato: id,
  itens: [desfecho],
  proximo_cursor: { id, instante, tipo: "desfecho" },
};

describe("contrato da linha do tempo externa", () => {
  it("preserva precisão do cursor e origem legada sem inventar contestação", () => {
    const resposta = lerPaginaLinhaTempo(pagina, id, org);
    expect(resposta.proximo_cursor?.instante).toBe(instante);
    expect(resposta.itens[0]).toMatchObject({ id_contestacao: null, vinculo_confirmado: false });
  });
  it("recusa outra organização ou outra competência", () => {
    expect(() => lerPaginaLinhaTempo(pagina, org, org)).toThrow("sem_permissao");
    expect(() => lerPaginaLinhaTempo(pagina, id, id)).toThrow("sem_permissao");
  });
  it("rejeita duplicatas, cursor incoerente e evento desconhecido", () => {
    expect(() => lerPaginaLinhaTempo({ ...pagina, itens: [desfecho, desfecho] }, id, org)).toThrow(
      "erro",
    );
    expect(() =>
      lerPaginaLinhaTempo(
        { ...pagina, proximo_cursor: { ...pagina.proximo_cursor, id: org } },
        id,
        org,
      ),
    ).toThrow("erro");
    expect(() =>
      lerPaginaLinhaTempo({ ...pagina, itens: [{ ...desfecho, tipo: "inventado" }] }, id, org),
    ).toThrow("erro");
  });
});
