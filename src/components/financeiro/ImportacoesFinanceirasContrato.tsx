import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { uuidCanonico, uuidValido } from "@/lib/contratos/contratoDetalheDados";
import { ErroFinanceiro } from "@/lib/financeiro/dashboardFinanceiroDados";
import {
  estadosImportacao,
  listarImportacoesFinanceiras,
} from "@/lib/financeiro/importacoesFinanceirasDados";
import {
  EVENTO_ORGANIZACAO_ALTERADA,
  obterPreferenciaOrganizacao,
} from "@/lib/organizacao/preferenciaOrganizacao";

type Estado = keyof typeof estadosImportacao;
type Resultado =
  | { dados: Awaited<ReturnType<typeof listarImportacoesFinanceiras>> }
  | { erro: "negado" | "consulta" };

const dataHora = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function ImportacoesFinanceirasContrato({ id }: { id: string }) {
  const contrato = uuidCanonico(id);
  const [filtro, setFiltro] = useState<Estado | "">("");
  const [pagina, setPagina] = useState(0);
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState<Resultado>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    function revalidar() {
      controller.abort();
      setResultado(undefined);
      setPagina(0);
      setTentativa((n) => n + 1);
    }
    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_IN" || evento === "SIGNED_OUT" || evento === "USER_UPDATED") {
        revalidar();
      }
    });
    window.addEventListener(EVENTO_ORGANIZACAO_ALTERADA, revalidar);

    void (async () => {
      try {
        const sessao = await supabase.auth.getUser();
        signal.throwIfAborted();
        const usuario = sessao.data.user?.id;
        if (!usuario || sessao.error) throw new ErroFinanceiro("negado");
        const org = obterPreferenciaOrganizacao(usuario);
        if (!org || !uuidValido(org)) throw new ErroFinanceiro("negado");
        const dados = await listarImportacoesFinanceiras(
          { id: contrato, org: uuidCanonico(org) },
          pagina,
          filtro,
          signal,
        );
        if (!signal.aborted && obterPreferenciaOrganizacao(usuario) === org) {
          setResultado({ dados });
        }
      } catch (erro) {
        if (signal.aborted) return;
        const negado = erro instanceof ErroFinanceiro && erro.tipo === "negado";
        setResultado({ erro: negado ? "negado" : "consulta" });
      }
    })();

    return () => {
      controller.abort();
      data.subscription.unsubscribe();
      window.removeEventListener(EVENTO_ORGANIZACAO_ALTERADA, revalidar);
    };
  }, [contrato, filtro, pagina, tentativa]);

  function atualizar() {
    setResultado(undefined);
    setTentativa((n) => n + 1);
  }

  const dados = resultado && "dados" in resultado ? resultado.dados : undefined;
  const falha = resultado && "erro" in resultado ? resultado.erro : undefined;

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <Button asChild variant="ghost" className="min-h-11">
        <Link to="/contratos/$id/financeiro" params={{ id: contrato }}>
          Voltar ao financeiro
        </Link>
      </Button>
      <h1 className="text-2xl font-semibold">Importações financeiras</h1>

      {(dados || !resultado) && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 font-medium">
            Situação
            <select
              className="min-h-11 rounded-md border border-input bg-background px-3 text-sm"
              value={filtro}
              onChange={(event) => {
                const selecionado = event.target.value;
                const estado = Object.keys(estadosImportacao).find(
                  (chave) => chave === selecionado,
                );
                setResultado(undefined);
                setPagina(0);
                setFiltro((estado ?? "") as Estado | "");
              }}
            >
              <option value="">Todas</option>
              {Object.entries(estadosImportacao).map(([chave, rotulo]) => (
                <option key={chave} value={chave}>
                  {rotulo}
                </option>
              ))}
            </select>
          </label>
          <Button type="button" variant="outline" onClick={atualizar} disabled={!resultado}>
            Atualizar lista
          </Button>
        </div>
      )}

      <section
        className="space-y-3 rounded-lg border border-border bg-card p-4"
        aria-busy={!resultado}
      >
        {!resultado && <p role="status">Carregando importações…</p>}
        {falha && (
          <div className="space-y-3">
            <p role="alert">
              {falha === "negado"
                ? "Você não possui acesso às importações financeiras deste contrato."
                : "Não foi possível consultar as importações financeiras."}
            </p>
            {falha === "consulta" && <Button onClick={atualizar}>Tentar novamente</Button>}
          </div>
        )}
        {dados?.itens.length === 0 && <p role="status">Nenhuma importação encontrada.</p>}
        {dados && dados.itens.length > 0 && (
          <ul className="divide-y divide-border" aria-label="Importações do contrato">
            {dados.itens.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{estadosImportacao[item.status]}</p>
                  <time dateTime={item.criado_em}>{dataHora.format(new Date(item.criado_em))}</time>
                </div>
                <dl className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <dt>Registros</dt>
                    <dd>{item.total_registros}</dd>
                  </div>
                  <div>
                    <dt>Importados</dt>
                    <dd>{item.total_importado}</dd>
                  </div>
                  <div>
                    <dt>Rejeitados</dt>
                    <dd>{item.total_rejeitado}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
        {dados && (pagina > 0 || dados.temProxima) && (
          <nav className="flex flex-wrap items-center gap-3" aria-label="Páginas de importações">
            <Button
              variant="outline"
              disabled={pagina === 0}
              onClick={() => {
                setResultado(undefined);
                setPagina(pagina - 1);
              }}
            >
              Anterior
            </Button>
            <p role="status">Página {pagina + 1}</p>
            <Button
              variant="outline"
              disabled={!dados.temProxima}
              onClick={() => {
                setResultado(undefined);
                setPagina(pagina + 1);
              }}
            >
              Próxima
            </Button>
          </nav>
        )}
      </section>
    </main>
  );
}
