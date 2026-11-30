import { describe, expect, it, vi } from "vitest";
import { validarSinaisHistoricos } from "@/lib/diligencias/sinaisHistoricosDados";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

const id = (n: number) => "88000000-0000-4000-8000-" + String(n).padStart(12, "0");
const escopo = {
  id_apontamento: id(1),
  id_organizacao: id(2),
  id_contrato: id(3),
  id_competencia: id(4),
};
const legado = {
  ...escopo,
  pode_confirmar_origem: true,
  id_vinculo_atual: null,
  status: "aguarda_origem",
  sinais: [],
};
const vinculado = { ...legado, id_vinculo_atual: id(6), status: "avaliado" };
const sinal = {
  id: id(7),
  id_competencia: id(8),
  id_ciclo: id(9),
  id_vinculo: id(10),
  id_parecer_anterior: id(11),
  status: "pendente_revisao",
  tipo: "reincidencia",
  evidencias: { solucao_validada_em: "2026-11-29T14:00:00Z" },
};
describe("contrato dos sinais históricos da V2", () => {
  it("mantém origens desconhecidas e marca sinais identificados para revisão humana", () => {
    expect(validarSinaisHistoricos(legado, escopo).status).toEqual("aguarda_origem");
    expect(validarSinaisHistoricos({ ...vinculado, sinais: [sinal] }, escopo).sinais).toEqual([
      sinal,
    ]);
  });
  it("rejeita sinal sem vínculo, da competência atual ou com outro escopo", () => {
    expect(() => validarSinaisHistoricos({ ...legado, sinais: [sinal] }, escopo)).toThrow();
    expect(() =>
      validarSinaisHistoricos(
        { ...vinculado, sinais: [{ ...sinal, id_competencia: escopo.id_competencia }] },
        escopo,
      ),
    ).toThrow();
    expect(() =>
      validarSinaisHistoricos({ ...vinculado, id_contrato: id(5), sinais: [sinal] }, escopo),
    ).toThrow();
  });
});
