import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  confirmarOrigemHistorica,
  encaminharSinalHistorico,
  listarOrigensHistoricas,
  obterSinaisHistoricos,
  REQUISITOS_POR_PAGINA,
  type EscopoSinais,
  type HistoricoSinais,
} from "@/lib/diligencias/sinaisHistoricosDados";
import { ErroDiligencias } from "@/lib/diligencias/diligenciasDados";

const titulos = {
  reincidencia: "Possível reincidência",
  mudanca_entendimento: "Possível mudança de entendimento",
};
const decisoes = {
  contestacao_aceita: "Aceita",
  contestacao_parcialmente_aceita: "Parcialmente aceita",
  contestacao_rejeitada: "Rejeitada",
};

export function SinaisHistoricosDiligencia({ escopo }: { escopo: EscopoSinais }) {
  const [aberto, setAberto] = useState(false);
  return (
    <section className="space-y-3 rounded-md border border-border bg-card p-4 sm:p-5">
      <h2 className="text-lg font-semibold">Sinais históricos</h2>
      {aberto ? (
        <Consulta escopo={escopo} />
      ) : (
        <Button variant="outline" onClick={() => setAberto(true)}>
          Consultar sinais históricos
        </Button>
      )}
    </section>
  );
}

function Consulta({ escopo }: { escopo: EscopoSinais }) {
  const [resultado, setResultado] = useState<HistoricoSinais>();
  const [erro, setErro] = useState<string>();
  const controller = useRef<AbortController | null>(null);
  const consultar = useCallback(() => {
    controller.current?.abort();
    const consulta = new AbortController();
    controller.current = consulta;
    setErro(undefined);
    void obterSinaisHistoricos(escopo, consulta.signal).then(setResultado, (falha: unknown) => {
      if (consulta.signal.aborted) return;
      setResultado(undefined);
      setErro(
        falha instanceof ErroDiligencias && falha.tipo === "sem_permissao"
          ? "Você não tem permissão para consultar este histórico."
          : "Não foi possível consultar os sinais históricos.",
      );
    });
  }, [escopo]);
  useEffect(() => {
    consultar();
    return () => controller.current?.abort();
  }, [consultar]);

  if (erro)
    return (
      <div className="space-y-2">
        <p role="alert">{erro}</p>
        <Button variant="outline" onClick={consultar}>
          Tentar novamente
        </Button>
      </div>
    );
  if (!resultado) return <p role="status">Consultando histórico…</p>;

  return (
    <>
      {resultado.status === "aguarda_origem" ? (
        <p>A origem normativa deste apontamento aguarda confirmação.</p>
      ) : resultado.sinais.length === 0 ? (
        <p>Nenhum sinal com origem comprovada foi localizado.</p>
      ) : (
        <ul className="space-y-2">
          {resultado.sinais.map((sinal) => (
            <li key={sinal.tipo + sinal.id} className="space-y-1 rounded-md border p-3">
              <h3 className="font-medium">{titulos[sinal.tipo]}</h3>
              <p className="text-sm">Pendente de revisão humana</p>
              {sinal.tipo === "mudanca_entendimento" && (
                <p className="text-sm">
                  Decisão anterior {decisoes[sinal.evidencias.decisao_anterior.tipo_desfecho]}.{" "}
                  Decisão atual {decisoes[sinal.evidencias.decisao_atual.tipo_desfecho]}.
                </p>
              )}
              <Link
                className="text-sm underline"
                to="/diligencias/$cicloId/apontamentos/$id"
                params={{ cicloId: sinal.id_ciclo, id: sinal.id }}
                search={{}}
              >
                Consultar apontamento anterior
              </Link>
              {resultado.pode_confirmar_origem && <Encaminhamento escopo={escopo} sinal={sinal} />}
            </li>
          ))}
        </ul>
      )}
      {resultado.pode_confirmar_origem && (
        <details className="space-y-2">
          <summary className="cursor-pointer text-sm font-medium">
            Vincular requisito versionado
          </summary>
          <ConfirmacaoOrigem escopo={escopo} aoConfirmar={consultar} />
        </details>
      )}
    </>
  );
}

