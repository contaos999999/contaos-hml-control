import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ErroDiligencias } from "@/lib/diligencias/diligenciasDados";
import { Route } from "@/routes/competencias_.$id_.linha-do-tempo-externa";

const { consultar, competencia } = vi.hoisted(() => ({
  consultar: vi.fn(),
  competencia: "88000000-0000-4000-8000-000000000001",
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (config: object) => ({
    options: config,
    useParams: () => ({ id: competencia }),
  }),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/diligencias/linhaTempoExternaDados", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/diligencias/linhaTempoExternaDados")>()),
  listarLinhaTempo: consultar,
}));

const Pagina = Route.options.component as () => React.JSX.Element;
const evento = {
  id: "88000000-0000-4000-8000-000000000002",
  ocorrido_em: "2026-11-29T14:00:00Z",
  tipo: "desfecho",
  id_apresentacao: null,
  id_ciclo: null,
  id_parecer: null,
  id_apontamento: null,
  id_contestacao: null,
  numero_rodada: null,
  resultado: "aceita",
  vinculo_confirmado: false,
};
const cursor = { id: evento.id, instante: evento.ocorrido_em, tipo: evento.tipo };
const resultado = { itens: [evento], proximo_cursor: cursor };

describe("navegação da linha do tempo 77B", () => {
  it("mantém o legado identificado e usa o cursor exato nas duas direções", async () => {
    consultar
      .mockReset()
      .mockResolvedValueOnce(resultado)
      .mockResolvedValueOnce({ itens: [], proximo_cursor: null })
      .mockResolvedValueOnce(resultado);
    render(<Pagina />);
    expect(await screen.findByText("Vínculo de origem não confirmado")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(await screen.findByText("Página 2")).toBeInTheDocument();
    expect(consultar.mock.calls[1]?.slice(0, 2)).toEqual([competencia, cursor]);
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(await screen.findByText("Página 1")).toBeInTheDocument();
    expect(consultar.mock.calls[2]?.slice(0, 2)).toEqual([competencia, null]);
  });
  it("exibe negação de acesso separada do estado vazio", async () => {
    consultar.mockReset().mockRejectedValueOnce(new ErroDiligencias("sem_permissao"));
    render(<Pagina />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Você não tem acesso");
    expect(screen.queryByText("Nenhum evento nesta página.")).not.toBeInTheDocument();
  });
});
