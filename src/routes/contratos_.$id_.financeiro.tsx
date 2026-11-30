import { createFileRoute } from "@tanstack/react-router";
import { DashboardFinanceiroContrato } from "@/components/financeiro/DashboardFinanceiroContrato";

export const Route = createFileRoute("/contratos_/$id_/financeiro")({
  ssr: false,
  head: () => ({ meta: [{ title: "Dashboard financeiro · ContaOS" }, { name: "robots", content: "noindex" }] }),
  component: PaginaFinanceira,
});

function PaginaFinanceira() {
  const { id } = Route.useParams();
  return <DashboardFinanceiroContrato key={id} id={id} />;
}
