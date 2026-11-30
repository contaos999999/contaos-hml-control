import { createFileRoute } from "@tanstack/react-router";
import { ImportacoesFinanceirasContrato } from "@/components/financeiro/ImportacoesFinanceirasContrato";

export const Route = createFileRoute("/contratos_/$id_/financeiro_/importacoes")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Importações financeiras · ContaOS" }, { name: "robots", content: "noindex" }],
  }),
  component: PaginaImportacoesFinanceiras,
});

function PaginaImportacoesFinanceiras() {
  const { id } = Route.useParams();
  return <ImportacoesFinanceirasContrato key={id} id={id} />;
}
