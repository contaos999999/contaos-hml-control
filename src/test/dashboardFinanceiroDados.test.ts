import { describe, expect, it, vi } from "vitest";
import { mesFinanceiro, reaisExatos, validarDashboardFinanceiro } from "@/lib/financeiro/dashboardFinanceiroDados";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

const id = "50300000-0000-4000-8000-000000000031";
const org = "50300000-0000-4000-8000-000000000011";
const escopo = { id, org, inicio: "2026-05-01", fim: "2026-05-31" };
const resposta = {
  id_contrato: id, id_organizacao: org, inicio: escopo.inicio, fim: escopo.fim,
  quantidade_movimentos: 0, totais_por_tipo: [], ultimos_movimentos: [],
  conciliacoes: [], alertas_em_aberto: [], importacoes_recentes: [],
};

describe("dashboard financeiro V3-01", () => {
  it("mantém centavos mesmo acima da precisão de Number", () => {
    expect(reaisExatos("9999999999999999.99")).toBe("R$\u00a09.999.999.999.999.999,99");
    expect(reaisExatos("-0.01")).toBe("-R$\u00a00,01");
  });
  it("distingue ausência de dados de resposta com escopo inválido", () => {
    expect(validarDashboardFinanceiro(resposta, escopo).quantidade_movimentos).toBe(0);
    expect(() => validarDashboardFinanceiro({ ...resposta, id_organizacao: id }, escopo)).toThrow("negado");
    expect(() => validarDashboardFinanceiro({ ...resposta, fim: "2026-05-30" }, escopo)).toThrow("erro");
  });
  it("abre o mês corrente no fuso adotado pelo ContaOS", () => {
    expect(mesFinanceiro(new Date("2028-03-01T01:30:00Z"))).toEqual({ inicio: "2028-02-01", fim: "2028-02-29" });
  });
});
