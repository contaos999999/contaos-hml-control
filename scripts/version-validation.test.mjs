import assert from "node:assert/strict";
import test from "node:test";
import { verifyVersion } from "./version-validation.mjs";

const head = "a".repeat(40);
const reviewHead = "b".repeat(40);
const proof = { head, pr: 12, revisao: 345, execucoes: [678] };
const catalog = { blocos: [{ versao: "V2", regular_ids: ["77"], atomic_ids: ["043"] }] };
const record = {
  schema: "contaos.homologacao.v1",
  versao: "V2",
  status: "PASS",
  escopo: "V2 completa",
  integracao: "MERGED",
  regulares: ["77"],
  atomicos: ["000", "043"],
  pendencias: [],
  limitacoes: [],
  cenarios: { funcional: ["desfecho"], interna: ["protocolo"], cumulativa: ["documento legado"] },
  repositorios: { backend: proof, frontend: proof },
};
function response(name, path) {
  const frontend = name === "frontend";
  const repo = "contaos999999/" + (frontend ? "contaos-hml-control" : "develop");
  if (path.includes("/reviews/"))
    return { user: { login: "Edivan5002" }, state: "APPROVED", commit_id: reviewHead };
  if (path.startsWith("/pulls/"))
    return {
      merged: true,
      head: { sha: reviewHead },
      base: { ref: "main", repo: { full_name: repo } },
      merge_commit_sha: head,
      user: { login: "contaos9999" },
    };
  return {
    repository: { full_name: repo },
    head_sha: head,
    head_branch: "main",
    event: "push",
    conclusion: "success",
    path: frontend
      ? ".github/workflows/contaos-frontend-zero-drift.yml"
      : ".github/workflows/zero-drift.yml",
  };
}

test("homologação única consulta revisão e CI reais para os dois HEADs", async () => {
  await assert.doesNotReject(verifyVersion(record, "V2", catalog, response));
});

test("veta requisito obrigatório faltante ou uma modalidade de integração vazia", async () => {
  await assert.rejects(
    verifyVersion({ ...record, atomicos: ["000"] }, "V2", catalog, response),
    /incompleto/,
  );
  await assert.rejects(
    verifyVersion(
      { ...record, cenarios: { ...record.cenarios, cumulativa: [] } },
      "V2",
      catalog,
      response,
    ),
    /cumulativa/,
  );
});

test("veta revisão de outro HEAD e CI que não concluiu com sucesso", async () => {
  await assert.rejects(
    verifyVersion(record, "V2", catalog, (name, path) => {
      const result = response(name, path);
      return path.includes("/reviews/") ? { ...result, commit_id: head } : result;
    }),
    /revisão assistida/,
  );
  await assert.rejects(
    verifyVersion(record, "V2", catalog, (name, path) => {
      const result = response(name, path);
      return path.includes("/actions/") ? { ...result, conclusion: "skipped" } : result;
    }),
    /HEAD homologado/,
  );
});
