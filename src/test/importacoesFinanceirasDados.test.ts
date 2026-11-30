import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => {
  const resposta = vi.fn();
  const consulta = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    abortSignal: resposta,
  };
  return { consulta, from: vi.fn(() => consulta), dashboard: vi.fn() };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mock.from } }));
vi.mock("@/lib/financeiro/dashboardFinanceiroDados", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/financeiro/dashboardFinanceiroDados")>()),
  obterDashboardFinanceiro: mock.dashboard,
}));

import { ErroFinanceiro } from "@/lib/financeiro/dashboardFinanceiroDados";
import {
  listarImportacoesFinanceiras,
  validarPaginaImportacoes,
} from "@/lib/financeiro/importacoesFinanceirasDados";

const escopo = {
  id: "00000000-0000-4000-8000-000000000001",
  org: "00000000-0000-4000-8000-000000000002",
};
const outro = "00000000-0000-4000-8000-000000000003";
const importacao = {
  id: outro,
  id_contrato: escopo.id,
  id_organizacao: escopo.org,
  status: "processando",
  criado_em: "2026-11-03T08:00:00+00:00",
  total_registros: 35,
  total_importado: 20,
  total_rejeitado: 1,
};

beforeEach(() => {
  vi.clearAllMocks();
  mock.dashboard.mockResolvedValue({});
  mock.consulta.abortSignal.mockResolvedValue({ data: [], status: 200, error: null });
});

describe("V3-02 importações financeiras", () => {
  it("consulta somente as colunas da lista no contrato e na organização selecionados", async () => {
    const { signal } = new AbortController();
    mock.consulta.abortSignal.mockResolvedValue({ data: [importacao], status: 200, error: null });
    await expect(listarImportacoesFinanceiras(escopo, 1, "processando", signal)).resolves.toEqual({
      itens: [importacao],
      temProxima: false,
    });
    expect(mock.from).toHaveBeenCalledWith("importacoes_financeiras");
    expect(mock.dashboard).toHaveBeenCalledWith(expect.objectContaining(escopo), signal);
    expect(mock.consulta.eq.mock.calls).toEqual([
      ["id_organizacao", escopo.org],
      ["id_contrato", escopo.id],
      ["status", "processando"],
    ]);
    expect(mock.consulta.order.mock.calls).toEqual([
      ["criado_em", { ascending: false }],
      ["id", { ascending: false }],
    ]);
    expect(mock.consulta.range).toHaveBeenCalledWith(20, 40);
    expect(mock.consulta.select).not.toHaveBeenCalledWith(
      expect.stringMatching(/hash|erro_detalhe/),
    );
  });

  it("distingue lista vazia autorizada de acesso negado e de falha remota", async () => {
    const { signal } = new AbortController();
    mock.dashboard.mockRejectedValueOnce(new ErroFinanceiro("negado"));
    await expect(listarImportacoesFinanceiras(escopo, 0, "", signal)).rejects.toMatchObject({
      tipo: "negado",
    });
    expect(mock.from).not.toHaveBeenCalled();
    await expect(listarImportacoesFinanceiras(escopo, 0, "", signal)).resolves.toEqual({
      itens: [],
      temProxima: false,
    });
    mock.consulta.abortSignal.mockResolvedValueOnce({
      data: null,
      status: 500,
      error: { code: "XX000" },
    });
    await expect(listarImportacoesFinanceiras(escopo, 0, "", signal)).rejects.toMatchObject({
      tipo: "erro",
    });
    mock.consulta.abortSignal.mockResolvedValueOnce({
      data: null,
      status: 403,
      error: { code: "42501" },
    });
    await expect(listarImportacoesFinanceiras(escopo, 0, "", signal)).rejects.toMatchObject({
      tipo: "negado",
    });
  });

  it("nega linhas de outro escopo e rejeita estado que não integra o contrato", () => {
    expect(() =>
      validarPaginaImportacoes([{ ...importacao, id_organizacao: outro }], escopo),
    ).toThrow("negado");
    expect(() => validarPaginaImportacoes([{ ...importacao, id_contrato: outro }], escopo)).toThrow(
      "negado",
    );
    expect(() => validarPaginaImportacoes([{ ...importacao, status: "outro" }], escopo)).toThrow(
      "erro",
    );
    const pagina = validarPaginaImportacoes(
      Array.from({ length: 21 }, () => importacao),
      escopo,
    );
    expect(pagina.itens).toHaveLength(20);
    expect(pagina.temProxima).toBe(true);
  });

  it("interrompe a consulta antes da Data API quando o contexto muda", async () => {
    const controller = new AbortController();
    mock.dashboard.mockImplementationOnce(() => {
      controller.abort();
      return Promise.resolve({});
    });
    await expect(
      listarImportacoesFinanceiras(escopo, 0, "", controller.signal),
    ).rejects.toMatchObject({
      name: "AbortError",
    });
    expect(mock.from).not.toHaveBeenCalled();
  });
});