function Encaminhamento({
  escopo,
  sinal,
}: {
  escopo: EscopoSinais;
  sinal: HistoricoSinais["sinais"][number];
}) {
  const [estado, setEstado] = useState<"disponivel" | "aguardando" | "enviado" | "erro">(
    "disponivel",
  );
  const atual = useRef<AbortController | null>(null);
  useEffect(() => () => atual.current?.abort(), []);
  function encaminhar() {
    if (estado === "aguardando" || estado === "enviado") return;
    const controller = new AbortController();
    atual.current = controller;
    setEstado("aguardando");
    void encaminharSinalHistorico(escopo, sinal.id, sinal.tipo, controller.signal).then(
      () => {
        if (!controller.signal.aborted) setEstado("enviado");
      },
      () => {
        if (!controller.signal.aborted) setEstado("erro");
      },
    );
  }
  return (
    <div className="space-y-1">
      {estado === "enviado" ? (
        <p role="status" className="text-sm">
          Proposta encaminhada para revisão humana.
        </p>
      ) : (
        <Button variant="outline" onClick={encaminhar} disabled={estado === "aguardando"}>
          Encaminhar para revisão
        </Button>
      )}
      {estado === "erro" && <p role="alert">Não foi possível encaminhar este sinal.</p>}
    </div>
  );
}

function ConfirmacaoOrigem({
  escopo,
  aoConfirmar,
}: {
  escopo: EscopoSinais;
  aoConfirmar: () => void;
}) {
  const id = useId();
  const [requisito, setRequisito] = useState("");
  const [fundamento, setFundamento] = useState("");
  const [inicio, setInicio] = useState<number | null>(null);
  const [opcoes, setOpcoes] = useState<Awaited<ReturnType<typeof listarOrigensHistoricas>>>();
  const [erro, setErro] = useState<string>();
  const [gravando, setGravando] = useState(false);
  const gravacao = useRef<AbortController | null>(null);

  useEffect(() => () => gravacao.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    if (inicio === null) return;
    void listarOrigensHistoricas(escopo, inicio, controller.signal).then(setOpcoes, () => {
      if (!controller.signal.aborted) setErro("Não foi possível consultar os requisitos.");
    });
    return () => controller.abort();
  }, [escopo, inicio]);

  function paginar(novoInicio: number) {
    setOpcoes(undefined);
    setRequisito("");
    setErro(undefined);
    setInicio(novoInicio);
  }
  function confirmar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!opcoes?.itens.some((r) => r.id === requisito) || !fundamento.trim() || gravando) return;
    const controller = new AbortController();
    gravacao.current = controller;
    setGravando(true);
    setErro(undefined);
    void confirmarOrigemHistorica(escopo, requisito, fundamento, controller.signal)
      .then(() => {
        setFundamento("");
        aoConfirmar();
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setErro("Não foi possível confirmar a origem. Confira o parecer e o requisito.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setGravando(false);
      });
  }
  return (
    <form onSubmit={confirmar} className="space-y-2 pt-2">
      {inicio === null ? (
        <Button type="button" variant="outline" onClick={() => paginar(0)}>
          Carregar requisitos
        </Button>
      ) : opcoes ? (
        <>
          <label className="block text-sm" htmlFor={id + "-origem"}>
            Requisito versionado
          </label>
          <select
            className="w-full rounded-md border bg-background p-2"
            id={id + "-origem"}
            required
            value={requisito}
            onChange={(event) => setRequisito(event.target.value)}
          >
            <option value="">Selecione o requisito</option>
            {opcoes.itens.map((r) => (
              <option key={r.id} value={r.id}>
                {r.codigo ? r.codigo + " · " : ""}
                {r.descricao}
              </option>
            ))}
          </select>
          {opcoes.itens.length === 0 && <p>Nenhum requisito versionado nesta página.</p>}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={inicio === 0 || gravando}
              onClick={() => paginar(inicio - REQUISITOS_POR_PAGINA)}
            >
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!opcoes.temProxima || gravando}
              onClick={() => paginar(inicio + REQUISITOS_POR_PAGINA)}
            >
              Próxima
            </Button>
          </div>
          <label className="block text-sm" htmlFor={id + "-fundamento"}>
            Fundamento da origem
          </label>
          <textarea
            className="w-full rounded-md border bg-background p-2"
            id={id + "-fundamento"}
            required
            value={fundamento}
            maxLength={2000}
            onChange={(event) => setFundamento(event.target.value)}
          />
          <Button type="submit" disabled={!requisito || !fundamento.trim() || gravando}>
            Confirmar origem
          </Button>
        </>
      ) : !erro ? (
        <p role="status">Consultando requisitos…</p>
      ) : (
        <Button type="button" variant="outline" onClick={() => setInicio(null)}>
          Tentar novamente
        </Button>
      )}
      {erro && <p role="alert">{erro}</p>}
    </form>
  );
}
