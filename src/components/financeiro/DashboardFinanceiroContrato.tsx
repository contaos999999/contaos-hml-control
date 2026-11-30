import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { formatarDataBr, uuidCanonico, uuidValido } from "@/lib/contratos/contratoDetalheDados";
import { EVENTO_ORGANIZACAO_ALTERADA, obterPreferenciaOrganizacao } from "@/lib/organizacao/preferenciaOrganizacao";
import { obterDashboardFinanceiro, reaisExatos, mesFinanceiro, ErroFinanceiro, type DashboardFinanceiro } from "@/lib/financeiro/dashboardFinanceiroDados";

const status: Record<string, string> = {
  prevista: "Prevista", em_aprovacao: "Em aprovação", registrada: "Registrada", paga: "Paga",
  conciliada: "Conciliada", cancelada: "Cancelada", pendente: "Pendente", processando: "Processando",
  com_diferenca: "Com diferença", concluida: "Concluída", falhou: "Falhou",
  baixa: "Baixa", media: "Média", alta: "Alta", critica: "Crítica",
};
const mensagens = {
  periodo: "Informe um período válido de até 366 dias.",
  negado: "Você não possui acesso aos dados financeiros deste contrato.",
  erro: "Não foi possível consultar os dados financeiros.",
};
const cartao = "space-y-3 rounded-lg border border-border bg-card p-4 sm:p-5";
type Resultado = { dados: DashboardFinanceiro } | { erro: keyof typeof mensagens };

export function DashboardFinanceiroContrato({ id }: { id: string }) {
  const contrato = uuidCanonico(id);
  const [periodo, setPeriodo] = useState(mesFinanceiro);
  const [filtro, setFiltro] = useState(periodo);
  const [tentativa, setTentativa] = useState(0);
  const [resposta, setResposta] = useState<Resultado>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    function revalidar() {
      controller.abort();
      setResposta(undefined);
      setTentativa((n) => n + 1);
    }
    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (evento !== "INITIAL_SESSION") revalidar();
    });
    window.addEventListener(EVENTO_ORGANIZACAO_ALTERADA, revalidar);
    void (async () => {
      try {
        const sessao = await supabase.auth.getUser();
        signal.throwIfAborted();
        if (sessao.error || !sessao.data.user) throw new ErroFinanceiro("negado");
        const usuario = sessao.data.user.id;
        const org = obterPreferenciaOrganizacao(usuario);
        if (!org || !uuidValido(org)) throw new ErroFinanceiro("negado");
        const dados = await obterDashboardFinanceiro({ ...periodo, id: contrato, org: uuidCanonico(org) }, signal);
        if (!signal.aborted && obterPreferenciaOrganizacao(usuario) === org) setResposta({ dados });
      } catch (erro) {
        if (!signal.aborted) setResposta({ erro: erro instanceof ErroFinanceiro ? erro.tipo : "erro" });
      }
    })();
    return () => {
      controller.abort();
      data.subscription.unsubscribe();
      window.removeEventListener(EVENTO_ORGANIZACAO_ALTERADA, revalidar);
    };
  }, [contrato, periodo, tentativa]);

  function consultar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setResposta(undefined);
    setPeriodo({ ...filtro });
  }

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <Button asChild variant="ghost" className="min-h-11">
        <Link to="/contratos/$id" params={{ id: contrato }}>Voltar ao contrato</Link>
      </Button>
      <h1 className="text-2xl font-semibold">Dashboard financeiro</h1>
      <form className="flex flex-wrap items-end gap-3" onSubmit={consultar}>
        <label className="space-y-1">Data inicial
          <Input type="date" required value={filtro.inicio} onChange={(e) => setFiltro({ ...filtro, inicio: e.target.value })} />
        </label>
        <label className="space-y-1">Data final
          <Input type="date" required value={filtro.fim} onChange={(e) => setFiltro({ ...filtro, fim: e.target.value })} />
        </label>
        <Button type="submit" className="min-h-11">Consultar período</Button>
      </form>
      {!resposta ? <p role="status">Carregando dados financeiros…</p> : "erro" in resposta ? (
        <div className={cartao}>
          <p role="alert">{mensagens[resposta.erro]}</p>
          {resposta.erro === "erro" && <Button variant="outline" onClick={() => {
            setResposta(undefined);
            setTentativa((n) => n + 1);
          }}>Tentar novamente</Button>}
        </div>
      ) : <Resumo dados={resposta.dados} />}
    </main>
  );
}

function Resumo({ dados }: { dados: DashboardFinanceiro }) {
  return (
    <>
      <section className={cartao}>
        <h2 className="text-lg font-semibold">Movimentações do período</h2>
        <p>{dados.quantidade_movimentos} registros</p>
        {dados.quantidade_movimentos === 0 && <p>Nenhuma movimentação registrada no período.</p>}
        {dados.totais_por_tipo.length > 0 && <dl className="grid gap-2 sm:grid-cols-2">
          {dados.totais_por_tipo.map((t) => <div key={t.tipo} className="min-w-0 rounded-md border p-3">
            <dt className="break-words">{t.tipo} · {t.quantidade} registros não cancelados</dt>
            <dd className="break-words font-medium">{reaisExatos(t.total_registrado)}</dd>
          </div>)}
        </dl>}
        {dados.ultimos_movimentos.length > 0 && <ul className="divide-y">
          {dados.ultimos_movimentos.map((m) => <li key={m.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
            <div className="min-w-0 break-words">
              <p className="font-medium">{m.descricao}</p>
              <p>{formatarDataBr(m.data)} · {status[m.status_fluxo] ?? m.status_fluxo}</p>
            </div>
            <p className="break-words">{reaisExatos(m.valor)}</p>
          </li>)}
        </ul>}
      </section>
      <section className={cartao}>
        <h2 className="text-lg font-semibold">Conciliações do período</h2>
        {dados.conciliacoes.length === 0 ? <p>Nenhuma conciliação registrada no período.</p> : <ul className="space-y-2">
          {dados.conciliacoes.map((c) => <li key={c.id} className="break-words text-sm">
            {formatarDataBr(c.periodo)} · {c.tipo} · {status[c.status] ?? c.status} · Diferença {reaisExatos(c.diferenca)}
          </li>)}
        </ul>}
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <section className={cartao}>
          <h2 className="text-lg font-semibold">Alertas em aberto no contrato</h2>
          {dados.alertas_em_aberto.length === 0 ? <p>Nenhum alerta em aberto.</p> : <ul>
            {dados.alertas_em_aberto.map((a) => <li key={a.severidade}>{status[a.severidade] ?? a.severidade} · {a.quantidade}</li>)}
          </ul>}
        </section>
        <section className={cartao}>
          <h2 className="text-lg font-semibold">Importações recentes do contrato</h2>
          <Button asChild variant="outline">
            <Link to="/contratos/$id/financeiro/importacoes" params={{ id: dados.id_contrato }}>
              Ver todas as importações
            </Link>
          </Button>
          {dados.importacoes_recentes.length === 0 ? <p>Nenhuma importação registrada.</p> : <ul>
            {dados.importacoes_recentes.map((i) => <li key={i.id} className="text-sm">
              {status[i.status] ?? i.status} · {i.total_importado} importados · {i.total_rejeitado} rejeitados
            </li>)}
          </ul>}
        </section>
      </div>
    </>
  );
}
