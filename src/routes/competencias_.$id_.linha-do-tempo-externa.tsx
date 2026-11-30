import { createFileRoute } from "@tanstack/react-router";
import { LinhaTempo } from "@/components/diligencias/LinhaTempoExterna";

export const Route = createFileRoute("/competencias_/$id_/linha-do-tempo-externa")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Linha do tempo externa · ContaOS" }, { name: "robots", content: "noindex" }],
  }),
  component: Pagina,
});

function Pagina() {
  const { id } = Route.useParams();
  return <LinhaTempo key={id} id={id} />;
}
