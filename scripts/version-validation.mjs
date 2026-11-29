import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { P0 } from "./p0-version-order-gate.mjs";

const recordPath = /^docs\/frontend\/homologacoes\/(V[1-5])\.json$/;
const repositories = {
  frontend: "contaos999999/contaos-hml-control",
  backend: "contaos999999/develop",
};
const groups = ["funcional", "interna", "cumulativa"];
const sha = (value) => typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
const id = (value) => Number.isSafeInteger(value) && value > 0;
const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
const strings = (values) => Array.isArray(values) && values.every(nonempty);
const covers = (actual, required) =>
  Array.isArray(actual) &&
  new Set(actual).size === required.length &&
  actual.length === required.length &&
  required.every((item) => actual.includes(item));

export async function verifyVersion(record, version, catalog, get) {
  const block = catalog.blocos?.find((item) => item.versao === version);
  const regulars =
    version === "V1"
      ? [...catalog.baseline.regular_ids_historicos_00_42, ...block.regular_ids]
      : block?.regular_ids;
  if (
    !block ||
    record?.schema !== "contaos.homologacao.v1" ||
    record.versao !== version ||
    record.status !== "PASS" ||
    !nonempty(record.escopo) ||
    record.integracao !== "MERGED" ||
    !covers(record.regulares, regulars) ||
    !covers(record.atomicos, ["000", ...block.atomic_ids]) ||
    !strings(record.pendencias) ||
    !strings(record.limitacoes)
  ) {
    throw new Error(
      "Registro de homologação inválido ou com escopo obrigatório incompleto: " + version,
    );
  }
  for (const group of groups) {
    if (!strings(record.cenarios?.[group]) || record.cenarios[group].length === 0) {
      throw new Error("Cobertura de cenários ausente: " + group);
    }
  }
  await Promise.all(
    Object.keys(repositories).map(async (name) => {
      const proof = record.repositorios?.[name];
      if (
        !sha(proof?.head) ||
        !id(proof.pr) ||
        !id(proof.revisao) ||
        !Array.isArray(proof.execucoes) ||
        !proof.execucoes.length ||
        !proof.execucoes.every(id) ||
        new Set(proof.execucoes).size !== proof.execucoes.length
      ) {
        throw new Error("Identificação de integração ou revisão incompleta: " + name);
      }
      const repo = repositories[name];
      const [pr, review, ...runs] = await Promise.all([
        get(name, "/pulls/" + proof.pr),
        get(name, "/pulls/" + proof.pr + "/reviews/" + proof.revisao),
        ...proof.execucoes.map((run) => get(name, "/actions/runs/" + run)),
      ]);
      if (
        !pr.merged ||
        pr.base?.ref !== "main" ||
        pr.base.repo?.full_name !== repo ||
        pr.merge_commit_sha !== proof.head ||
        !sha(pr.head?.sha) ||
        review.user?.login?.toLowerCase() !== "edivan5002" ||
        review.state !== "APPROVED" ||
        pr.user?.login?.toLowerCase() === "edivan5002" ||
        review.commit_id !== pr.head.sha
      ) {
        throw new Error("Merge protegido ou revisão assistida inválida: " + name);
      }
      if (
        runs.some(
          (run) =>
            run.repository?.full_name !== repo ||
            run.head_sha !== proof.head ||
            run.head_branch !== "main" ||
            run.event !== "push" ||
            run.conclusion !== "success",
        )
      ) {
        throw new Error("Execução sem vínculo comprovado ao HEAD homologado: " + name);
      }
      const mandatory =
        name === "frontend"
          ? ".github/workflows/contaos-frontend-zero-drift.yml"
          : ".github/workflows/zero-drift.yml";
      if (!runs.some((run) => run.path === mandatory)) {
        throw new Error("Verificação principal ausente da homologação: " + name);
      }
    }),
  );
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
async function get(name, path) {
  const headers = { Accept: "application/vnd.github+json" };
  if (name === "frontend" && process.env.GITHUB_TOKEN) {
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  }
  const response = await fetch("https://api.github.com/repos/" + repositories[name] + path, {
    headers,
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Consulta à evidência nativa falhou, HTTP " + response.status);
  return response.json();
}

async function main() {
  const head = git("rev-parse", "HEAD");
  const base =
    process.env.FRONTEND_DIFF_BASE && !/^0+$/.test(process.env.FRONTEND_DIFF_BASE)
      ? process.env.FRONTEND_DIFF_BASE
      : git("rev-parse", "HEAD^");
  const changed = git("diff", "--name-only", "--no-renames", base, head);
  const records = changed.split("\n").filter((path) => recordPath.test(path));
  if (!records.length) return;
  const catalog = JSON.parse(git("show", base + ":" + P0));
  for (const path of records) {
    const [, version] = recordPath.exec(path);
    const record = JSON.parse(readFileSync(path, "utf8"));
    await verifyVersion(record, version, catalog, get);
    console.log("Homologação consolidada verificada no GitHub: " + version);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
