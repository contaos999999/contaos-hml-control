import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SinaisHistoricosDiligencia } from "@/components/diligencias/SinaisHistoricosDiligencia";

const { consulta, listar, confirmar, encaminhar } = vi.hoisted(() => ({
  consulta: vi.fn(),
  listar: vi.fn(),
  confirmar: vi.fn(),
  encaminhar: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ Link: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/diligencias/sinaisHistoricosDados", () => ({
  obterSinaisHistoricos: consulta,
  listarOrigensHistoricas: listar,
  confirmarOrigemHistorica: confirmar,
  encaminharSinalHistorico: encaminhar,
  REQUISITOS_POR_PAGINA: 20,
}));
const escopo = {
  id_apontamento: "apontamento",
  id_organizacao: "organização",
  id_contrato: "contrato",
  id_competencia: "competência",
};

it("confirma requisito escolhido pelo usuário e relê os sinais na mesma competência", async () => {
  consulta
    .mockResolvedValueOnce({ status: "aguarda_origem", pode_confirmar_origem: true, sinais: [] })
    .mockResolvedValueOnce({ status: "avaliado", pode_confirmar_origem: true, sinais: [] });
  listar.mockResolvedValueOnce({
    itens: [{ id: "requisito", codigo: "R-01", descricao: "Comprovante de origem" }],
    temProxima: false,
  });
  confirmar.mockResolvedValueOnce("vínculo");
  render(<SinaisHistoricosDiligencia escopo={escopo} />);
  expect(consulta).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Consultar sinais históricos" }));
  expect(await screen.findByText(/aguarda confirmação/)).toBeInTheDocument();
  fireEvent.click(screen.getByText("Vincular requisito versionado"));
  fireEvent.click(screen.getByRole("button", { name: "Carregar requisitos" }));
  const opcoes = (await screen.findByLabelText("Requisito versionado")) as HTMLSelectElement;
  fireEvent.change(opcoes, { target: { value: "requisito" } });
  fireEvent.change(screen.getByLabelText("Fundamento da origem"), {
    target: { value: "Parecer conferido" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Confirmar origem" }));
  await waitFor(() => expect(confirmar).toHaveBeenCalledOnce());
  expect(listar.mock.calls[0]?.slice(0, 2)).toEqual([escopo, 0]);
  expect(confirmar.mock.calls[0]?.slice(0, 3)).toEqual([escopo, "requisito", "Parecer conferido"]);
  expect(await screen.findByText(/Nenhum sinal com origem comprovada/)).toBeInTheDocument();
});

it("encaminha um sinal com sua origem exata para revisão humana", async () => {
  consulta.mockResolvedValueOnce({
    status: "avaliado",
    pode_confirmar_origem: true,
    sinais: [
      {
        id: "anterior",
        id_ciclo: "ciclo",
        tipo: "reincidencia",
        evidencias: { solucao_validada_em: "2026-01-01T10:00:00Z" },
      },
    ],
  });
  encaminhar.mockResolvedValueOnce("proposta");
  render(<SinaisHistoricosDiligencia escopo={escopo} />);
  fireEvent.click(screen.getByRole("button", { name: "Consultar sinais históricos" }));
  expect(await screen.findByRole("heading", { name: "Possível reincidência" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Encaminhar para revisão" }));
  expect(await screen.findByText("Proposta encaminhada para revisão humana.")).toBeInTheDocument();
  expect(encaminhar.mock.calls[0]?.slice(0, 3)).toEqual([escopo, "anterior", "reincidencia"]);
});
