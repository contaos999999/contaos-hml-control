import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ErroDiligencias } from "@/lib/diligencias/diligenciasDados";
import {
  listarLinhaTempo,
  rotuloEvento,
  type CursorLinhaTempo,
  type EventoLinhaTempo,
} from "@/lib/diligencias/linhaTempoExternaDados";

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

function Origem({ id, evento }: { id: string; evento: EventoLinhaTempo }) {
  if (evento.tipo === "parecer" || evento.tipo === "decisao_externa") {
    return (
      <Link
        className="underline"
        to="/competencias/$id/pareceres-contratante"
        params={{ id }}
        search={evento.id_apresentacao ? { apresentacaoId: evento.id_apresentacao } : {}}
      >
        Consultar pareceres
      </Link>
    );
  }
  if (evento.id_ciclo && evento.id_apontamento) {
    return (
      <Link
        className="underline"
        to="/diligencias/$cicloId/apontamentos/$id"
        params={{ cicloId: evento.id_ciclo, id: evento.id_apontamento }}
      >
        Consultar apontamento
      </Link>
    );
  }
  if (evento.id_apresentacao) {
    return (
      <Link
        className="underline"
        to="/competencias/$id/apresentacoes/$apresentacaoId"
        params={{ id, apresentacaoId: evento.id_apresentacao }}
      >
        Consultar apresentação
      </Link>
    );
  }
  if (evento.id_ciclo) {
    return (
      <Link className="underline" to="/diligencias/$cicloId" params={{ cicloId: evento.id_ciclo }}>
        Consultar rodada
      </Link>
    );
  }
  return null;
}

const dataHora = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Bahia",
});

function LinhaTempo({ id }: { id: string }) {
  const [paginas, setPaginas] = useState<(CursorLinhaTempo | null)[]>([null]);
  const cursor = paginas.at(-1) ?? null;
  const [tentativa, setTentativa] = useState(0);
  const [resposta, setResposta] = useState<{
    chave: string;
    data?: Awaited<ReturnType<typeof listarLinhaTempo>>;
    erro?: unknown;
  }>();
  const chave = JSON.stringify([id, cursor, tentativa]);
  const consulta = resposta?.chave === chave ? resposta : undefined;
  useEffect(() => {
    const controller = new AbortController();
    void listarLinhaTempo(id, cursor, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResposta({ chave, data });
      },
      (erro: unknown) => {
        if (!controller.signal.aborted) setResposta({ chave, erro });
      },
    );
    return () => controller.abort();
  }, [id, chave, cursor]);
  const proximo = consulta?.data?.proximo_cursor;
  const semAcesso =
    consulta?.erro instanceof ErroDiligencias && consulta?.erro.tipo === "sem_permissao";

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <Link className="text-sm underline" to="/competencias/$id" params={{ id }}>
          Voltar à competência
        </Link>
        <h1 className="text-2xl font-semibold">Linha do tempo externa</h1>
      </header>
      {!consulta && <p role="status">Carregando eventos…</p>}
      {!!consulta?.erro && (
        <div role="alert" className="space-y-2">
          <p>
            {semAcesso
              ? "Você não tem acesso à linha do tempo desta competência."
              : "Não foi possível consultar a linha do tempo."}
          </p>
          {!semAcesso && (
            <Button variant="outline" onClick={() => setTentativa((n) => n + 1)}>
              Tentar novamente
            </Button>
          )}
        </div>
      )}
      {consulta?.data?.itens.length === 0 && <p>Nenhum evento nesta página.</p>}
      {consulta?.data?.itens.length ? (
        <ol className="divide-y rounded-md border bg-card">
          {consulta?.data.itens.map((item) => (
            <li key={item.tipo + ":" + item.id} className="space-y-1 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-medium">{rotuloEvento[item.tipo]}</h2>
                <time className="text-sm text-muted-foreground" dateTime={item.ocorrido_em}>
                  {dataHora.format(new Date(item.ocorrido_em))}
                </time>
              </div>
              {item.numero_rodada && (
                <p className="text-sm text-muted-foreground">Rodada {item.numero_rodada}</p>
              )}
              {item.resultado && <p className="break-words text-sm">{item.resultado}</p>}
              {!item.vinculo_confirmado && (
                <p className="text-sm text-muted-foreground">Vínculo de origem não confirmado</p>
              )}
              <div className="text-sm">
                <Origem id={id} evento={item} />
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {consulta?.data && (
        <nav className="flex flex-wrap items-center gap-3" aria-label="Paginação da linha do tempo">
          <Button
            variant="outline"
            disabled={paginas.length < 2}
            onClick={() => setPaginas((atual) => atual.slice(0, -1))}
          >
            Anterior
          </Button>
          <span className="text-sm">Página {paginas.length}</span>
          <Button
            variant="outline"
            disabled={!proximo}
            onClick={() => {
              if (proximo) setPaginas((atual) => [...atual, proximo]);
            }}
          >
            Próxima
          </Button>
        </nav>
      )}
    </main>
  );
}
