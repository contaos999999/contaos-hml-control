import { verifyMergeGroup as verifyDomainGroup, resolveEventContext as resolveDomainContext } from "./ci/merge-group-context.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { validateRcaImpact, verifyRcaOperational, runCase, parseFullDiffNameStatus, uniquePrAssociation, safeTreeEntry, resolvePrContext, verifyRawFullDiffModes, classifyProtectedPush,
  assertImmutableP0Governance, IMMUTABLE_P0_690_MANIFEST, readP0690ProtectedSources,
  ASSISTANT_PREAUDIT_MARKER, ASSISTANT_PREAUDIT_CRITERIA,
  PRECERT_REQUIRED_CHECKS, ADVERSARIAL_V2_LENSES, ADVERSARIAL_V2_STEP_NAMES,
  ADVERSARIAL_V2_CHECK_NAME, ADVERSARIAL_V2_CAUSAL_CASES, classifyGithubReadError, validateAssistantPrecertRelease,
  parseAssistantPreaudit, verifyAssistantPrecertInGithub,
  createSemanticGithubEvidenceProvider, semanticClaimSha256,
  auditFullProtocolCoverage, auditNormativeSemanticCompleteness, PROTECTED_SEMANTIC_SOURCES, inventoryProtectedSemanticLines, analyzeSemanticCorpusForReview, assembleSemanticContradictionDossier, writeSemanticDossierJsonl, validatePrioritySemanticDisputes, executePriorityCausalCounterproofs, materialReviewOfReverseGaps, executeSemanticCorpusIntegrityMutants, P0_REVERSE_GAP_REVIEWS, P0_PRIORITY_CAUSAL_MODELS, P0_PRIORITY_CAUSAL_PROBES, analyzePrioritySemanticProposals, P0_PRIORITY_SEMANTIC_PROPOSALS, P0_SEMANTIC_PRIORITY_DISPUTES, verifySemanticSourceClaims, inventorySemanticSentenceCandidates, buildSevenAxisSemanticBacklog, auditSemanticReverseCoverage, assessSemanticPreauditGate, assessSemanticCompletenessGate, validateSevenAxisSemanticBacklog, attestFullProtocolExecutions, parseFullProtocolSuiteResult, attestProtectedNormativeSources, verifyPrecertRunOrigin, classifyPrecertReadiness } from "./p0-rca-impact-gate.mjs";


test("P0 FULL_PROTOCOL PIN PREFLIGHT must detect actual source drift without disabling freeze",()=>{
  const protocol=readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8");
  const suites={python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
    rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
    queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")};
  const ok=verifyFullProtocolSourcePins({protocol,tests:suites});
  assert.equal(ok.verdict,"PIN_MATCH",JSON.stringify(ok.issues));
  assert.equal(ok.release,"NO_GO","pin match never certifies semantics or activation");
  assert.equal(Object.keys(ok.pins).length,4);
  assert.ok(Object.values(ok.pins).every(row=>row.matches));
  for(const mutant of [
    {protocol:protocol+"\\nSynthetic unreviewed new clause"},
    {tests:{...suites,rca:suites.rca.replace("P0 CRYPTO SNAPSHOT","P0 FAKE SNAPSHOT")}},
    {tests:{...suites,python:suites.python+"\\n# injected"}},
    {tests:{...suites,queue:suites.queue+"\\n# injected"}},
  ]){
    const negative=verifyFullProtocolSourcePins({
      protocol:mutant.protocol??protocol,tests:mutant.tests??suites});
    assert.equal(negative.verdict,"PIN_DRIFT");
    assert.equal(negative.release,"NO_GO");
    assert.ok(negative.issues.length>=1);
  }
});

const REPORT = "docs/frontend/rca/P0_RCA_ATIVO.json";
const V2 = "src/components/v2/Apontamentos.tsx";
const V1 = "src/components/v1/Competencias.tsx";
const V1_SCOPE = "docs/frontend/rca/P0_ESCOPO_V1_ATIVO.json";
const proofBytes = Buffer.from("preflight verificavel");
const proofHash = createHash("sha256").update(proofBytes).digest("hex");
const SHA = "a".repeat(40);
const BACKEND = "b".repeat(40);

import { resolveFullProtocolAuditHead, verifyFullProtocolSourcePins } from "./p0-rca-impact-gate.mjs";

test("P0 FULL_PROTOCOL manual workflow_dispatch verifies branch SHA without HEAD^2",()=>{
  const good={event:"workflow_dispatch",
    ref:"refs/heads/build/p0-abs-fiscal-universal",
    githubSha:SHA,checkoutSha:SHA,declaredHead:SHA};
  assert.equal(resolveFullProtocolAuditHead(good),SHA);
  for(const broken of [
    {ref:"refs/heads/main"},{githubSha:BACKEND},
    {checkoutSha:BACKEND},{declaredHead:BACKEND},
    {githubSha:""},{declaredHead:"invalid"},
  ]) assert.throws(()=>resolveFullProtocolAuditHead({...good,...broken}),
    /full protocol:/);
});

test("P0 FULL_PROTOCOL PR merge checkout keeps authenticated second-parent check",()=>{
  const merge={event:"pull_request",checkoutSha:SHA,
    declaredHead:BACKEND,mergeSecondParent:BACKEND};
  assert.equal(resolveFullProtocolAuditHead(merge),BACKEND);
  assert.equal(resolveFullProtocolAuditHead({
    event:"pull_request_review",checkoutSha:SHA,mergeSecondParent:BACKEND}),BACKEND);
  assert.throws(()=>resolveFullProtocolAuditHead({...merge,
    declaredHead:"c".repeat(40)}),/checkout\/PR head mismatch/);
  assert.throws(()=>resolveFullProtocolAuditHead({...merge,
    mergeSecondParent:null}),/checkout\/PR head mismatch/);
  assert.throws(()=>resolveFullProtocolAuditHead({...merge,
    event:"push"}),/unsupported GitHub event/);
  // A directly checked-out PR head remains legitimate only if explicitly bound.
  assert.equal(resolveFullProtocolAuditHead({
    event:"pull_request_review",checkoutSha:SHA,declaredHead:SHA}),SHA);
});

const ci = "https://github.com/contaos999999/contaos-hml-control/actions/runs/123";
const ref = (id) => ({
  id,
  runner: "node",
  arquivo: "scripts/p0-rca-impact-gate.test.mjs",
  caso: "caso real " + id,
});
const red = () => ({ ...ref("RED-V2"), run_url: ci, run_sha: SHA });
const fixture = () => ({
  schema: "contaos.p0.rca-report.v2",
  versao: "V2",
  prompt_id: "44",
  baseline: { frontend_sha: SHA, backend_sha: BACKEND },
  escopo: [{ arquivo: V2, versao: "V2", justificativa: "apontamentos da V2" }],
  itens: [
    {
      id: "RCA-V2-001",
      tipo: "CORRECAO",
      reproducao: {
        confirmada: true,
        sintoma: "perda de relação com competência",
        esperado: "referência íntegra",
        observado: "referência inválida",
        evidencia: "RED-V2",
      },
      causa: {
        status: "CONFIRMADA",
        descricao: "consumer descarta contexto de competência",
        evidencias: ["trace comprovado"],
        hipoteses_descartadas: ["RPC testada e válida"],
      },
      impacto: {
        dependencias: ["V1 competência", "V2 diligência"],
        versoes_afetadas: ["V2", "V1"],
        riscos: [{ risco: "regressão V1", teste_preventivo: ref("P-1") }],
      },
      testes: {
        red: [red()],
        green: [ref("GREEN-V2")],
        negativos: [ref("NEG-V2")],
        regressao: [ref("REG-V1")],
      },
      solucao: {
        descricao: "ajustar origem no componente",
        rollback: "reverter alteração sem mutação de dados",
        arquivos: [V2],
      },
    },
  ],
});
const check = (report = fixture(), changed = [V2, REPORT], id = "44", allow = [], extras = {}) =>
  validateRcaImpact({
    planId: id,
    changed,
    report,
    reportExists: Boolean(report),
    legacyAllowlist: allow,
    expectedFrontendSha: SHA,
    expectedBackendSha: BACKEND,
    fileExists: () => true,
    readBytes: () => proofBytes,
    ...extras,
  });
const mustFail = (report, pattern, files = [V2, REPORT], id = "44", allow = []) =>
  assert.match(check(report, files, id, allow).errors.join(" "), pattern);

test("P0 RCA — código V2 sob PLAN 75 continua bloqueado mesmo em allowlist", () => {
  mustFail(null, /código de V2–V5 sob PLAN V1/, [V2], "75", [V2]);
});
test("P0 RCA — código genérico novo sob PLAN 75 não é presumido V1", () => {
  mustFail(null, /sem classificação/, ["src/components/Generic.tsx"], "75");
});
const v1Fixture = () => {
  const f = fixture();
  f.schema = "contaos.p0.v1-scope-proof.v2";
  f.versao = "V1";
  f.prompt_id = "75";
  f.escopo = [{ arquivo: V1, versao: "V1", justificativa: "cadastro V1 sob revisao RCA" }];
  f.itens[0].id = "RCA-V1-001";
  f.itens[0].solucao.arquivos = [V1];
  f.itens[0].impacto.versoes_afetadas = ["V1"];
  return f;
};
const v1Check = (doc = v1Fixture(), extra = {}) =>
  check(null, [V1, V1_SCOPE], "75", [V1], { v1Scope: doc, v1ScopeChanged: true, ...extra });

test("P0 RCA — arquivo V1 na allowlist sem RCA causal NÃO é liberado", () => {
  assert.match(check(null, [V1], "75", [V1]).errors.join(" "), /sem ficha RCA causal/);
});
test("P0 RCA — V1 com atestado legado de escopo/teste mas sem causa RED é FAIL", () => {
  const stale = {
    schema: "contaos.p0.v1-scope-proof.v1",
    prompt_id: "75",
    baseline_sha: SHA,
    arquivos: [{ arquivo: V1, versao: "V1", justificativa: "escopo V1" }],
    testes: [ref("V1-REG")],
  };
  assert.match(v1Check(stale).errors.join(" "), /schema, versão|ficha sem itens/);
});
test("P0 RCA — V1 com RCA v2, impacto, RED e casos executáveis passa estruturalmente", () => {
  assert.deepEqual(v1Check().errors, []);
});

const restrictedOptions = () => ({
  protectedAppRestrictions: { [V1]: 679 },
  prNumber: 679,
  governancePlan: { approved: true, pr_number: 679, files: [V1] },
});
test("P0 RCA R5: CLI usa mapa anterior apesar de removido no HEAD; PR e push identificados", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "rca-restricao-cli-"));
  t.after(() => {
    const rel = relative(resolve(tmpdir()), resolve(dir));
    assert.ok(rel && !rel.startsWith("..") && !isAbsolute(rel));
    rmSync(dir, { recursive: true, force: true });
  });
  const headPlan = { prompt_id: "75", arquivos_permitidos: [V1], arquivos_restritos_por_pr: {} };
  const previousPlan = { ...headPlan, arquivos_restritos_por_pr: { [V1]: 679 } };
  const doc = v1Fixture();
  // Somente fontes externas são simuladas; entrypoint, identificação da PR,
  // leitura HEAD/base e validação da autorização são os do guard real.
  const fixture = { headPlan, previousPlan, doc, V1, V1_SCOPE, SHA, BACKEND };
  const preload = join(dir, "offline.cjs");
  writeFileSync(
    preload,
    `
const f=${JSON.stringify(fixture)};
const fs=require('node:fs'),cp=require('node:child_process');
const read=fs.readFileSync,exists=fs.existsSync;
fs.readFileSync=function(p,...a){
 if(String(p)==='docs/frontend/planos/PLANO_ATIVO.json')return JSON.stringify(f.headPlan);
 if(String(p)===f.V1_SCOPE)return JSON.stringify(f.doc);
 return read.call(this,p,...a);
};
fs.existsSync=function(p){if(String(p)===f.V1_SCOPE)return true;return exists.call(this,p);};
cp.execFileSync=function(cmd,a){
 if(cmd!=='git')throw Error('Comando externo proibido no fixture');
 if(a[0]==='show')return JSON.stringify(a[1].endsWith(':docs/frontend/planos/PLANO_ATIVO.json')?
   f.previousPlan:{approved:true,pr_number:Number(process.env.FIXTURE_PR),files:[f.V1]});
 if(a[0]==='rev-parse')return [f.SHA,'HEAD^2','HEAD^'].includes(a[1])?f.SHA:'c'.repeat(40);
 if(a[0]==='rev-list')return 'c'.repeat(40)+' '+f.SHA+' '+'d'.repeat(40);
 if(a[0]==='merge-base')return a[1]==='--is-ancestor'?'':f.SHA;
 if(a[0]==='log')return 'Merge pull request #'+process.env.FIXTURE_PR+' from feature';
 if(a[0]==='diff')return a.includes('--name-only')?f.V1+'\\n'+f.V1_SCOPE:'';
 throw Error('Git inesperado: '+a.join(' '));
};
cp.spawnSync=function(){return {status:0,stdout:[...Object.values(f.doc.itens[0].testes).flat(),
 ...f.doc.itens[0].impacto.riscos.map(x=>x.teste_preventivo)]
 .map(x=>'# Subtest: '+x.caso+'\\nok 1 - '+x.caso).join('\\n')+'\\n# pass 1\\n# fail 0\\n'};};
global.fetch=async function(url){return {ok:true,
 json:async()=>url.endsWith('/develop/commits/main')?{sha:f.BACKEND}:
  url.endsWith('/pulls')?[{number:Number(process.env.FIXTURE_PR)}]:
  url.includes('/pulls/')?{number:Number(process.env.FIXTURE_PR),base:{ref:'main'},merged_at:'fixture',merge_commit_sha:'c'.repeat(40)}:
  url.includes('/jobs?')?{total_count:1,jobs:[{id:12,conclusion:'failure'}]}:
  {name:'ContaOS Frontend Zero-Drift',head_sha:f.SHA,conclusion:'failure'},
 text:async()=>'FAIL '+f.doc.itens[0].testes.red[0].caso};};
require('node:module').syncBuiltinESMExports();
`,
  );
  const eventPath = join(dir, "event.json");
  for (const [event, pr, expected] of [
    ["pull_request", 680, 1],
    ["pull_request", 679, 0],
    ["push", 679, 0],
  ]) {
    writeFileSync(eventPath, JSON.stringify({
      repository: { full_name: "contaos999999/contaos-hml-control" },
      ref: "refs/heads/main", before: SHA, after: "c".repeat(40),
      pull_request: { number: pr, base: {ref: "main", sha: SHA}, head: {sha: SHA} },
    }));
    const env = {
      ...process.env,
      FRONTEND_DIFF_BASE: SHA,
      GITHUB_EVENT_NAME: event,
      GITHUB_EVENT_PATH: eventPath,
      FIXTURE_PR: String(pr),
      GITHUB_TOKEN: "fake-test-only",
      CONTAOS_CANONICAL_READ_TOKEN: "fake-test-only",
    };
    delete env.NODE_TEST_CONTEXT;
    const result = spawnSync(
      process.execPath,
      ["--require", preload, fileURLToPath(new URL("./p0-rca-impact-gate.mjs", import.meta.url))],
      { encoding: "utf8", env },
    );
    assert.equal(result.status, expected, result.stdout + result.stderr);
    if (expected) assert.match(result.stderr, /arquivo restrito por PR/);
    else assert.match(result.stdout, /P0 RCA PASS V1/);
  }
});
test("P0 RCA R5: caminho restrito exige PR exata mesmo na allowlist geral", () => {
  for (const prNumber of [678, 680, null, undefined, "679", 0, -1, 679.5]) {
    const r = v1Check(v1Fixture(), { ...restrictedOptions(), prNumber });
    assert.match(r.errors.join(" "), /arquivo restrito por PR/, String(prNumber));
  }
});
test("P0 RCA R5: caminho restrito exige GOV protegido aprovado com caminho exato", () => {
  for (const governancePlan of [
    null,
    {},
    { approved: false, pr_number: 679, files: [V1] },
    { approved: true, pr_number: 680, files: [V1] },
    { approved: true, pr_number: 679, files: [] },
  ]) {
    assert.match(
      v1Check(v1Fixture(), { ...restrictedOptions(), governancePlan }).errors.join(" "),
      /arquivo restrito por PR/,
    );
  }
});
test("P0 RCA R5: mapa protegido malformado falha fechado", () => {
  for (const protectedAppRestrictions of [
    null,
    [],
    679,
    { [V1]: "679" },
    { [V1]: 0 },
    { [V1]: 679.5 },
    { "../src/x.tsx": 679 },
  ]) {
    assert.match(
      v1Check(v1Fixture(), { ...restrictedOptions(), protectedAppRestrictions }).errors.join(" "),
      /mapa restritivo/,
    );
  }
});
test("P0 RCA R5: permissão restrita não dispensa RCA e não libera caminho alheio", () => {
  const opts = restrictedOptions();
  assert.deepEqual(v1Check(v1Fixture(), opts).errors, []);
  assert.deepEqual(
    check(null, [V1, V1_SCOPE], "75", [], { ...opts, v1Scope: v1Fixture(), v1ScopeChanged: true })
      .errors,
    [],
  );
  assert.match(v1Check(null, opts).errors.join(" "), /ficha RCA/);
  assert.match(
    check(null, ["src/test/Outro.test.tsx"], "75", [], opts).errors.join(" "),
    /sem classificação/,
  );
  assert.deepEqual(v1Check().errors, []); // legado não restrito preservado
});
test("P0 RCA — V1 com causa apenas plausível falha", () => {
  const r = v1Fixture();
  r.itens[0].causa.status = "PLAUSIVEL";
  assert.match(v1Check(r).errors.join(" "), /causa raiz/);
});
test("P0 RCA — V1 sem RED ancestral ou execução real não certifica", async () => {
  const r = await live(v1Fixture(), { isAncestor: false });
  assert.match(r.errors.join(" "), /RED sem erro observado/);
});
test("P0 RCA — V1 com GREEN/NEG/REG sem execução real falha", async () => {
  const r = await live(v1Fixture(), { execute: false });
  assert.match(r.errors.join(" "), /não executado com PASS/);
});
test("P0 RCA — novo script sob PLAN 75 sem plano protegido deve falhar", () => {
  assert.match(
    check(null, ["scripts/guard-rules.mjs"], "75", []).errors.join(" "),
    /governança sem PLAN protegido/,
  );
});
test("P0 RCA — plano GOV aprovado pertence somente à PR e arquivos exatos", () => {
  const opts = {
    prNumber: 661,
    governancePlan: {
      approved: true,
      pr_number: 661,
      files: ["scripts/p0-evidence-live-gate.mjs"],
    },
  };
  assert.deepEqual(check(null, ["scripts/p0-evidence-live-gate.mjs"], "75", [], opts).errors, []);
  assert.match(
    check(null, ["scripts/guard-extra.mjs"], "75", [], opts).errors.join(" "),
    /governança sem PLAN protegido/,
  );
  assert.match(
    check(null, ["scripts/p0-evidence-live-gate.mjs"], "75", [], {
      ...opts,
      prNumber: 663,
    }).errors.join(" "),
    /governança sem PLAN protegido/,
  );
});
test("P0 RCA — V2 explícita dentro de arquivo V1 permitido não é isenta", () => {
  const attest = {
    ...v1Fixture(),
  };
  const x = check(null, [V1, V1_SCOPE], "75", [V1], {
    v1Scope: attest,
    v1ScopeChanged: true,
    addedLines: { [V1]: "// V2-DIL-001" },
  });
  assert.match(x.errors.join(" "), /introduz referências V2/);
});
test("P0 RCA — docs-only não invoca RCA nem bloqueia V1", () => {
  assert.deepEqual(check(null, ["docs/frontend/planos/PLAN.md"], "44").errors, []);
});
test("NR-005 parser NUL cobre lado anterior e novo da renomeação", () => {
  assert.deepEqual(parseFullDiffNameStatus("R100\0docs/a.md\0docs/b.md\0M\0scripts/x.mjs\0"),
    ["docs/a.md", "docs/b.md", "scripts/x.mjs"]);
});
test("NR-005 parser rejeita diff truncado antes de N/A", () => {
  assert.throws(() => parseFullDiffNameStatus("R100\0docs/a.md\0"), /diff truncado/);
});
test("NR-005 parser rejeita nome com quebra de linha", () => {
  assert.throws(() => parseFullDiffNameStatus("A\0docs/extra\nbad.md\0"), /caminho suspeito/);
});
test("NR-005 parser rejeita status não previsto", () => {
  assert.throws(() => parseFullDiffNameStatus("Z\0docs/a.md\0"), /tipo de diff/);
});
test("NR-005 push documental sem associacao de PR e FAIL", () => {
  assert.throws(() => uniquePrAssociation([]), /PR autenticada unica/);
});
test("NR-005 PR ambigua ou numero falsificado e FAIL", () => {
  assert.throws(() => uniquePrAssociation([{number:690},{number:691}]), /PR autenticada unica/);
  assert.throws(() => uniquePrAssociation([{number:"690"}]), /PR autenticada unica/);
  assert.equal(uniquePrAssociation([{number:690}]), 690);
});
test("NR-005 mudanca de modo T nao e omitida do diff", () => {
  assert.deepEqual(parseFullDiffNameStatus("T\0scripts/ci/m.js\0"), ["scripts/ci/m.js"]);
});
test("NR-005 symlink e gitlink proibidos no BUILD autorizado", () => {
  const p="scripts/ci/m.js",hash="a".repeat(40);
  assert.equal(safeTreeEntry("100644 blob "+hash+"\t"+p+"\0",p), true);
  assert.equal(safeTreeEntry("100755 blob "+hash+"\t"+p+"\0",p), true);
  assert.equal(safeTreeEntry("120000 blob "+hash+"\t"+p+"\0",p), false);
  assert.equal(safeTreeEntry("160000 commit "+hash+"\t"+p+"\0",p), false);
  assert.equal(safeTreeEntry("",p), true);
});
const files690 = [
  "docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md",
  "docs/frontend/governanca/MISSAO_ATIVA_4_1.json",
  "scripts/auditoria/mission-supervisor.py",
  "scripts/auditoria/test_mission_supervisor.py",
  ".github/workflows/contaos-auditoria-controller.yml",
  ".github/workflows/contaos-missao-auditoria.yml",
  "docs/frontend/ESTADO_E_RETOMADA_CONTAOS_4_1.md",
  ".github/workflows/contaos-frontend-zero-drift.yml",
  ".github/workflows/contaos-teste-c-independente.yml",
  ".github/workflows/p0-nr001-anti-recurrence.yml",
  "scripts/ci/merge-group-context.mjs",
  "scripts/ci/merge-group-context.test.mjs",
  "scripts/p0-rca-impact-gate.mjs",
  "scripts/p0-rca-impact-gate.test.mjs",
];
const manifest690 = () => ({
  schema: "contaos.p0.gov-plan.v1", approved: true, pr_number: 690, full_diff: true, files: [...files690],
});
const gov690 = (changed, extra = {}) => check(null, changed, "75", [], {
  prNumber: 690, governancePlan: manifest690(), fullDiffPaths: [...changed],
  ...extra,
});
test("NR-005 full_diff do BUILD #690 aceita somente os caminhos autorizados", () => {
  const r = gov690([files690[0], files690[2], files690[13]]);
  assert.deepEqual(r.errors, []);
  assert.equal(r.version, "P0_GOV_FULL_DIFF");
});
test("NR-005 documento extra com codigo permitido nao pode passar", () => {
  const r = gov690([files690[2], "docs/frontend/governanca/DOCUMENTO_EXTRA.md"]);
  assert.match(r.errors.join(" "), /fora da allowlist full_diff/);
});
test("NR-005 script adicional fora dos 14 caminhos sempre falha", () => {
  const r=gov690([files690[2], "scripts/auditoria/UNAPPROVED_NEW.py"]);
  assert.match(r.errors.join(" "), /fora da allowlist full_diff/);
});
test("NR-005 diff exclusivamente documental fora da allowlist nao recebe N/A", () => {
  const r = gov690([files690[0], "docs/frontend/planos/PLANO_EXTRA.md"]);
  assert.match(r.errors.join(" "), /fora da allowlist full_diff/);
});
test("NR-005 a PR #690 documental sem manifesto protegido falha", () => {
  const r = gov690([files690[0]], { governancePlan: null });
  assert.match(r.errors.join(" "), /manifesto full_diff protegido ausente/);
});
test("NR-005 manifesto de outra PR nao pode autorizar #690", () => {
  const bad = manifest690(); bad.pr_number = 691;
  assert.match(gov690([files690[0]], { governancePlan: bad }).errors.join(" "), /manifesto full_diff protegido/);
});
test("NR-005 manifesto sem 14 caminhos falha", () => {
  const bad = manifest690(); bad.files.pop();
  assert.match(gov690([files690[0]], { governancePlan: bad }).errors.join(" "), /14 caminhos/);
});
test("NR-005 caminho de origem de renomeacao tambem exige allowlist", () => {
  const r = gov690([files690[2]], {fullDiffPaths: ["scripts/auditoria/OLD.py", files690[2]]});
  assert.match(r.errors.join(" "), /fora da allowlist full_diff/);
});
test("NR-005 full_diff omitido e FAIL, nao N/A", () => {
  const r = gov690([files690[2]], { fullDiffPaths: null });
  assert.match(r.errors.join(" "), /full_diff de arquivos/);
});
test("NR-005 diff declarado incompleto nao pode passar", () => {
  const r = gov690([files690[0], files690[2]], {fullDiffPaths:[files690[0]]});
  assert.match(r.errors.join(" "), /full_diff incompleto/);
});
test("NR-005 manifestos duplicados nos caminhos nao passam", () => {
  const bad = manifest690(); bad.files[1] = bad.files[0];
  assert.match(gov690([files690[0]], { governancePlan: bad }).errors.join(" "), /manifesto full_diff protegido/);
});
test("NR-005 dispensa documental legitima fora do BUILD preservada", () => {
  const r = check(null, ["docs/frontend/planos/PLANO_COMUM.md"], "75", [], {
    prNumber: 692, governancePlan: null,
  });
  assert.deepEqual(r.errors, []);
  assert.equal(r.applicable, false);
});


/* P0-PRE-AUDIT: event-to-guard matrix, not merely validateRcaImpact mocks.
 * The webhook/API data are synthetic; this proves routing and fail-closed
 * logic, NOT that an external GitHub event/runner has been authenticated. */
const EVT_BASE = "c".repeat(40), EVT_HEAD = "d".repeat(40);
const PR_HEAD = "e".repeat(40), COMMON = "f".repeat(40);
const makeEvent = (kind, n = 701) => kind === "pull_request" ?
  { repository:{full_name:"contaos999999/contaos-hml-control"}, number:n,
    pull_request:{number:n, base:{ref:"main",sha:EVT_BASE}, head:{sha:PR_HEAD}} } :
  { repository:{full_name:"contaos999999/contaos-hml-control"},
    ref:"refs/heads/main", before:EVT_BASE, after:EVT_HEAD };
const fakeGit = (...args) => {
  if (args[0] === "rev-parse" && typeof args[1] === "string" &&
      (args[1].startsWith(EVT_HEAD + ":") || args[1].startsWith(PR_HEAD + ":")))
    return "4".repeat(40); // identical blob at the same audited path
  if (args[0] === "rev-parse") return ({
    HEAD:EVT_HEAD, [EVT_HEAD]:EVT_HEAD, [EVT_BASE]:EVT_BASE,
    [PR_HEAD]:PR_HEAD, [COMMON]:COMMON,
  })[args[1]] || args[1];
  if (args[0] === "merge-base") return COMMON;
  if (args[0] === "rev-list") return [EVT_HEAD,EVT_BASE,PR_HEAD].join(" ");
  if (args[0] === "show") return JSON.stringify(manifest690());
  throw new Error("unexpected git request " + args.join(" "));
};
const fakeEvent = async (kind, paths, number, extras={}) => {
  const payload = makeEvent(kind,number);
  const call = extras.apiGet || (async (path) => {
    if (path.endsWith("/pulls")) return [{number}];
    if (path.endsWith("/pulls/" + number))
      return {number, merged_at:"2026-11-21T00:00:00Z",
        base:{ref:"main"},merge_commit_sha:EVT_HEAD,head:{sha:PR_HEAD}};
    throw Error("unmocked API path " + path);
  });
  return resolvePrContext(kind, kind === "pull_request" ? COMMON : EVT_BASE,
    kind === "pull_request" ? PR_HEAD : "HEAD", paths, "fixture-only",
    EVT_BASE, {payload,gitFn:extras.gitFn || fakeGit,apiGet:call});
};
test("P0 PRE-AUDIT push squash documental comum preserva N/A", async () => {
  const paths=["docs/frontend/planos/PLANO_COMUM.md"];
  const result=await fakeEvent("push",paths,701,{
    gitFn:(...a)=>a[0] === "rev-list" ? EVT_HEAD+" "+EVT_BASE : fakeGit(...a),
  });
  assert.equal(result.number,701);
  assert.equal(result.ordinaryDocument,true);
  assert.deepEqual(check(null,paths,"75",[],{prNumber:701}).errors,[]);
});
test("P0 PRE-AUDIT push documental sem associação permanece N/A somente fora BUILD", async () => {
  const paths=["docs/frontend/planos/DOC_COMUM.md"];
  const result=await fakeEvent("push",paths,701,{
    apiGet:async(p)=>p.endsWith("/pulls")?[]:null,
  });
  assert.equal(result.number,null);
  assert.deepEqual(check(null,paths,"75",[],{prNumber:null}).errors,[]);
});
test("P0 PRE-AUDIT push da #690 com merge MERGE e manifesto protegido: PASS", async () => {
  const paths=[files690[0],files690[2]];
  const result=await fakeEvent("push",paths,690);
  assert.equal(result.number,690);
  assert.equal(result.manifestBase,EVT_BASE);
  assert.deepEqual(check(null,paths,"75",[],{
    prNumber:result.number,governancePlan:manifest690(),fullDiffPaths:paths,
  }).errors,[]);
});
test("NR-005 #690 same paths but different integrated blob must FAIL", async () => {
  await assert.rejects(()=>fakeEvent("push",[files690[0]],690,{
    gitFn:(...args) => args[0] === "rev-parse" && args[1] === EVT_HEAD + ":" + files690[0]
      ? "9".repeat(40) : fakeGit(...args),
  }),/conteúdo da árvore integrada difere do HEAD da PR/);
});
test("P0 PRE-AUDIT #690 via squash de um pai: FAIL", async () => {
  await assert.rejects(()=>fakeEvent("push",[files690[2]],690,{
    gitFn:(...a)=>a[0]==="rev-list"?EVT_HEAD+" "+EVT_BASE:fakeGit(...a),
  }),/merge da #690 não comprovado/);
});
test("NR-005 manutenção autorizada de script compartilhado usa a própria PR", async () => {
  const path=files690[2];
  const result=await fakeEvent("push",[path],701);
  assert.equal(result.number,701);
  assert.equal(result.ordinaryDocument,false);
  assert.deepEqual(check(null,[path],"75",[],{
    prNumber:701, governancePlan:{approved:true,pr_number:701,files:[path]},
  }).errors,[]);
});
test("P0 PRE-AUDIT #690 sem associação autenticada: FAIL", async () => {
  await assert.rejects(()=>fakeEvent("push",[files690[2]],690,{
    apiGet:async(p)=>p.endsWith("/pulls")?[]:null,
  }),/sem PR autenticada/);
});
test("P0 PRE-AUDIT manifesto ausente no base e presente no diff nao vira N/A", async () => {
  await assert.rejects(() => fakeEvent("push",
    ["docs/frontend/planos/P0_GOV_PLAN_690.json"],701,{
      apiGet: async (p) => p.endsWith("/pulls")?[]:null,
      gitFn: (...a) => {
        if (a[0] === "show") throw new Error("manifest missing in base");
        return fakeGit(...a);
      },
    }), /push de BUILD\/código sem PR autenticada/);
});
test("NR-005 documento central sem manifesto da base não tem N/A", async () => {
  await assert.rejects(() => fakeEvent("push",
    ["docs/frontend/governanca/MISSAO_ATIVA_4_1.json"],701,{
      gitFn: (...a) => {
        if (a[0] === "show") throw new Error("manifest missing in base");
        return fakeGit(...a);
      },
    }), /documento central sem manifesto protegido/);
});
test("P0 PRE-AUDIT push de código sem PR autenticada nunca N/A", async () => {
  await assert.rejects(()=>fakeEvent("push",["scripts/ci/other.mjs"],701,{
    apiGet:async(p)=>p.endsWith("/pulls")?[]:null,
  }),/sem PR autenticada/);
});
test("P0 PRE-AUDIT PR head/base avançada distingue evento e merge-base", async () => {
  const res=await fakeEvent("pull_request",[files690[0]],690);
  assert.equal(res.number,690);
  assert.equal(res.manifestBase,EVT_BASE);
});
test("P0 PRE-AUDIT PR com base do evento forjada: FAIL", async () => {
  const payload=makeEvent("pull_request",690);
  payload.pull_request.base.sha=COMMON;
  await assert.rejects(()=>resolvePrContext("pull_request",COMMON,PR_HEAD,
    [files690[0]],"fixture-only",EVT_BASE,
    {payload,gitFn:fakeGit,apiGet:async()=>null}),/evento não comprovados/);
});
test("P0 PRE-AUDIT PR com HEAD obsoleto: FAIL", async () => {
  const payload=makeEvent("pull_request",690);
  payload.pull_request.head.sha=EVT_HEAD;
  await assert.rejects(()=>resolvePrContext("pull_request",COMMON,PR_HEAD,
    [files690[0]],"fixture-only",EVT_BASE,
    {payload,gitFn:fakeGit,apiGet:async()=>null}),/evento não comprovados/);
});


test("NR-005 checkpoint documental em PR posterior com squash mantém N/A", async () => {
  const path="docs/frontend/ESTADO_E_RETOMADA_CONTAOS_4_1.md";
  const result=await fakeEvent("push",[path],701,{
    gitFn:(...a)=>a[0]==="rev-list"?EVT_HEAD+" "+EVT_BASE:fakeGit(...a),
  });
  assert.equal(result.number,701);
  assert.equal(result.ordinaryDocument,true);
  assert.deepEqual(check(null,[path],"75",[],{prNumber:701}).errors,[]);
});
test("NR-005 manutenção autorizada de workflow histórico não é tratada como BUILD #690", async () => {
  const path=".github/workflows/contaos-frontend-zero-drift.yml";
  const result=await fakeEvent("push",[path],703);
  assert.equal(result.number,703);
  assert.deepEqual(check(null,[path],"75",[],{
    prNumber:703,governancePlan:{approved:true,pr_number:703,files:[path]},
  }).errors,[]);
});
test("NR-005 manutenção autorizada do contrato central preserva rito posterior", async () => {
  const result=await fakeEvent("push",
    ["docs/frontend/governanca/MISSAO_ATIVA_4_1.json"],704);
  assert.equal(result.number,704);
  assert.equal(result.ordinaryDocument,true);
});
test("NR-005 manifesto imutável da #690 não pode ser trocado por PR posterior", async () => {
  await assert.rejects(()=>fakeEvent("push",
    ["docs/frontend/planos/P0_GOV_PLAN_690.json"],705),
    /manifesto #690 imutavel/);
});
test("NR-005 lista histórica não reatribui PR posterior à #690", () => {
  assert.equal(classifyProtectedPush(705,[files690[6]],true),"REGULAR_PR");
  assert.equal(classifyProtectedPush(705,[files690[7]],true),"REGULAR_PR");
  assert.equal(classifyProtectedPush(690,[files690[6]],true),"BUILD_690");
});
test("NR-005 schema do manifesto inválido nunca autoriza full_diff", () => {
  const wrong=manifest690();wrong.schema="contaos.invalid";
  assert.match(gov690([files690[0]],{governancePlan:wrong}).errors.join(" "),
    /manifesto full_diff protegido/);
});
test("NR-005 Git raw preserva modo existente", () => {
  const a="a".repeat(40),b="b".repeat(40),p=files690[2];
  assert.equal(verifyRawFullDiffModes(":100644 100644 "+a+" "+b+" M\0"+p+"\0",[p]),true);
});
test("NR-005 chmod 100644 para 100755 é FAIL", () => {
  const a="a".repeat(40),p=files690[2];
  assert.throws(()=>verifyRawFullDiffModes(":100644 100755 "+a+" "+a+" M\0"+p+"\0",[p]),
    /modo Git alterado/);
});
test("NR-005 renomeação com bit executável alterado é FAIL", () => {
  const a="a".repeat(40),p=files690[2],q=files690[3];
  assert.throws(()=>verifyRawFullDiffModes(":100644 100755 "+a+" "+a+" R100\0"+p+"\0"+q+"\0",[p,q]),
    /modo Git alterado/);
});
test("NR-005 symlink, gitlink e modo histórico inseguro são FAIL", () => {
  const a="a".repeat(40),p=files690[2];
  for (const mode of ["120000","160000"]) {
    assert.throws(()=>verifyRawFullDiffModes(":"+mode+" 100644 "+a+" "+a+" T\0"+p+"\0",[p]),
      /modo Git alterado/);
  }
});
test("NR-005 divergência no raw e no full_diff é FAIL", () => {
  assert.throws(()=>verifyRawFullDiffModes("",[files690[2]]),/modo raw difere/);
});
test("NR-005 adição/exclusão mantêm modos regulares", () => {
  const a="a".repeat(40),zeros="0".repeat(40),p=files690[2],q=files690[3];
  const raw=":000000 100644 "+zeros+" "+a+" A\0"+p+"\0"+
    ":100644 000000 "+a+" "+zeros+" D\0"+q+"\0";
  assert.equal(verifyRawFullDiffModes(raw,[p,q]),true);
});

test("NR-005 pull_request bloqueia manifesto #690 ANTES de N/A documental", () => {
  assert.throws(() => assertImmutableP0Governance([IMMUTABLE_P0_690_MANIFEST],
    "pull_request"), /imutável em pull_request antes de integrar/);
  const report = check(null, [IMMUTABLE_P0_690_MANIFEST], "75", [],
    {prNumber:701,governancePlan:null});
  assert.match(report.errors.join(" "), /manifesto protegido #690 imutável/);
});
test("NR-005 merge_group bloqueia manifesto protegido ANTES de admissão na fila", () => {
  assert.throws(() => assertImmutableP0Governance([IMMUTABLE_P0_690_MANIFEST],
    "merge_group"), /imutável em merge_group antes de integrar/);
  const report=check(null,[IMMUTABLE_P0_690_MANIFEST],"75",[],
    {prNumber:701,governancePlan:null});
  assert.ok(report.errors.length>0);
});
test("NR-005 push também bloqueia manifesto para não depender do último gate", () => {
  assert.throws(() => assertImmutableP0Governance([IMMUTABLE_P0_690_MANIFEST],
    "push"), /imutável em push antes de integrar/);
});
test("NR-005 renomeação do manifesto para outro nome é interceptada no full_diff", () => {
  const report=check(null,["docs/frontend/planos/PLANO_COMUM.md"],"75",[],{
    prNumber:701,
    fullDiffPaths:[IMMUTABLE_P0_690_MANIFEST,"docs/frontend/planos/PLANO_COMUM.md"],
  });
  assert.match(report.errors.join(" "), /manifesto protegido #690 imutável/);
});
test("NR-005 documentação comum não herda bloqueio do manifesto protegido", () => {
  const doc="docs/frontend/ESTADO_E_RETOMADA_CONTAOS_4_1.md";
  for(const event of ["pull_request","push","merge_group"])
    assert.equal(assertImmutableP0Governance([doc],event),true);
  assert.deepEqual(check(null,[doc],"75",[],{prNumber:701}).errors,[]);
});
test("NR-005 manifesto é bloqueado mesmo quando número da PR é #690", () => {
  const report=check(null,[IMMUTABLE_P0_690_MANIFEST],"75",[],{
    prNumber:690,governancePlan:manifest690(),fullDiffPaths:[IMMUTABLE_P0_690_MANIFEST],
  });
  assert.match(report.errors.join(" "), /manifesto protegido #690 imutável/);
});

test("P0 RCA — falta relatório no diff BUILD V2 falha", () => {
  mustFail(null, /sem ficha RCA/);
});
test("P0 RCA — relatório prévio sem atualização no mesmo diff falha", () => {
  mustFail(fixture(), /sem ficha RCA/, [V2]);
});
test("P0 RCA — contrato completo com provas executáveis é estruturalmente PASS", () => {
  assert.deepEqual(check().errors, []);
});
test("P0 RCA — PLAN/escopo divergente bloqueado", () => {
  const f = fixture();
  f.escopo[0].versao = "V3";
  mustFail(f, /sem classificação/);
});
test("P0 RCA — mais de um arquivo exige mapa de cada um", () => {
  mustFail(fixture(), /mapa de escopo|fora do mapa/, [V2, V1, REPORT]);
});
test("P0 RCA — V2 pode afetar V1 quando mapa, risco e RCA explicam", () => {
  const f = fixture();
  f.escopo.push({ arquivo: V1, versao: "V1", justificativa: "consumidor legítimo V1" });
  f.itens[0].solucao.arquivos.push(V1);
  assert.deepEqual(check(f, [V2, V1, REPORT]).errors, []);
});
test("P0 RCA — causa plausível não é confirmação", () => {
  const f = fixture();
  f.itens[0].causa.status = "PLAUSIVEL";
  mustFail(f, /causa raiz/);
});
test("P0 RCA — sem hipóteses descartadas não passa", () => {
  const f = fixture();
  f.itens[0].causa.hipoteses_descartadas = [];
  mustFail(f, /causa raiz/);
});
test("P0 RCA — RED apenas texto, sem runner/teste e run real bloqueado", () => {
  const f = fixture();
  f.itens[0].testes.red = ["RED-V2"];
  mustFail(f, /testes red|execução histórica/);
});
test("P0 RCA — GREEN por texto não é execução", () => {
  const f = fixture();
  f.itens[0].testes.green = ["GREEN-V2"];
  mustFail(f, /testes green/);
});
test("P0 RCA — risco não tem teste executável", () => {
  const f = fixture();
  f.itens[0].impacto.riscos[0].teste_preventivo = "REG-V1";
  mustFail(f, /testes preventivos/);
});
test("P0 RCA — teste cujo arquivo não existe não é evidência", () => {
  const f = fixture();
  const result = validateRcaImpact({
    planId: "44",
    changed: [V2, REPORT],
    report: f,
    reportExists: true,
    fileExists: () => false,
  });
  assert.match(result.errors.join(" "), /casos executáveis|testes preventivos/);
});
test("P0 RCA — baseline frontend fictício não é aceito", () => {
  const f = fixture();
  f.baseline.frontend_sha = "c".repeat(40);
  mustFail(f, /HEADs reais/);
});
test("P0 RCA — backend HEAD divergente não é aceito", () => {
  const f = fixture();
  f.baseline.backend_sha = "c".repeat(40);
  mustFail(f, /HEADs reais/);
});
test("P0 RCA — teste preventivo de arquivo adicional não omitido", () => {
  const f = fixture();
  f.itens[0].solucao.arquivos = [];
  mustFail(f, /allowlist segura|fora de RCA/);
});
test("P0 RCA — nova funcionalidade exige preflight", () => {
  const f = fixture();
  f.itens[0].tipo = "NOVA_FUNCIONALIDADE";
  mustFail(f, /preflight/);
});
const preflight = () => ({
  status: "VERIFICADO",
  baseline_sha: SHA,
  arquivo_evidencia: "docs/frontend/auditorias/preflight/v2-44.json",
  arquivo_sha256: proofHash,
  checks: ["CONTRATO", "RBAC_RLS", "DADOS_INTEGRIDADE", "DEPENDENCIAS"].map((tipo) => ({
    tipo,
    teste: ref("PRE-" + tipo),
  })),
});
test("P0 RCA — frase genérica de preflight não comprova funcionalidade", () => {
  const f = fixture();
  f.itens[0].tipo = "NOVA_FUNCIONALIDADE";
  f.itens[0].preflight = { status: "PASS", evidencia: "preflight e contrato conferidos" };
  assert.match(check(f).errors.join(" "), /preflight sem contrato/);
});
test("P0 RCA — nova funcionalidade precisa quatro casos preflight e SHA256", () => {
  const f = fixture();
  f.itens[0].tipo = "NOVA_FUNCIONALIDADE";
  f.itens[0].preflight = preflight();
  assert.deepEqual(check(f).errors, []);
  f.itens[0].preflight.arquivo_sha256 = "c".repeat(64);
  assert.match(check(f).errors.join(" "), /preflight sem contrato/);
  f.itens[0].preflight = preflight();
  f.itens[0].preflight.checks.pop();
  assert.match(check(f).errors.join(" "), /preflight sem contrato/);
});
test("P0 RCA LIVE — preflight exige execução dos quatro testes", async () => {
  const f = fixture();
  f.itens[0].tipo = "NOVA_FUNCIONALIDADE";
  f.itens[0].preflight = preflight();
  const r = await live(f, { execute: false });
  assert.match(r.errors.join(" "), /PRE-CONTRATO|PRE-RBAC_RLS/);
});
test("P0 RCA — item RCA duplicado bloqueado", () => {
  const f = fixture();
  f.itens.push(structuredClone(f.itens[0]));
  mustFail(f, /ID exclusivo/);
});

const live = (f, overrides = {}) => {
  const proof = f || fixture();
  return verifyRcaOperational(proof, {
    apiGet: async (p) => {
      if (overrides.apiGet) return overrides.apiGet(p);
      if (p.endsWith("/jobs?per_page=100"))
        return { total_count: 1, jobs: [{ id: 12, conclusion: "failure" }] };
      return { name: "ContaOS Frontend Zero-Drift", conclusion: "failure", head_sha: SHA };
    },
    apiText: async () => "2026-11-14 not ok 1 - caso real RED-V2\n",
    execute: async () => (overrides.execute === undefined ? true : overrides.execute),
    isAncestor: () => (overrides.isAncestor === undefined ? true : overrides.isAncestor),
  });
};
test("P0 RCA LIVE — RED real + testes GREEN/NEG/REG executados: PASS", async () => {
  const r = await live();
  assert.deepEqual(r.errors, []);
  assert.equal(r.executed, 4);
});
test("P0 RCA LIVE — RED com run SUCCESS não prova falha original", async () => {
  const r = await live(null, {
    apiGet: async () => ({
      name: "ContaOS Frontend Zero-Drift",
      conclusion: "success",
      head_sha: SHA,
    }),
  });
  assert.match(r.errors.join(" "), /RED sem erro observado/);
});
test("P0 RCA LIVE — log falhou por outra causa não comprova RED", async () => {
  const f = fixture();
  const r = await verifyRcaOperational(f, {
    apiGet: async (p) =>
      p.endsWith("jobs?per_page=100")
        ? { total_count: 1, jobs: [{ id: 12, conclusion: "failure" }] }
        : { name: "ContaOS Frontend Zero-Drift", conclusion: "failure", head_sha: SHA },
    apiText: async () => "not ok 1 - caso diferente",
    execute: () => true,
    isAncestor: () => true,
  });
  assert.match(r.errors.join(" "), /RED sem erro observado/);
});
test("P0 RCA LIVE — caso verde inexistente/skipped é FAIL", async () => {
  const r = await live(null, { execute: false });
  assert.match(r.errors.join(" "), /não executado com PASS/);
});
test("P0 RCA LIVE — RED commit sem ancestralidade real é FAIL", async () => {
  const r = await live(null, { isAncestor: false });
  assert.match(r.errors.join(" "), /RED sem erro observado/);
});

test("P0 RCA fixture teste real e isolado de token", () => {
  assert.equal(process.env.GITHUB_TOKEN, undefined);
  assert.equal(process.env.CONTAOS_CANONICAL_READ_TOKEN, undefined);
});
test("P0 RCA runner executa caso exato no Node sem vazar tokens", () => {
  const dir = mkdtempSync(join(tmpdir(), "rca-runner-isolado-"));
  const path = join(dir, "fixture.test.mjs");
  const before = process.env.GITHUB_TOKEN;
  const beforeNorm = process.env.CONTAOS_CANONICAL_READ_TOKEN;
  try {
    // Prova em arquivo temporário independente: não chamar novamente esta suíte
    // de testes, pois o runner recursivo pode falhar antes de registrar o TAP.
    writeFileSync(
      path,
      [
        'import { test } from "node:test";',
        'import assert from "node:assert/strict";',
        'test("P0 RCA fixture teste real e isolado de token", () => {',
        '  assert.equal(process.env.GITHUB_TOKEN, undefined);',
        '  assert.equal(process.env.CONTAOS_CANONICAL_READ_TOKEN, undefined);',
        "});",
      ].join("\n"),
    );
    process.env.GITHUB_TOKEN = "fake-token-test-only";
    process.env.CONTAOS_CANONICAL_READ_TOKEN = "fake-norm-test-only";
    assert.equal(
      runCase({
        id: "EXEC-01",
        runner: "node",
        arquivo: path,
        caso: "P0 RCA fixture teste real e isolado de token",
      }),
      true,
    );
    assert.equal(
      runCase({ id: "EXEC-02", runner: "node", arquivo: path, caso: "CASO RCA INEXISTENTE" }),
      false,
    );
  } finally {
    if (before === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = before;
    if (beforeNorm === undefined) delete process.env.CONTAOS_CANONICAL_READ_TOKEN;
    else process.env.CONTAOS_CANONICAL_READ_TOKEN = beforeNorm;
    rmSync(dir, { recursive: true, force: true });
  }
});

// Git r?el: seules les r?ponses GitHub et les runners de preuve sont isol?s.
// Le diff, les parents, le PLAN prot?g? et le GOV sont lus dans le d?p?t temporaire.
for (const [label, event, number, variant, expected] of [
  ["PR679 base seule", "pull_request", 679, "removed", 0],
  ["PR680 ne supprime pas base", "pull_request", 680, "removed", 1],
  ["PR680 ne remplace pas base", "pull_request", 680, "swapped", 1],
  ["PR680 ne vide pas base", "pull_request", 680, "empty", 1],
  ["push merge679 vrai", "push", 679, "merge", 0],
  ["push imitation un parent", "push", 679, "fake", 1],
  ["push premier parent different", "push", 679, "wrong-base", 1],
  ["push merge680 cite679", "push", 680, "merge", 1],
  ["PR string refusee", "pull_request", "679", "removed", 1],
  ["PR numero racine refuse", "pull_request", null, "removed", 1],
  ["evenement inconnu refuse", "unknown", 679, "removed", 1],
])
  test("P0 RCA Git R5.1: " + label, (t) => {
    const dir = mkdtempSync(join(tmpdir(), "rca-r51-git-"));
    t.after(() => {
      const rel = relative(resolve(tmpdir()), resolve(dir));
      assert.ok(rel && !rel.startsWith("..") && !isAbsolute(rel));
      rmSync(dir, { recursive: true, force: true });
    });
    const git = (...args) => {
      const r = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
      assert.equal(r.status, 0, r.stdout + r.stderr);
      return r.stdout.trim();
    };
    const put = (path, text) => {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    };
    const commit = (message) => {
      git("add", "-A");
      git("commit", "-qm", message);
      return git("rev-parse", "HEAD");
    };
    git("init", "-q");
    git("config", "user.name", "ContaOS CI");
    git("config", "user.email", "ci@example.invalid");
    git("branch", "-m", "main");
    const planPath = "docs/frontend/planos/PLANO_ATIVO.json";
    const plan = {
      prompt_id: "75",
      arquivos_permitidos: [],
      arquivos_restritos_por_pr: { [V1]: 679 },
    };
    put(planPath, JSON.stringify(plan));
    put(
      "docs/frontend/planos/P0_GOV_PLAN_679.json",
      JSON.stringify({ approved: true, pr_number: 679, files: [V1] }),
    );
    put("scripts/p0-rca-impact-gate.test.mjs", "// arquivo da prova existe");
    put(V1, "export const value = 1;");
    const base = commit("PLAN protegido");
    git("update-ref", "refs/remotes/origin/main", base);
    git("checkout", "-qb", "feature");
    // O pai do primeiro src concede allowlist e remove/troca o mapa: jamais autoridade.
    plan.arquivos_permitidos.push(V1);
    if (variant === "swapped") plan.arquivos_restritos_por_pr = { [V1]: 680 };
    else if (variant === "empty") plan.arquivos_restritos_por_pr = {};
    else delete plan.arquivos_restritos_por_pr;
    put(planPath, JSON.stringify(plan));
    commit("PLAN pai sem restricao confiavel");
    const doc = v1Fixture();
    doc.baseline.frontend_sha = base;
    doc.itens[0].testes.red[0].run_sha = base;
    put(V1, "export const value = 2;");
    put(V1_SCOPE, JSON.stringify(doc));
    commit(variant === "fake" ? "Merge pull request #679 from imitation" : "BUILD");
    if (variant !== "fake") {
      git("checkout", "-q", "main");
      if (variant === "wrong-base") {
        put("docs/base.txt", "avanca");
        commit("base avanca");
      }
      git(
        "merge",
        "--no-ff",
        "-m",
        "Merge pull request #" + number + " from feature\n\nReferences #679",
        "feature",
      );
    }
    const eventPath = join(dir, "event.json");
    const head = git("rev-parse", "feature");
    const checkout = git("rev-parse", "HEAD");
    writeFileSync(eventPath, JSON.stringify({
      repository: { full_name: "contaos999999/contaos-hml-control" },
      ref: "refs/heads/main", before: base, after: checkout,
      number: 679, pull_request: { number, base: {ref: "main", sha: base}, head: {sha: head} },
    }));
    const preload = join(dir, "offline.cjs");
    writeFileSync(
      preload,
      `
const doc=${JSON.stringify(doc)}, cp=require('node:child_process');
cp.spawnSync=function(){return {status:0,stdout:[...Object.values(doc.itens[0].testes).flat(),
 ...doc.itens[0].impacto.riscos.map(x=>x.teste_preventivo)]
 .map(x=>'# Subtest: '+x.caso+'\\nok 1 - '+x.caso).join('\\n')+'\\n# pass 1\\n# fail 0\\n'};};
global.fetch=async function(url){return {ok:true,
 json:async()=>url.endsWith('/develop/commits/main')?{sha:'${BACKEND}'}:
 url.endsWith('/pulls')?${JSON.stringify(variant === "fake"?[]:[{number}])}:
 url.includes('/pulls/')?{number:${JSON.stringify(number)},base:{ref:'main'},merged_at:'fixture',merge_commit_sha:'${checkout}',head:{sha:'${head}'}}:
 url.includes('/jobs?')?{total_count:1,jobs:[{id:12,conclusion:'failure'}]}:
 {name:'ContaOS Frontend Zero-Drift',head_sha:'${base}',conclusion:'failure'},
 text:async()=>'FAIL '+doc.itens[0].testes.red[0].caso};};
require('node:module').syncBuiltinESMExports();
`,
    );
    const env = {
      ...process.env,
      FRONTEND_DIFF_BASE: base,
      GITHUB_EVENT_NAME: event,
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_TOKEN: "fake-test-only",
      CONTAOS_CANONICAL_READ_TOKEN: "fake-test-only",
    };
    delete env.NODE_TEST_CONTEXT;
    const result = spawnSync(
      process.execPath,
      ["--require", preload, fileURLToPath(new URL("./p0-rca-impact-gate.mjs", import.meta.url))],
      { cwd: dir, env, encoding: "utf8" },
    );
    assert.equal(result.status, expected, result.stdout + result.stderr);
    if (expected) {
      const error = event === "unknown" ? /evento GitHub sem proveniência/ :
        variant === "fake" ? /sem PR autenticada/ :
        variant === "wrong-base" ? /primeiro pai/ :
        !Number.isInteger(number) ? /PR\/base\/head do evento/ :
        /arquivo restrito por PR/;
      assert.match(result.stderr, error);
    } else assert.match(result.stdout, /P0 RCA PASS V1/);
  });

test("P0 RCA runner: caso skip e arquivo inteiro nao comprovam GREEN", () => {
  const dir = mkdtempSync(join(tmpdir(), "rca-runner-skip-"));
  const path = join(dir, "skip.test.mjs");
  try {
    writeFileSync(
      path,
      'import {test} from "node:test";test("fixture skipped", {skip:true}, () => {});',
    );
    assert.equal(runCase({ runner: "node", arquivo: path, caso: "fixture skipped" }), false);
    assert.equal(runCase({ runner: "node", arquivo: path, caso: path }), false);
    // Usar o rótulo emitido pelo próprio TAP: em Windows ele escapa barras,
    // enquanto no Linux coincide com o path. Comparar só caso=path dava um
    // falso negativo acidental no Windows e deixava o wrapper passar no Linux.
    for (const arquivo of [path, relative(process.cwd(), path), dir + "/./skip.test.mjs"]) {
      const env = { ...process.env };
      delete env.NODE_TEST_CONTEXT;
      const raw = spawnSync(
        process.execPath,
        ["--test", "--test-reporter=tap", "--test-name-pattern=^caso inexistente$", arquivo],
        { env, encoding: "utf8" },
      );
      assert.equal(raw.status, 0, raw.stderr);
      assert.match(raw.stdout, /^1\.\.0\r?$/m);
      const wrapper = /^# Subtest: (.+)\r?$/m.exec(raw.stdout)?.[1].trimEnd();
      assert.ok(wrapper, raw.stdout);
      assert.equal(runCase({ runner: "node", arquivo, caso: wrapper }), false, raw.stdout);
    }
  } finally {
    const rel = relative(resolve(tmpdir()), resolve(dir));
    assert.ok(rel && !rel.startsWith("..") && !isAbsolute(rel));
    rmSync(dir, { recursive: true, force: true });
  }
});

test("P0 RCA NR003: nome legitimo parecido com arquivo exige teste real sem zero selecao", () => {
  const dir = mkdtempSync(join(tmpdir(), "rca-runner-real-"));
  const path = join(dir, "real.test.mjs");
  try {
    writeFileSync(path, 'import {test} from "node:test";test("real.test.mjs", () => {});');
    assert.equal(runCase({ runner: "node", arquivo: path, caso: "real.test.mjs" }), true);
    assert.equal(runCase({ runner: "node", arquivo: path, caso: "inexistente" }), false);
    writeFileSync(path, "// nenhum teste declarado\n");
    assert.equal(runCase({ runner: "node", arquivo: path, caso: path }), false);
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const raw = spawnSync(process.execPath, ["--test", "--test-reporter=tap", path], {
      env,
      encoding: "utf8",
    });
    assert.equal(raw.status, 0, raw.stderr);
    const wrapper = /^# Subtest: (.+)\r?$/m.exec(raw.stdout)?.[1].trimEnd();
    assert.ok(wrapper, raw.stdout);
    assert.equal(runCase({ runner: "node", arquivo: path, caso: wrapper }), false, raw.stdout);
  } finally {
    const rel = relative(resolve(tmpdir()), resolve(dir));
    assert.ok(rel && !rel.startsWith("..") && !isAbsolute(rel));
    rmSync(dir, { recursive: true, force: true });
  }
});


const PA_HEAD = "1".repeat(40), PA_BASE = "2".repeat(40);
const PA_FILES = Array.from({length:14},(_,i) => "docs/frontend/approved-"+i+".md");
const PA_REPORT = "Escopo fechado nos 14 arquivos, base viva e checks autenticados; ".repeat(10) +
  "Inspeção de causa raiz, eventos PR/push/fila, testes negativos, regressão, " +
  "proveniência de artifacts, controles de segurança e NO-GO de ativação.";
const PA_DIGEST = "sha256:"+"3".repeat(64);
function paFixture() {
  const record={
    schema:"contaos.assistant-preaudit.v2",
    kind:"ASSISTANT_PREAUDIT_NOT_INDEPENDENT",
    verdict:"PASS",pr:690,head:PA_HEAD,base:PA_BASE,
    run_id:"PA-690-AUD-001", report:PA_REPORT,
    report_sha256:createHash("sha256").update(PA_REPORT).digest("hex"),
    criteria:Object.fromEntries(ASSISTANT_PREAUDIT_CRITERIA.map(x=>[x,"PASS"])),
    adversarial_v2:{
      head:PA_HEAD,base:PA_BASE,second_pass:"PASS",meta_audit:"PASS",red_green:"PASS",
      red_runs:[44880700882,44880711676],
      red_cases:ADVERSARIAL_V2_CAUSAL_CASES.map(x=>({...x,green_head:PA_HEAD,
        run_id:777,job_id:889})),
      lenses:Object.fromEntries(ADVERSARIAL_V2_LENSES.map(x=>[x,"PASS"])),
    },
    artifact:{id:9001,digest:PA_DIGEST,run_id:777,run_attempt:1,job_id:888},
  };
  const comment={id:17,user:{login:"contaos9999"},
    body:"PRÉ-AUDITORIA DO ASSISTENTE\n\n<!-- "+
      ASSISTANT_PREAUDIT_MARKER+"\n"+JSON.stringify(record)+"\n-->"};
  return {record, pr:{
    number:690,state:"open",merged:false,draft:false,
    head:{sha:PA_HEAD},base:{sha:PA_BASE,ref:"main",
      repo:{full_name:"contaos999999/contaos-hml-control"}},
  },currentMain:PA_BASE,
  manifest:{schema:"contaos.p0.gov-plan.v1",approved:true,pr_number:690,
    full_diff:true,ativacao_autorizada:false,files:[...PA_FILES]},
  paths:[...PA_FILES],comments:[comment],reviews:[],
  checkRuns:[...PRECERT_REQUIRED_CHECKS,ADVERSARIAL_V2_CHECK_NAME].map((name,i)=>({
    id:name.includes("Teste C")?888:(name===ADVERSARIAL_V2_CHECK_NAME?889:100+i), name, head_sha:PA_HEAD, app:{id:15368},
    details_url:name.includes("Teste C") ? "https://github.com/contaos999999/contaos-hml-control/actions/runs/777/job/888" :
      name===ADVERSARIAL_V2_CHECK_NAME ? "https://github.com/contaos999999/contaos-hml-control/actions/runs/777/job/889" :
      "https://github.com/contaos999999/contaos-hml-control/actions/runs/777/job/"+(100+i),
    status:"completed",conclusion:"success",
  })),
  artifact:{id:9001,name:"contaos-teste-c-777-1",digest:PA_DIGEST,expired:false,
    workflow_run:{head_sha:PA_HEAD,id:777}},
  redProvenance:[44880700882,44880711676].map((id,i)=>({
    run:{id,head_sha:i===0?"a".repeat(40):"b".repeat(40),
      event:"pull_request",head_branch:"build/p0-abs-fiscal-universal",
      pull_requests:[{number:690}],
      path:".github/workflows/contaos-auditoria-controller.yml",
      status:"completed",conclusion:"failure"},
    jobs:{total_count:1,jobs:[{name:"Controlador offline Windows",
      conclusion:"failure",steps:[{name:"P0-ABS supervisor universal N01-N17 (RED/GREEN)",
      conclusion:"failure"}]}]},
  })),
  v2Job:{id:889,run_id:777,head_sha:PA_HEAD,status:"completed",conclusion:"success",
    steps:["P0 FULL_PROTOCOL matriz integral e testemunhas executaveis",
      ...ADVERSARIAL_V2_STEP_NAMES,...ADVERSARIAL_V2_CAUSAL_CASES.map(x=>
      "P0 V2 CAUSAL_RED "+x.case_id)].map(name=>({name,status:"completed",conclusion:"success"}))},
  testCJob:{id:888,run_id:777,head_sha:PA_HEAD,
    status:"completed",conclusion:"success",
    steps:[{name:"Teste C Playwright — 24 telas, 4 larguras, 2 temas",conclusion:"success"}]},
  testCRun:{id:777,run_attempt:1,head_sha:PA_HEAD,event:"pull_request",
    status:"completed",conclusion:"success",
    path:".github/workflows/contaos-frontend-zero-drift.yml",
    pull_requests:[{number:690,head:{sha:PA_HEAD},base:{sha:PA_BASE}}]},
  testCAttemptJobs:{total_count:1,jobs:[{id:888,run_id:777,conclusion:"success"}]},
  expectedHead:PA_HEAD,expectedBase:PA_BASE};
}
const paCheck = (fixture) => validateAssistantPrecertRelease(fixture);
const setPaRecord = (f) => {
  f.comments[0].body="<!-- "+ASSISTANT_PREAUDIT_MARKER+"\n"+
    JSON.stringify(f.record)+"\n-->";
};

// P0-ABS NR-006 RED for the actual PR #690 review-triggered workflow
// duplicate: historical validations reject a perfectly valid second run.
function paReviewRerunFixture({state="success", prior="success"}={}){
  const f=paFixture();
  const priorCheck=f.checkRuns.find(x=>x.name===ADVERSARIAL_V2_CHECK_NAME);
  priorCheck.started_at="2026-11-21T12:20:00Z";
  priorCheck.conclusion=prior;
  f.v2Job.conclusion=prior;
  f.reviews=[{id:80,commit_id:PA_HEAD,user:{login:"Edivan5002"},
    state:"COMMENTED",submitted_at:"2026-11-21T12:30:00Z"}];
  const next={...structuredClone(priorCheck),
    id:990,started_at:"2026-11-21T12:35:00Z",
    status:state==="queued"?"queued":"completed",
    conclusion:state==="queued"?null:state,
    details_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/778/job/990"};
  f.checkRuns.push(next);
  const windows=f.checkRuns.find(x=>x.name==="Controlador offline Windows");
  f.checkRuns.push({...structuredClone(windows),id:991,
    status:"completed",conclusion:"success",
    details_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/778/job/991"});
  f.receiptV2Job=structuredClone(f.v2Job);
  f.v2Job={...structuredClone(f.v2Job),id:990,run_id:778,
    status:state==="queued"?"queued":"completed",
    conclusion:state==="queued"?null:state};
  return f;
}
test("P0 NR-006 RED: historical V2 job absent from current check list must use authenticated run attempt",()=>{
  const f=paFixture();
  const oldJob=structuredClone(f.v2Job);
  oldJob.name=ADVERSARIAL_V2_CHECK_NAME;
  f.receiptV2Job=oldJob;
  f.v2Job={...structuredClone(oldJob),id:990,run_id:778};
  const check=f.checkRuns.find(x=>x.name===ADVERSARIAL_V2_CHECK_NAME);
  check.id=990;
  check.details_url="https://github.com/contaos999999/contaos-hml-control/actions/runs/778/job/990";
  f.historicalV2Run={
    id:777,head_sha:PA_HEAD,head_branch:"build/p0-abs-fiscal-universal",
    path:".github/workflows/contaos-auditoria-controller.yml",
    event:"pull_request",run_attempt:3,status:"completed",conclusion:"failure",
    repository:{full_name:"contaos999999/contaos-hml-control"},
    pull_requests:[{number:690,head:{sha:PA_HEAD},base:{sha:PA_BASE}}],
  };
  f.historicalV2Attempt=1;
  f.historicalV2AttemptJobs={total_count:1,jobs:[{
    id:889,run_id:777,name:ADVERSARIAL_V2_CHECK_NAME,
    head_sha:PA_HEAD,status:"completed",conclusion:"success",
  }]};
  const historic=paCheck(f);
  assert.equal(historic.pass,true,
    "historical GitHub Actions V2 job in authenticated earlier attempt must remain usable: "+
      JSON.stringify(historic.issues));
  const forged=structuredClone(f);
  forged.historicalV2AttemptJobs.jobs[0].id=1234;
  assert.equal(paCheck(forged).pass,false,"foreign historical job must not release");
  const stale=structuredClone(f);
  stale.v2Job.conclusion="failure";
  assert.equal(paCheck(stale).pass,false,"latest failed V2 must veto historical green");
  const missing=structuredClone(f);
  delete missing.historicalV2AttemptJobs;
  assert.equal(paCheck(missing).pass,false,"missing attempt provenance must fail closed");
});

test("P0 NR-006 RED: COMMENTED starts second successful V2 run on unchanged HEAD",()=>{
  const f=paReviewRerunFixture();
  assert.equal(paCheck(f).pass,true,
    "new successful review-triggered run must not poison legitimate same-HEAD precert");
});
test("P0 NR-006 RED: most recent failed or queued V2 check defeats older PASS",()=>{
  for(const state of ["queued","failure"]){
    const f=paReviewRerunFixture({state});
    const z=paCheck(f);
    assert.equal(z.pass,false,state);
    assert.equal(z.release,"NO_GO");
  }
});

test("P0 NR-006 review rerun: newer Windows job failed or pending blocks previous green",()=>{
  for(const status of ["in_progress","completed"]){
    const f=paReviewRerunFixture();
    const win=f.checkRuns.find(x=>x.id===991);
    win.status=status;win.conclusion=status==="completed"?"failure":null;
    const out=paCheck(f);
    assert.equal(out.pass,false,JSON.stringify(out));
    assert.match(out.issues.join(" "),/check exigido/);
  }
});


test("P0 NR-006: visual ZIP from old Teste C job cannot survive newer attempt",()=>{
  const f=paReviewRerunFixture();
  f.checkRuns.push({id:992,
    name:"Auditoria de navegador independente (somente leitura) / ContaOS Teste C Independente",
    head_sha:PA_HEAD,app:{id:15368},status:"completed",conclusion:"success",
    details_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/779/job/992"});
  const stale=paCheck(f);
  assert.equal(stale.pass,false,JSON.stringify(stale));
  assert.match(stale.issues.join(" "),/artefato/);
  f.record.artifact={...f.record.artifact,id:9002,job_id:992,run_id:779,run_attempt:2};
  f.artifact={...f.artifact,id:9002,workflow_run:{head_sha:PA_HEAD,id:779},
    name:"contaos-teste-c-779-2"};
  f.testCJob={...f.testCJob,id:992,run_id:779};
  f.testCRun={...f.testCRun,id:779,run_attempt:2};
  f.testCAttemptJobs={total_count:1,jobs:[{id:992,run_id:779,conclusion:"success"}]};
  setPaRecord(f);
  assert.equal(paCheck(f).pass,true,JSON.stringify(paCheck(f)));
});
test("P0 NR-006: newer Teste C pending or failed must block prior visual receipt",()=>{
  for(const status of ["queued","completed"]){
    const f=paReviewRerunFixture();
    f.checkRuns.push({id:992,
      name:"Auditoria de navegador independente (somente leitura) / ContaOS Teste C Independente",
      head_sha:PA_HEAD,app:{id:15368},status,
      conclusion:status==="queued"?null:"failure",
      details_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/779/job/992"});
    const out=paCheck(f);
    assert.equal(out.pass,false,JSON.stringify(out));
    assert.equal(out.release,"NO_GO");
  }
});

test("P0 NR-006 RED: newer green cannot launder failed recorded historical causal job",()=>{
  const f=paReviewRerunFixture({prior:"failure"});
  assert.equal(paCheck(f).pass,false);
});

test("P0 NR-006 fail-closed: duplicate V2 check forged App/ID/URL cannot release",()=>{
  for(const mutate of [
    f=>f.checkRuns.find(x=>x.id===990).app.id=999,
    f=>f.checkRuns.find(x=>x.id===990).details_url="https://example.test/evil",
    f=>f.checkRuns.find(x=>x.id===990).id=889,
    f=>f.checkRuns.find(x=>x.id===990).head_sha="f".repeat(40),
    f=>f.v2Job.steps.find(x=>x.name==="P0 V2 LAYER 01").conclusion="failure",
    f=>f.receiptV2Job.steps.find(x=>x.name==="P0 V2 CAUSAL_RED artifact_attempt").conclusion="failure",
  ]){const f=paReviewRerunFixture();mutate(f);
    const verdict=paCheck(f);assert.equal(verdict.pass,false,JSON.stringify(verdict));
    assert.equal(verdict.release,"NO_GO");
  }
});

test("P0 NR-006 RED: review veto overrides both successful runs on same HEAD",()=>{
  const f=paReviewRerunFixture();
  f.reviews.push({id:81,commit_id:PA_HEAD,user:{login:"Edivan5002"},
    state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T12:40:00Z"});
  assert.equal(paCheck(f).pass,false);
});


test("P0 FULL_PROTOCOL origin: exact workflow/run/attempt cannot be replaced by names",()=>{
  const check={id:991,name:"Controlador offline Windows",head_sha:PA_HEAD,
    app:{id:15368},details_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/778/job/991"};
  const job={id:991,run_id:778,head_sha:PA_HEAD,name:check.name,
    status:"completed",conclusion:"success"};
  const run={id:778,head_sha:PA_HEAD,head_branch:"build/p0-abs-fiscal-universal",
    path:".github/workflows/contaos-auditoria-controller.yml",
    event:"pull_request_review",run_attempt:2,status:"completed",conclusion:"success",
    pull_requests:[{number:690,head:{sha:PA_HEAD},base:{sha:PA_BASE}}]};
  const attemptJobs={total_count:1,jobs:[structuredClone(job)]};
  const args={check,job,run,attemptJobs,head:PA_HEAD,base:PA_BASE,workflow:run.path};
  assert.equal(verifyPrecertRunOrigin(args),true);
  const mutators=[
    x=>x.run.path=".github/workflows/other.yml",
    x=>x.run.event="push",
    x=>x.run.head_branch="other",
    x=>x.run.pull_requests[0].number=679,
    x=>x.run.pull_requests[0].base.sha="f".repeat(40),
    x=>x.run.run_attempt=0,
    x=>x.run.conclusion="failure",
    x=>x.job.run_id=777,
    x=>x.attemptJobs.jobs[0].id=900,
    x=>x.attemptJobs.total_count=2,
    x=>x.check.app.id=9999,
  ];
  for(const mutate of mutators){
    const f=structuredClone(args);mutate(f);
    assert.equal(verifyPrecertRunOrigin(f),false,JSON.stringify(f));
  }
  const inProgress=structuredClone(args);inProgress.run.status="in_progress";
  inProgress.run.conclusion=null;
  assert.equal(verifyPrecertRunOrigin(inProgress),true,
    "parent run may still run preaudit after current job succeeded");
});
test("P0 FULL_PROTOCOL workflow queued before check exists must wait, not terminal false negative",()=>{
  const f=paFixture();
  const missing=f.checkRuns.filter(x=>x.name!=="ContaOS Frontend Zero-Drift");
  assert.equal(classifyPrecertReadiness(missing,"ContaOS Frontend Zero-Drift",PA_HEAD).state,"PENDING");
  const malformed=structuredClone(f.checkRuns);
  malformed.find(x=>x.name==="ContaOS Frontend Zero-Drift").app.id=1;
  assert.equal(classifyPrecertReadiness(malformed,"ContaOS Frontend Zero-Drift",PA_HEAD).state,"TERMINAL");
});

test("P0 FULL_PROTOCOL terminal checks never wait; pending checks never PASS",()=>{
  const f=paFixture(), name=ADVERSARIAL_V2_CHECK_NAME;
  assert.equal(classifyPrecertReadiness(f.checkRuns,name,PA_HEAD).state,"READY");
  for(const conclusion of ["failure","cancelled","skipped","neutral","timed_out"]){
    const bad=structuredClone(f.checkRuns);
    const target=bad.find(x=>x.name===name);
    target.status="completed";target.conclusion=conclusion;
    assert.equal(classifyPrecertReadiness(bad,name,PA_HEAD).state,"TERMINAL");
  }
  const queued=structuredClone(f.checkRuns);
  const latest=queued.find(x=>x.name===name);
  latest.status="queued";latest.conclusion=null;
  assert.equal(classifyPrecertReadiness(queued,name,PA_HEAD).state,"PENDING");
});


test("P0 FULL_PROTOCOL watchdog read-only permissions and hosted runner",()=>{
  const doc=readFileSync(".github/workflows/contaos-missao-auditoria.yml","utf8");
  const m=/\npermissions:\n((?:  [a-z-]+: [a-z]+\n)+)/.exec(doc);
  assert.ok(m,"explicit watchdog permissions missing");
  const p=m[1].trim().split("\n").map(x=>x.trim()).sort();
  assert.deepEqual(p,["contents: read","actions: read","checks: read",
    "pull-requests: read"].sort());
  assert.match(doc,/runs-on: ubuntu-22\.04/);
  assert.match(doc,/persist-credentials: false/);
  assert.match(doc,/if: github\.ref == 'refs\/heads\/main'/);
  assert.doesNotMatch(doc,/runs-on: self-hosted/);
  assert.doesNotMatch(doc,/permissions: write-all/);
  const mutations=[
    doc.replace("actions: read","actions: write"),
    doc.replace("runs-on: ubuntu-22.04","runs-on: self-hosted"),
    doc.replace("persist-credentials: false","persist-credentials: true"),
  ];
  assert.ok(mutations.every(x=>x!==doc));
  for(const bad of mutations)
    assert.ok(!(
      /\nactions: read\n/.test(bad) &&
      /runs-on: ubuntu-22\.04/.test(bad) &&
      /persist-credentials: false/.test(bad)),"mutant must violate a security invariant");
});
test("P0 META_PROTOCOL auditor-only hosted runner and no visual source drift",()=>{
  const controller=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const watchdog=readFileSync(".github/workflows/contaos-missao-auditoria.yml","utf8");
  const supervisor=readFileSync("scripts/auditoria/mission-supervisor.py","utf8");
  for(const workflow of [controller,watchdog]){
    assert.doesNotMatch(workflow,/runs-on:\s*self-hosted/i);
    assert.doesNotMatch(workflow,/\bpermissions:\s*write-all\b/i);
    assert.match(workflow,/pull-requests: read/);
    assert.match(workflow,/actions: read/);
    assert.match(workflow,/checks: read/);
  }
  assert.match(controller,/runs-on: windows-latest/);
  assert.match(watchdog,/runs-on: ubuntu-22\.04/);
  assert.match(supervisor,/Pure read-only evaluation/);
  assert.match(supervisor,/BUILD is deliberately diagnostic only/);
  assert.match(supervisor,/activation_authorized=false: diagnostic only/);
  assert.equal(PA_FILES.length,14);
  for(const name of PA_FILES)
    assert.doesNotMatch(name,/^(?:src|public)\/|(?:package|bun|pnpm|yarn)-?lock/);
  assert.equal(PA_FILES.includes("src/integrations/supabase/types.ts"),false);
});

test("P0 META_PROTOCOL every active workflow excludes self-hosted auditor execution",()=>{
  const directory=".github/workflows";
  const names=readdirSync(directory).filter(x=>/\.ya?ml$/.test(x)).sort();
  assert.ok(names.includes("contaos-auditoria-controller.yml"));
  assert.ok(names.includes("contaos-missao-auditoria.yml"));
  assert.ok(names.length>=2);
  for(const name of names){
    const source=readFileSync(join(directory,name),"utf8");
    assert.doesNotMatch(source,/\bself-hosted\b/i,
      "self-hosted runner requires separate authenticated isolation: "+name);
  }
  // An intentionally poisoned workflow must be rejected even when not one
  // of the two auditor workflow filenames used by the earlier fixture.
  const adversarial="name: unrelated\njobs:\n  audit:\n    runs-on: [self-hosted, Linux]\n";
  assert.match(adversarial,/\bself-hosted\b/i);
});

test("P0 META_PROTOCOL six predecessor checks plus own gate no cycle",()=>{
  const gate="P0-ABS Preauditoria Assistente (precert apenas)";
  const expected=[
    "ContaOS Frontend Zero-Drift",
    "Auditoria de navegador independente (somente leitura) / ContaOS Teste C Independente",
    "ContaOS P0-NR-001 Integridade e Provas",
    "protect-types",
    "Controlador offline Windows",
  ];
  assert.deepEqual([...PRECERT_REQUIRED_CHECKS],expected);
  assert.equal(PRECERT_REQUIRED_CHECKS.length,5);
  assert.equal(PRECERT_REQUIRED_CHECKS.includes("Controlador offline Windows"),true);
  const prerequisites=[...PRECERT_REQUIRED_CHECKS,ADVERSARIAL_V2_CHECK_NAME];
  assert.equal(prerequisites.length,6);
  assert.equal(new Set(prerequisites).size,6);
  assert.equal(prerequisites.includes(gate),false,
    "a gate may not require its own output to be green before running");
  const f=paFixture();
  assert.ok(prerequisites.every(name=>f.checkRuns.some(x=>x.name===name)));
  assert.equal(f.checkRuns.some(x=>x.name===gate),false);
  const result=paCheck(f);
  assert.equal(result.pass,true,"valid predecessor proof permits the gate to reach PASS");
  assert.equal(result.release,"PRE_CERTIFICATION_ONLY");
  // Seven contexts are observed AFTER the gate itself returns success.
  assert.equal(prerequisites.length+1,7);
});

test("P0 FULL_PROTOCOL global checks bound to exact HEAD and issuer",()=>{
  const f=paFixture();
  const req=[...PRECERT_REQUIRED_CHECKS,ADVERSARIAL_V2_CHECK_NAME];
  assert.equal(req.length,6);
  for(const name of req)
    assert.equal(classifyPrecertReadiness(f.checkRuns,name,PA_HEAD).state,"READY",name);
  for(const mutation of [
    x=>x.find(c=>c.name===PRECERT_REQUIRED_CHECKS[0]).head_sha="a".repeat(40),
    x=>x.find(c=>c.name===PRECERT_REQUIRED_CHECKS[0]).app.id=0,
    x=>x.find(c=>c.name===PRECERT_REQUIRED_CHECKS[0]).conclusion="skipped",
    x=>x.find(c=>c.name===PRECERT_REQUIRED_CHECKS[0]).status="queued",
  ]){
    const altered=structuredClone(f.checkRuns);mutation(altered);
    assert.notEqual(classifyPrecertReadiness(altered,PRECERT_REQUIRED_CHECKS[0],PA_HEAD).state,
      "READY");
  }
});

test("P0 FULL_PROTOCOL controller read-only permissions cannot grant write",()=>{
  const source=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const m=/\npermissions:\n((?:  [a-z-]+: [a-z]+\n)+)/.exec(source);
  assert.ok(m,"explicit permission allowlist missing");
  const items=m[1].trim().split("\n").map(x=>x.trim()).sort();
  const expected=["contents: read","checks: read","actions: read","pull-requests: read","issues: read"].sort();
  assert.deepEqual(items,expected);
  for(const change of ["pull-requests: write","actions: write"]){
    const tampered=source.replace(change.replace("write","read"),change);
    const k=/\npermissions:\n((?:  [a-z-]+: [a-z]+\n)+)/.exec(tampered);
    assert.notDeepEqual(k[1].trim().split("\n").map(x=>x.trim()).sort(),expected);
  }
});
test("P0 FULL_PROTOCOL suite output cannot be accepted from names alone",()=>{
  const variants=[
    "# tests 2\n# pass 2\n# fail 0\n# skipped 0\n# cancelled 0\n",
    "ok 1 - first\n# tests 2\n# pass 2\n# fail 0\n# skipped 0\n# cancelled 0\n",
    "ok 1 - first\nnot ok 2 - failed\n# tests 2\n# pass 1\n# fail 1\n# skipped 0\n# cancelled 0\n",
  ];
  for(const t of variants)
    assert.equal(parseFullProtocolSuiteResult("rca",{status:0,stdout:t}).passed,false);
  const good="ok 1 - first\nok 2 - second\n# tests 2\n# pass 2\n# fail 0\n# skipped 0\n# cancelled 0\n";
  const result=parseFullProtocolSuiteResult("rca",{status:0,stdout:good});
  assert.equal(result.passed,true);
  assert.deepEqual(result.successfulNames,["first","second"]);
  assert.equal(parseFullProtocolSuiteResult("rca",{status:1,stdout:good}).passed,false);
});


test("P0 FULL_PROTOCOL 100% of mapped authorization conditions require executed PASS",()=>{
  const protocol=readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8");
  const tests={python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
    rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
    queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")};
  const source=readFileSync("scripts/p0-rca-impact-gate.mjs","utf8");
  const workflow=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const manifest={full_diff:true,ativacao_autorizada:false,files:[...PA_FILES]};
  const coverage=auditFullProtocolCoverage({protocol,tests,source,workflow,manifest,
    mission:{activation_authorized:false},paths:[...PA_FILES]});
  assert.equal(coverage.verdict,"COVERAGE_MAPPED_NOT_EXECUTED",JSON.stringify(coverage.issues));
  const suiteKey=x=>x.source.includes("mission_supervisor")?"python":
    x.source.includes("merge-group-context")?"queue":"rca";
  const suites=Object.fromEntries(["python","rca","queue"].map(k=>{
    const names=[...new Set(coverage.rows.filter(x=>x.source&&suiteKey(x)===k)
      .map(x=>x.witness))];
    return [k,{exitCode:0,passed:true,successfulNames:names,executed:names.length,
      outputSha256:"a".repeat(64)}];
  }));
  const target={head:PA_HEAD,base:PA_BASE,checkoutSha:PA_HEAD};
  const valid=attestFullProtocolExecutions(coverage,suites,target);
  assert.equal(valid.verdict,"EXECUTED_PASS_FOR_BUILD_ONLY",JSON.stringify(valid.issues));
  assert.equal(valid.rows.filter(x=>x.source&&x.scope==="BUILD"&&
    x.execution!=="EXECUTED_PASS").length,0);
  const activation=valid.rows.filter(x=>x.scope==="BUILD_NEGATIVE_PROOF_ACTIVATION_EXTERNAL");
  assert.ok(activation.length>=11,"privileged activation is never certified by synthetic tests");
  assert.ok(activation.every(x=>x.execution==="BUILD_NEGATIVE_PASS_ACTIVATION_BLOCKED"));
  assert.equal(valid.activationBlocked,activation.length);
  const independent=valid.rows.filter(x=>x.scope==="BUILD_NEGATIVE_PROOF_STAGE_REVIEW_PENDING");
  assert.deepEqual(independent.map(x=>x.id).sort(),[
    "PLAN-S3-RULE-05","PLAN-S3-RULE-06","S5.1:Revisão independente"].sort(),
    "PLAN §3 technical review and post-merge CERTIFIED require stage-specific material proof");
  assert.equal(valid.independentAuditPending,3);
  assert.equal(valid.independentAuditPendingStage,"PROD");
  assert.equal(valid.stageReviewPending,3);
  assert.ok(independent.every(x=>x.required_review_by_stage.PRE_PROD==="ASSISTED_PRE_PROD"&&x.required_review_by_stage.PROD==="INDEPENDENT"));
  assert.ok(independent.every(x=>
    x.execution==="BUILD_NEGATIVE_PASS_STAGE_REVIEW_PENDING" &&
    valid.external.some(e=>e.requirement===x.id &&
      e.status==="BLOCKED_EXTERNAL_FOR_STAGE_REVIEW")),
    "none of three historical review obligations may be self-certified");
  assert.equal(valid.executed+valid.activationBlocked+valid.stageReviewPending,
    valid.requirements);
  assert.ok(activation.every(x=>valid.external.some(e=>e.requirement===x.id &&
    e.status==="BLOCKED_EXTERNAL_FOR_ACTIVATION")));
  assert.ok(valid.external.length>=4);
  assert.ok(valid.external.every(x=>[
    "BLOCKED_EXTERNAL_FOR_ACTIVATION","BLOCKED_EXTERNAL_FOR_STAGE_REVIEW"
  ].includes(x.status)));
  // A successful test with the expected words embedded later in its title
  // is NOT the canonical executable witness for that requirement.
  // Prevent a generic or unrelated test name from laundering multiple gates.
  const forgedNames=structuredClone(suites);
  for(const suite of Object.values(forgedNames)){
    suite.successfulNames=suite.successfulNames.map(name=>"UNRELATED TEST: "+name);
  }
  assert.equal(attestFullProtocolExecutions(coverage,forgedNames,target).verdict,
    "CHANGES_REQUESTED","substring-only witness must not certify BUILD");
  // A composite section MUST have its complete constituent evidence.
  // A green last layer or last lens cannot stand in for the whole obligation.
  const cases=[
    ["S5.5:Dez camadas, sempre na ordem","rca","P0 V2 LAYER 01:"],
    ["S5.5:Doze perspectivas obrigatórias","rca","P0 V2 LENS security:"],
    ["S5-EVENT-MATRIX","rca","P0 PRE-AUDIT push da #690"],
    ["S5.1:NR-005 / falsificações","rca","NR-005 script adicional fora dos 14 caminhos sempre falha"],
    ["S5.1:WDG-02 / progresso","python","test_watchdog_inactivity_exact_24_hour_boundary"],
  ];
  for(const [id,key,prefix] of cases){
    const missing=structuredClone(suites);
    const orig=missing[key].successfulNames.length;
    missing[key].successfulNames=missing[key].successfulNames.filter(x=>!x.startsWith(prefix));
    assert.ok(missing[key].successfulNames.length<orig,"fixture must remove an executed test");
    missing[key].executed=missing[key].successfulNames.length;
    const decision=attestFullProtocolExecutions(coverage,missing,target);
    assert.equal(decision.rows.find(x=>x.id===id)?.execution,"UNPROVEN",
      "compound obligation "+id+" cannot inherit PASS from a partial set");
    assert.equal(decision.verdict,"CHANGES_REQUESTED");
  }
  const noTest=structuredClone(suites);
  noTest.queue.successfulNames=noTest.queue.successfulNames.filter(x=>!x.includes("N13 prova git real"));
  noTest.queue.executed=noTest.queue.successfulNames.length;
  assert.equal(attestFullProtocolExecutions(coverage,noTest,target).verdict,"CHANGES_REQUESTED");
  const failed=structuredClone(suites);failed.python.exitCode=1;
  assert.equal(attestFullProtocolExecutions(coverage,failed,target).verdict,"CHANGES_REQUESTED");
  const mismatched={...target,head:"invalid"};
  assert.equal(attestFullProtocolExecutions(coverage,suites,mismatched).verdict,"CHANGES_REQUESTED");
});


test("P0 §5.6 semantic completeness never inherits PASS from executable matrix",()=>{
  const matrix={verdict:"EXECUTED_PASS_FOR_BUILD_ONLY",rows:[
    {id:"PLAN-S3-RULE-01",execution:"EXECUTED_PASS"},
    {id:"S5.6:Prova semântica por cláusula",execution:"EXECUTED_PASS"},
  ]};
  const empty=auditNormativeSemanticCompleteness(matrix,{});
  assert.equal(empty.verdict,"INCONCLUSIVE");
  assert.equal(empty.unproven,2);
  assert.equal(empty.sourceExpected,137,
    "all 71 PLAN + 29 amendment + 31 critical atomic + 6 N17 cases are mandatory");
  assert.equal(empty.sourceUnmapped.length,137,
    "an executable matrix alone cannot claim full source coverage");
  assert.equal(empty.sourceComplete,false);
  assert.equal(empty.release,"NO_GO");
  const fields={
    authority:{actor:"implementer",source:"PLAN §3"},
    antecedent:{event:"candidate branch",source:"PLAN §3"},
    outcomes:{positive:{decision:"eligible BUILD",source:"PLAN §3"},
      negative:{decision:"NO_GO",source:"PLAN §3"}},
    interactions:{clauses:["N01","N03"],counterexample:"wrong contract cannot pass"},
    live:{source:"GitHub Actions",url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/123",head:"a".repeat(40)},
    revocation:{trigger:"head change",source:"PLAN §3"},
    boundary:{phase:"BUILD",external:"activation NO_GO"},
  };
  const candidate=auditNormativeSemanticCompleteness(matrix,{
    "PLAN-S3-RULE-01":fields,
    "S5.6:Prova semântica por cláusula":fields,
  });
  assert.equal(candidate.unproven,0);
  assert.equal(candidate.sourceComplete,false,
    "seven axis fields on a partial set may never indicate closed normative scope");
  assert.equal(candidate.sourceUnmapped.length,137);
  assert.equal(candidate.verdict,"INCONCLUSIVE");
  assert.equal(candidate.release,"NO_GO");
  assert.equal(candidate.reviewRequired,true,
    "self-authored seven-field attestations cannot replace independent review");
  for(const [label,change] of [
    ["missing negative effect",x=>delete x.outcomes.negative],
    ["missing positive effect",x=>delete x.outcomes.positive],
    ["missing counterexample",x=>delete x.interactions.counterexample],
    ["missing source LIVE head",x=>delete x.live.head],
    ["invalid source LIVE head",x=>x.live.head="not-a-sha"],
    ["missing revocation source",x=>delete x.revocation.source],
    ["missing external boundary",x=>delete x.boundary.external],
    ["missing authority provenance",x=>delete x.authority.source],
  ]){
    const incomplete=structuredClone(fields);change(incomplete);
    const tested=auditNormativeSemanticCompleteness(matrix,{
      "PLAN-S3-RULE-01":incomplete,
      "S5.6:Prova semântica por cláusula":fields,
    });
    assert.equal(tested.unproven,1,label+" must be structurally UNPROVEN");
    assert.equal(tested.verdict,"INCONCLUSIVE");
  }
  const closedIds=[
    ...[["S3",10],["S31",9],["S4",14],["S5",18],["S6",6],
      ["S7",3],["S8",7],["S9",2],["S10",2]].flatMap(([section,count])=>
      Array.from({length:count},(_,i)=>"PLAN-"+section+"-"+
        String(i+1).padStart(2,"0"))),
    ...Array.from({length:29},(_,i)=>"EMENDA-"+String(i+1).padStart(2,"0")),
    ...Array.from({length:24},(_,i)=>"PLAN-S31-ATOM-A"+String(i+1).padStart(2,"0")),
    ...Array.from({length:7},(_,i)=>"PLAN-S6-RECOVERY-R"+String(i+1).padStart(2,"0")),
    ...["A","B","C","D","E","F"].map(x=>"EMENDA-N17-"+x),
  ];
  assert.equal(closedIds.length,137);
  const closedMatrix={verdict:"EXECUTED_PASS_FOR_BUILD_ONLY",
    rows:closedIds.map(id=>({id,execution:"EXECUTED_PASS"}))};
  const selfClaims=Object.fromEntries(closedIds.map(id=>[id,fields]));
  const selfAttested=auditNormativeSemanticCompleteness(closedMatrix,selfClaims);
  assert.equal(selfAttested.sourceComplete,true);
  assert.equal(selfAttested.sourceUnmapped.length,0);
  assert.equal(selfAttested.unproven,0);
  assert.equal(selfAttested.verdict,"INCONCLUSIVE",
    "137 perfect self-reports still cannot impersonate an independent auditor");
  assert.equal(selfAttested.reviewRequired,true);
  assert.equal(selfAttested.release,"NO_GO");
  const lost=auditNormativeSemanticCompleteness({
    ...closedMatrix,rows:closedMatrix.rows.slice(1)},selfClaims);
  assert.equal(lost.sourceComplete,false,"dropping one protected source must fail closed");
  assert.equal(lost.sourceUnmapped.length,1);
  assert.equal(lost.verdict,"INCONCLUSIVE");
  for(const missing of Object.keys(fields)){
    const mutant={...fields};delete mutant[missing];
    const result=auditNormativeSemanticCompleteness(matrix,{
      "PLAN-S3-RULE-01":mutant,
      "S5.6:Prova semântica por cláusula":fields,
    });
    assert.equal(result.unproven,1,"missing axis "+missing+" must fail closed");
    assert.equal(result.verdict,"INCONCLUSIVE");
  }
});

test("P0 PLAN protected ten mission rules require ten distinct BUILD witnesses",()=>{
  const protocol=readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8");
  const tests={python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
    rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
    queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")};
  const source=readFileSync("scripts/p0-rca-impact-gate.mjs","utf8");
  const workflow=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const manifest={full_diff:true,ativacao_autorizada:false,files:[...PA_FILES]};
  const coverage=auditFullProtocolCoverage({protocol,tests,source,workflow,manifest,
    mission:{activation_authorized:false},paths:[...PA_FILES]});
  const required=Array.from({length:10},(_,i)=>"PLAN-S3-RULE-"+String(i+1).padStart(2,"0"));
  for(const id of required){
    const row=coverage.rows.find(x=>x.id===id);
    assert.ok(row,"protected PLAN rule missing from normative evidence: "+id);
    const activation=new Set(["02","04","09"]);
    const independent=new Set(["05","06"]);
    const n=id.slice(-2);
    const expected=activation.has(n)?"BUILD_NEGATIVE_PROOF_ACTIVATION_EXTERNAL":
      independent.has(n)?"BUILD_NEGATIVE_PROOF_STAGE_REVIEW_PENDING":"BUILD";
    assert.equal(row.scope,expected,
      "PLAN §3 rule "+n+" must not be counted as operational certification");
    assert.equal(row.status,"TEST_DECLARED_NOT_EXECUTED");
  }
  assert.equal(new Set(required).size,10);
  const activationIds=[
    "PLAN-S3.1-APP-IDENTITY","PLAN-S3.1-QUEUE",
    "PLAN-S3.1-STATUS-API","PLAN-S3.1-GROUP-AUTH",
    "PLAN-S3.1-OWNER-REVIEW","PLAN-S3.1-LIVE-TRIAL",
    "PLAN-S3.1-ADMIN-AUTH",
  ];
  for(const id of activationIds){
    const row=coverage.rows.find(x=>x.id===id);
    assert.ok(row,"protected PLAN 3.1 activation obligation omitted: "+id);
    assert.equal(row.scope,"BUILD_NEGATIVE_PROOF_ACTIVATION_EXTERNAL",
      "a synthetic negative cannot be represented as real activation");
    assert.equal(row.status,"TEST_DECLARED_NOT_EXECUTED");
  }
});

test("P0 META_PROTOCOL vacuous passed witness with unchanged name never proves semantics",()=>{
  const protocol=readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8");
  const tests={python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
    rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
    queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")};
  const source=readFileSync("scripts/p0-rca-impact-gate.mjs","utf8");
  const workflow=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const manifest={full_diff:true,ativacao_autorizada:false,files:[...PA_FILES]};
  const args={protocol,tests,source,workflow,manifest,
    mission:{activation_authorized:false},paths:[...PA_FILES]};
  const baseline=auditFullProtocolCoverage(args);
  assert.equal(baseline.verdict,"COVERAGE_MAPPED_NOT_EXECUTED",JSON.stringify(baseline.issues));
  const exact=[
    "    def test_N17_revoked_specific_authorization_cannot_pass(self):",
    "        e = evidence(); e[\"owner_authorization\"][\"revoked\"] = True",
    "        self.assertIn(\"N17\", codes(mod.evaluate(contract(), e)))",
  ].join("\n");
  assert.ok(tests.python.includes(exact),"expected reviewed source of witness");
  const substituted=tests.python.replace(exact,[
    "    def test_N17_revoked_specific_authorization_cannot_pass(self):",
    "        pass  # Name kept, assertion removed: vacuous successful test",
  ].join("\n"));
  assert.notEqual(substituted,tests.python);
  const result=auditFullProtocolCoverage({...args,tests:{...tests,python:substituted}});
  assert.equal(result.verdict,"CHANGES_REQUESTED",
    "a renamed or assertion-free witness must invalidate the reviewed proof");
  assert.ok(result.issues.some(x=>x.includes("SEMANTIC_SOURCE_BLOB")),
    JSON.stringify(result.issues));
});

test("P0 META_PROTOCOL root obligations must reject omitted or added clauses",()=>{
  const protocol=readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8");
  const tests={python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
    rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
    queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")};
  const source=readFileSync("scripts/p0-rca-impact-gate.mjs","utf8");
  const workflow=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const manifest={full_diff:true,ativacao_autorizada:false,files:[...PA_FILES]};
  const args={protocol,tests,source,workflow,manifest,
    mission:{activation_authorized:false},paths:[...PA_FILES]};
  const valid=auditFullProtocolCoverage(args);
  assert.equal(valid.verdict,"COVERAGE_MAPPED_NOT_EXECUTED",JSON.stringify(valid.issues));
  assert.ok(valid.requirements>=180);
  const fragments=[
    ["não aprova PR, não publica status e não executa merge","pode aprovar PR"],
    ["NO-GO"+String.fromCharCode(96)+" de ativação: independente","PASS de ativação: independente"],
    ["N17(c)=BLOCKED_EXTERNAL","N17(c)=PASS"],
    ["revogação de autorização mesmo após","revogação dispensada mesmo após"],
    ["não editar "+String.fromCharCode(96)+"src/","pode editar src/"],
  ];
  const mutants=fragments.map(([a,b])=>protocol.replace(a,b));
  mutants.push(protocol+"\nNova obrigação administrativa ainda não cadastrada.");
  for(const candidate of mutants){
    assert.notEqual(candidate,protocol);
    const result=auditFullProtocolCoverage({...args,protocol:candidate});
    assert.equal(result.verdict,"CHANGES_REQUESTED");
    assert.ok(result.issues.some(x=>x.startsWith("META_PROTOCOL:")),
      JSON.stringify(result.issues));
  }
});

test("P0 FULL_PROTOCOL matrix is fail-closed for absent N17 and missing critical control",()=>{
  const protocol=readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8");
  const tests={python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
    rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
    queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")};
  const source=readFileSync("scripts/p0-rca-impact-gate.mjs","utf8");
  const workflow=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  const manifest={full_diff:true,ativacao_autorizada:false,files:[...PA_FILES]};
  const fixture={protocol,tests,source,workflow,manifest,
    mission:{activation_authorized:false},paths:[...PA_FILES]};
  const ok=auditFullProtocolCoverage(fixture);
  assert.equal(ok.verdict,"COVERAGE_MAPPED_NOT_EXECUTED",JSON.stringify(ok.issues));
  assert.ok(ok.requirements>=55,"integral protocol matrix not just old findings");
  const missing=auditFullProtocolCoverage({...fixture,tests:{...tests,
    python:tests.python.replaceAll("test_N17_","test_NEUTRALIZED_")}});
  assert.equal(missing.verdict,"CHANGES_REQUESTED");
  assert.ok(missing.issues.some(x=>x.includes("N17")));
  const omitted=auditFullProtocolCoverage({...fixture,
    source:source.replaceAll("downloadPrecertArtifactDigest","OMITTED_ZIP")});
  assert.equal(omitted.verdict,"CHANGES_REQUESTED");
  assert.ok(omitted.issues.some(x=>x.includes("ZIP_REAL_BYTES")));
  const unauthorized=auditFullProtocolCoverage({...fixture,
    mission:{activation_authorized:true}});
  assert.equal(unauthorized.verdict,"CHANGES_REQUESTED");
  const falsifications=[
    "PR_ERRADA","ASSOCIACAO_AUSENTE","SQUASH","DOCUMENTO_EXTRA",
    "SCRIPT_EXTRA","RENOMEACAO","MODO_GIT",
  ];
  const provedIds=ok.rows.map(x=>x.id);
  for(const name of falsifications)
    assert.ok(provedIds.includes("S5.1:NR-005-FALSIFICACAO:"+name),
      "each distinct falsification needs its own executed witness: "+name);
  for(const name of [
    "FALHA_CI","CHECKS_AUSENTES","STALL_EXATO_2H",
    "INATIVIDADE_EXATA_24H","DIAGNOSTICO_SEM_AUTORIDADE",
  ]){
    assert.ok(provedIds.includes("S5.1:WDG02-PROGRESSO:"+name),
      "all independent watchdog progress conditions require named evidence: "+name);
  }


});

test("P0 META_PROTOCOL authoritative PLAN and amendment must match protected Git blobs",()=>{
  const base="e007c4bad8f2c66c489c55e4752b71bb19c5ced0";
  const manifest=JSON.parse(execFileSync("git",["show",base+
    ":docs/frontend/planos/P0_GOV_PLAN_690.json"],{encoding:"utf8"}));
  const plan=execFileSync("git",["show",base+":"+manifest.plan_documento],
    {encoding:"utf8"});
  const amendment=execFileSync("git",["show",base+":"+manifest.emenda_fila],
    {encoding:"utf8"});
  const canonical=execFileSync("git",["show",base+
    ":docs/frontend/governanca/PROTOCOLO_ORQUESTRACAO_AUDITORIA_AUTOMATIZADA_4_1.md"],
    {encoding:"utf8"});
  const proof=attestProtectedNormativeSources({manifest,plan,amendment,canonical});
  assert.equal(proof.verdict,"PASS",JSON.stringify(proof.issues));
  assert.equal(proof.activationAuthorized,false);
  for(const mutation of [
    x=>x.manifest={...x.manifest,ativacao_autorizada:true},
    x=>x.manifest={...x.manifest,plan_blob:"a".repeat(40)},
    x=>x.plan=x.plan+"silently added exception",
    x=>x.amendment=x.amendment.replace("autoria terceira","autoria da PR"),
    x=>x.manifest={...x.manifest,emenda_fila:"docs/foreign.md"},
    x=>x.canonical=null,
    x=>x.canonical=x.canonical.replace("Antes de enviar `APPROVE`","Envie `APPROVE`"),
  ]){
    const f={manifest:structuredClone(manifest),plan,amendment,canonical};
    mutation(f);
    const result=attestProtectedNormativeSources(f);
    assert.equal(result.verdict,"CHANGES_REQUESTED",JSON.stringify(result));
    assert.ok(result.issues.length>0);
  }
});

test("P0 META_PROTOCOL exhaustive cross-clause seven-dimensional authorization model",()=>{
  const versions=["v2","v1"];
  const reviews=["none","commented","changes_requested"];
  const statuses=["success","queued","failure"];
  const activation=[false,true];
  const artifacts=["valid","expired"];
  const freshness=["current","stale"];
  const issuers=["trusted","foreign"];
  let total=0,positive=0,negative=0;
  for(const version of versions)
  for(const review of reviews)
  for(const status of statuses)
  for(const activationAuthorized of activation)
  for(const art of artifacts)
  for(const head of freshness)
  for(const issuer of issuers){
    const f=paFixture();
    if(version==="v1"){f.record.schema="contaos.assistant-preaudit.v1";setPaRecord(f);}
    if(review!=="none")f.reviews=[{id:500,commit_id:PA_HEAD,
      user:{login:"Edivan5002"},
      state:review==="commented"?"COMMENTED":"CHANGES_REQUESTED",
      submitted_at:"2026-11-21T20:00:00Z"}];
    if(status!=="success"){
      const current=f.checkRuns.find(x=>x.name===ADVERSARIAL_V2_CHECK_NAME);
      current.status=status==="queued"?"queued":"completed";
      current.conclusion=status==="queued"?null:"failure";
    }
    f.manifest.ativacao_autorizada=activationAuthorized;
    if(art==="expired")f.artifact.expired=true;
    if(head==="stale")f.currentMain="f".repeat(40);
    if(issuer==="foreign")f.checkRuns[0].app.id=999;
    const z=paCheck(f);
    const allowed=version==="v2" && review!=="changes_requested" &&
      status==="success" && activationAuthorized===false && art==="valid" &&
      head==="current" && issuer==="trusted";
    assert.equal(z.pass,allowed,
      JSON.stringify({version,review,status,activationAuthorized,art,issues:z.issues}));
    assert.equal(z.release,allowed?"PRE_CERTIFICATION_ONLY":"NO_GO");
    if(allowed)positive++;else negative++;
    total++;
  }
  assert.equal(total,288);
  assert.equal(positive,2);
  assert.equal(negative,286);
});

test("P0 META_PROTOCOL audit verdict transport separation and V1/V2 precedence",()=>{
  const accepted=paFixture();
  const permitted=paCheck(accepted);
  assert.equal(permitted.verdict,"PASS");
  assert.equal(permitted.release,"PRE_CERTIFICATION_ONLY");
  assert.equal(accepted.manifest.ativacao_autorizada,false);
  const legacy=paFixture();
  legacy.record.schema="contaos.assistant-preaudit.v1";
  setPaRecord(legacy);
  const legacyResult=paCheck(legacy);
  assert.equal(legacyResult.pass,false);
  assert.equal(legacyResult.release,"NO_GO");
  assert.equal(legacyResult.verdict,"BLOCKED");
  const revoked=paFixture();
  revoked.reviews=[{id:300,commit_id:PA_HEAD,user:{login:"Edivan5002"},
    state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T19:00:00Z"}];
  const vetoed=paCheck(revoked);
  assert.equal(vetoed.verdict,"BLOCKED");
  assert.equal(vetoed.release,"NO_GO");
  assert.ok(vetoed.issues.some(x=>/CHANGES_REQUESTED/.test(x)));
  const tampered=paFixture();tampered.manifest.ativacao_autorizada=true;
  assert.equal(paCheck(tampered).release,"NO_GO");
  // A transport result is not an independent auditor's fourth/fifth decision.
  assert.notEqual(legacyResult.release,"PRE_CERTIFICATION_ONLY");
});

test("P0 PA positive: recorded assistant PASS exact HEAD/base with 5 CI and visual artifact permits precert only",()=>{
  const f=paFixture(),result=paCheck(f);
  assert.equal(result.pass,true);
  assert.equal(result.verdict,"PASS");
  assert.equal(result.release,"PRE_CERTIFICATION_ONLY");
});
test("P0 PA no assistant verdict means BLOCKED despite 5/5 CI",()=>{
  const f=paFixture(); f.comments=[];
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA CHANGES_REQUESTED after PASS supersedes old record",()=>{
  const f=paFixture();const second=structuredClone(f.comments[0]);
  second.id=18;const payload={...f.record,verdict:"CHANGES_REQUESTED"};
  second.body="<!-- "+ASSISTANT_PREAUDIT_MARKER+"\n"+JSON.stringify(payload)+"\n-->";
  f.comments.push(second);assert.equal(paCheck(f).pass,false);
});
test("P0 PA author is validated by GitHub, not by the body",()=>{
  const f=paFixture();f.comments[0].user.login="unexpected-author";
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA stale HEAD or stale base invalidates PASS immediately",()=>{
  for(const key of ["expectedHead","expectedBase"]){
    const f=paFixture();f[key]="f".repeat(40);
    assert.equal(paCheck(f).pass,false,key);
  }
});
test("P0 PA manifesto full diff must match exactly all 14 paths",()=>{
  const f=paFixture();f.paths.push("scripts/unauthorized.mjs");
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA protected manifest mutated by PR cannot be accepted",()=>{
  const f=paFixture();f.paths[0]="docs/frontend/planos/P0_GOV_PLAN_690.json";
  f.manifest.files[0]=f.paths[0];
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA missing/duplicate required CI never releases precert",()=>{
  for(const mutator of [
    f=>f.checkRuns.pop(),
    f=>f.checkRuns.push({...f.checkRuns[0],id:999}),
  ]){
    const f=paFixture();mutator(f);assert.equal(paCheck(f).pass,false);
  }
});
test("P0 PA check with foreign App is not GitHub Actions check",()=>{
  const f=paFixture();f.checkRuns[0].app.id=987;
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA neutral/skipped check is not success",()=>{
  for(const conclusion of ["neutral","skipped","failure"]){
    const f=paFixture();f.checkRuns[0].conclusion=conclusion;
    assert.equal(paCheck(f).pass,false);
  }
});
test("P0 PA check with old SHA or missing id cannot certify same HEAD",()=>{
  const f=paFixture();f.checkRuns[0].head_sha="f".repeat(40);
  assert.equal(paCheck(f).pass,false);
  f.checkRuns[0].head_sha=PA_HEAD;f.checkRuns[0].id=null;
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA altered report cannot pass SHA256 evidence",()=>{
  const f=paFixture();f.record.report+="altered after report hash";
  setPaRecord(f);assert.equal(paCheck(f).pass,false);
});
test("P0 PA incomplete criteria do not pass even with correct hash",()=>{
  const f=paFixture();f.record.criteria.negative_tests="NOT_EXECUTED";
  setPaRecord(f);assert.equal(paCheck(f).pass,false);
});
test("P0 PA artifact digest and HEAD must match GitHub API",()=>{
  const f=paFixture();f.artifact.digest="sha256:"+"e".repeat(64);
  assert.equal(paCheck(f).pass,false);
  f.artifact.digest=PA_DIGEST;f.artifact.workflow_run.head_sha="c".repeat(40);
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA PR merged/draft or main moved is not open pre-cert snapshot",()=>{
  for(const property of ["merged","draft"]){
    const f=paFixture();f.pr[property]=true;
    assert.equal(paCheck(f).pass,false);
  }
  const f=paFixture();f.currentMain="f".repeat(40);
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA last structured verdict is authoritative, never PASS substring",()=>{
  const f=paFixture();f.comments[0].body="PASS, check verde, liberado manualmente";
  assert.equal(parseAssistantPreaudit(f.comments[0].body),null);
  assert.equal(paCheck(f).pass,false);
});

test("P0 PA foreign run artifact on same SHA must block",()=>{
  const f=paFixture();f.artifact.workflow_run.id=12345;
  assert.equal(paCheck(f).pass,false);
});
test("P0 PA foreign run attempt or job must block",()=>{
  for (const key of ["run_attempt","job_id"]) {
    const f=paFixture();f.record.artifact[key]=99;
    setPaRecord(f);assert.equal(paCheck(f).pass,false,key);
  }
});
test("P0 PA missing Playwright execution step must block",()=>{
  const f=paFixture();f.testCJob.steps=[{name:"upload",conclusion:"success"}];
  assert.equal(paCheck(f).pass,false);
});

test("P0 adversarial incomplete attempt pagination and failed workflow block",()=>{
  for(const mutate of [
    f=>f.testCAttemptJobs.total_count=2,
    f=>f.testCRun.conclusion="failure",
    f=>f.testCRun.status="in_progress",
  ]){const f=paFixture();mutate(f);assert.equal(paCheck(f).pass,false)}
});
test("P0 adversarial wrong workflow and unrelated PR cannot release",()=>{
  for(const mutate of [
    f=>f.testCRun.path=".github/workflows/unrelated.yml",
    f=>f.testCRun.pull_requests[0].number=691,
    f=>f.testCRun.pull_requests[0].base.sha="f".repeat(40),
    f=>f.testCAttemptJobs.jobs[0].id=999,
    f=>f.testCRun.run_attempt=2,
    f=>f.checkRuns.find(x=>x.name.includes("Teste C")).details_url="https://evil.example/actions/runs/777/job/888",
  ]){const f=paFixture();mutate(f);assert.equal(paCheck(f).pass,false)}
});
test("P0 adversarial upload labeled Teste C is not Playwright proof",()=>{
  const f=paFixture();f.testCJob.steps=[{name:"Upload Teste C evidence",conclusion:"success"}];
  assert.equal(paCheck(f).pass,false);
});

async function paLiveVerification({mutateReadback,manual=false,pending=false,extraV2=null}={}) {
  const f=extraV2?paReviewRerunFixture({state:extraV2}):paFixture();
  if(pending){f.checkRuns[0].status="in_progress";f.checkRuns[0].conclusion=null;f.comments=[];}
  let commentsRead=0, checksRead=0, reviewsRead=0, prReads=0, artifactReads=0;
  const observedPaths=[];
  const fakeApi=async path=>{
    observedPaths.push(path);
    if(path.endsWith("/pulls/690")) {prReads++;const pr=structuredClone(f.pr);if(prReads===2 && mutateReadback==="draft") pr.draft=true;return pr;}
    if(path.endsWith("/git/ref/heads/main")) return {object:{sha:PA_BASE}};
    if(path.endsWith("/commits/"+PA_HEAD+"/check-runs?per_page=100")){
      checksRead++;
      const runs=structuredClone(f.checkRuns);
      if(checksRead===2 && mutateReadback==="checks") runs[0].conclusion="failure";
      if(checksRead===2 && mutateReadback==="newV2fail") runs.find(x=>x.id===990).conclusion="failure";
      return {total_count:runs.length,check_runs:runs};
    }
    if(path.endsWith("/actions/artifacts/9001")) {artifactReads++;const art=structuredClone(f.artifact);if(artifactReads===2 && mutateReadback==="artifact") art.expired=true;return art;}
    if(path.endsWith("/actions/jobs/888")) return f.testCJob;
    if(path.endsWith("/actions/jobs/889")) return f.receiptV2Job??f.v2Job;
    if(path.endsWith("/actions/jobs/990")) return f.v2Job;
    for(const [i,id] of [44880700882,44880711676].entries()){
      if(path.endsWith("/actions/runs/"+id)) return f.redProvenance[i].run;
      if(path.endsWith("/actions/runs/"+id+"/jobs?per_page=100")) return f.redProvenance[i].jobs;
    }
    if(path.endsWith("/actions/runs/777")) return f.testCRun;
    if(path.endsWith("/actions/runs/777/attempts/1/jobs?per_page=100"))
      return f.testCAttemptJobs;
    throw Error("unmocked GitHub GET "+path);
  };
  const fakeList=async path=>{
    if(path.endsWith("/pulls/690/reviews")){
      reviewsRead++;
      const reviews=structuredClone(f.reviews);
      if((reviewsRead===2 && mutateReadback==="reviews") ||
         (reviewsRead===3 && mutateReadback==="postZipReview"))
        reviews.push({id:81,commit_id:PA_HEAD,user:{login:"Edivan5002"},
          state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T21:00:00Z"});
      return reviews;
    }
    if(path.endsWith("/pulls/690/files"))
      return f.paths.map(filename=>({filename,status:"modified"}));
    if(path.endsWith("/issues/690/comments")){
      commentsRead++;
      const comments=structuredClone(f.comments);
      if(commentsRead===2 && mutateReadback==="comments") {
        const next=structuredClone(comments[0]);next.id=19;
        next.body=next.body.replace('"verdict":"PASS"','"verdict":"CHANGES_REQUESTED"');
        comments.push(next);
      }
      return comments;
    }
    throw Error("unmocked GitHub list "+path);
  };
  const outcome=await verifyAssistantPrecertInGithub({
    token:"fixture-only",api:fakeApi,list:fakeList,
    originVerify:async()=>true,
    zipDigest:async()=>{
      if(mutateReadback==="zipMissing")throw Error("404 missing ZIP");
      if(mutateReadback==="zipMismatch")return {digest:"sha256:"+"f".repeat(64),bytes:1024};
      return {digest:f.artifact.digest,bytes:1024};
    },
    baseManifest:()=>f.manifest,
    // Synthetic API fixture: no real Git snapshot; real origin is tested separately.
    resolveFullDiffContext:()=>undefined,
    env:{GITHUB_EVENT_NAME:manual?"workflow_dispatch":"pull_request",
      GITHUB_REF:manual?"refs/heads/build/p0-abs-fiscal-universal":"refs/pull/690/merge",
      GITHUB_SHA:PA_HEAD,
      GITHUB_REPOSITORY:"contaos999999/contaos-hml-control",
      INPUT_PREAUDIT_PR:"690",INPUT_PREAUDIT_HEAD:PA_HEAD,INPUT_PREAUDIT_BASE:manual?"":PA_BASE},
  });
  if(pending) outcome.provenanceCalls=observedPaths.filter(p=>
    /\/actions\/(artifacts|jobs|runs)\//.test(p)).length;
  return outcome;
}
test("P0 adversarial GitHub live verified snapshot can release precert only",async()=>{
  const o=await paLiveVerification();
  assert.equal(o.pass,true,JSON.stringify(o));
  assert.equal(o.release,"PRE_CERTIFICATION_ONLY");
});
test("P0 FULL_PROTOCOL ZIP mismatch and missing ZIP cannot certify",async()=>{
  for(const scenario of ["zipMismatch","zipMissing"]){
    const o=await paLiveVerification({mutateReadback:scenario});
    assert.equal(o.pass,false,scenario);
    assert.equal(o.release,"NO_GO",scenario);
    assert.match(o.issues.join(" "),/ZIP:/,scenario);
  }
});
test("P0 FULL_PROTOCOL late veto after ZIP bytes must fail final authorization readback",async()=>{
  const o=await paLiveVerification({mutateReadback:"postZipReview"});
  assert.equal(o.pass,false,JSON.stringify(o));
  assert.equal(o.release,"NO_GO");
  assert.match(o.issues.join(" "),/POST_ZIP_READBACK/);
});
test("P0 adversarial new CHANGES_REQUESTED during async API collection blocks",async()=>{
  const o=await paLiveVerification({mutateReadback:"comments"});
  assert.equal(o.pass,false);
  assert.match(o.issues.join(" "),/parecer\/checks changed/);
  assert.equal(o.release,"NO_GO");
});
test("P0 adversarial required CI changes during async API collection blocks",async()=>{
  const o=await paLiveVerification({mutateReadback:"checks"});
  assert.equal(o.pass,false);
  assert.match(o.issues.join(" "),/parecer\/checks changed/);
  assert.equal(o.release,"NO_GO");
});

test("P0 fixture isolation: prior hostile mutation cannot poison later positive",()=>{
  const hostile=paFixture();
  hostile.manifest.files[0]="docs/frontend/planos/P0_GOV_PLAN_690.json";
  const independent=paFixture();
  assert.equal(independent.manifest.files[0],PA_FILES[0]);
  assert.equal(paCheck(independent).pass,true);
});

test("P0 V2 RED: stale ZIP from previous attempt in same run must never release",()=>{
  const f=paFixture();
  f.artifact.name="contaos-teste-c-777-0";
  assert.equal(paCheck(f).pass,false);
});
test("P0 V2 RED: present attempt without producer artifact name must block",()=>{
  const f=paFixture();
  f.artifact.name="contaos-teste-c-777-2";
  assert.equal(paCheck(f).pass,false);
});
test("P0 V2 RED: parent check PASS is not durable authorization after later veto",()=>{
  const f=paFixture();
  const later=structuredClone(f.comments[0]);
  later.id=999;
  later.body=later.body.replace('"verdict":"PASS"','"verdict":"CHANGES_REQUESTED"');
  f.comments.push(later);
  assert.equal(paCheck(f).pass,false);
});

test("P0 V2 negative: no auto PASS from legacy 8 dimensions",()=>{
  for(const mutate of [
    f=>delete f.record.adversarial_v2,
    f=>f.record.adversarial_v2.lenses.lifecycle="NOT_TESTED",
    f=>f.record.adversarial_v2.second_pass="CHANGES_REQUESTED",
    f=>f.record.adversarial_v2.meta_audit="BLOCKED",
    f=>f.record.adversarial_v2.red_runs=[],
    f=>f.record.adversarial_v2.head="f".repeat(40),
  ]){const f=paFixture();mutate(f);setPaRecord(f);
    assert.equal(paCheck(f).pass,false);
    assert.match(paCheck(f).issues.join(" "),/parecer V2/);
  }
});

test("P0 NR-006 RED live: native COMMENTED rerun with 2 green jobs can release",async()=>{
  const out=await paLiveVerification({extraV2:"success"});
  assert.equal(out.pass,true,JSON.stringify(out));
  assert.equal(out.release,"PRE_CERTIFICATION_ONLY");
});
test("P0 NR-006 RED live: pending latest rerun must not reuse old passing job",async()=>{
  const out=await paLiveVerification({extraV2:"queued"});
  assert.equal(out.pass,false);
  assert.equal(out.release,"NO_GO");
});
test("P0 NR-006 RED live: changed newer check at readback revokes green",async()=>{
  const out=await paLiveVerification({extraV2:"success",mutateReadback:"newV2fail"});
  assert.equal(out.pass,false);
  assert.equal(out.release,"NO_GO");
});

test("P0 V2 API rate 403 is transient only with authenticated reset and remaining zero",()=>{
  const headers=map=>({get:name=>map[name] ?? null});
  const path="/repos/contaos999999/contaos-hml-control/git/ref/heads/main";
  const primary=classifyGithubReadError(403,headers({
    "x-ratelimit-remaining":"0","x-ratelimit-reset":"1795255200",
    "x-github-request-id":"rate-001",
  }),path);
  assert.equal(primary.rateLimited,true);
  assert.equal(primary.reset_at,"1795255200");
  assert.match(primary.message,/remaining=0 reset-at=1795255200/);
  assert.ok(!primary.message.includes("Bearer"));
  for(const item of [
    [403,{"x-ratelimit-remaining":"100","x-ratelimit-reset":"1795255200"}],
    [403,{"x-ratelimit-remaining":"0","x-ratelimit-reset":"not-epoch"}],
    [401,{"x-ratelimit-remaining":"0","x-ratelimit-reset":"1795255200"}],
  ]) assert.equal(classifyGithubReadError(item[0],headers(item[1]),path).rateLimited,false);
});

test("P0 V2 NR-006 avoid API storm while current CI or comment is incomplete",async()=>{
  const result=await paLiveVerification({pending:true});
  assert.equal(result.pass,false);
  assert.equal(result.release,"NO_GO");
  assert.equal(result.provenanceCalls,0,"no Actions GET before required CI and receipt");
  assert.match(result.issues.join(" "),/PENDENTE:.*check ainda em execucao/);
  assert.match(result.issues.join(" "),/parecer estruturado V2/);
});

test("P0 V2 live consumer dispatch verifies current PR rather than stale CI verdict",async()=>{
  const valid=await paLiveVerification({manual:true});
  assert.equal(valid.pass,true,JSON.stringify(valid));
  const revoked=await paLiveVerification({manual:true,mutateReadback:"comments"});
  assert.equal(revoked.pass,false);
  assert.equal(revoked.release,"NO_GO");
});

test("P0 V2 formal independent review veto invalidates internal PASS on same HEAD",()=>{
  const f=paFixture();f.reviews=[{id:100,commit_id:PA_HEAD,
    user:{login:"Edivan5002"},state:"CHANGES_REQUESTED",
    submitted_at:"2026-11-21T20:00:00Z"}];
  assert.equal(paCheck(f).pass,false);
  assert.match(paCheck(f).issues.join(" "),/CHANGES_REQUESTED/);
});
test("P0 V2 formal veto submitted while API reads must invalidate",async()=>{
  const f=await paLiveVerification({mutateReadback:"reviews"});
  assert.equal(f.pass,false);
  assert.match(f.issues.join(" "),/changed during pre-cert/);
});


test("P0 V2 RED NR-006: COMMENTED must not supersede CHANGES_REQUESTED",()=>{
  const f=paFixture();
  f.reviews=[
    {id:50,commit_id:PA_HEAD,user:{login:"independent"},state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T12:00:00Z"},
    {id:51,commit_id:PA_HEAD,user:{login:"independent"},state:"COMMENTED",submitted_at:"2026-11-21T13:00:00Z"},
  ];
  assert.equal(paCheck(f).pass,false,"COMMENTED must not clear formal veto");
});
test("P0 V2 RED NR-006: APPROVED or DISMISSED are explicit decision transitions",()=>{
  for(const resolution of ["APPROVED","DISMISSED"]){
    const f=paFixture();f.reviews=[
      {id:50,commit_id:PA_HEAD,user:{login:"independent"},state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T12:00:00Z"},
      {id:51,commit_id:PA_HEAD,user:{login:"independent"},state:"COMMENTED",submitted_at:"2026-11-21T12:30:00Z"},
      {id:52,commit_id:PA_HEAD,user:{login:"independent"},state:resolution,submitted_at:"2026-11-21T13:00:00Z"},
    ];
    assert.equal(paCheck(f).pass,true,resolution);
  }
});
test("P0 V2 RED NR-006: draft flipping during readback must revoke",async()=>{
  const result=await paLiveVerification({mutateReadback:"draft"});
  assert.equal(result.pass,false);
  assert.equal(result.release,"NO_GO");
});
test("P0 V2 RED NR-006: artifact expires between reads must revoke",async()=>{
  const result=await paLiveVerification({mutateReadback:"artifact"});
  assert.equal(result.pass,false);
  assert.equal(result.release,"NO_GO");
});


const CAUSAL_ARTIFACT_VULNERABLE_SHA="7e34fe416c30ae38d384aef3084165b2f2e1ffee";
const CAUSAL_REVIEW_VULNERABLE_SHA="caa351c68a197fec3c7e6a95b8a7de4cfcc9845e";
async function historicalGate(sha){
  assert.match(sha,/^[a-f0-9]{40}$/);
  execFileSync("git",["merge-base","--is-ancestor",sha,"HEAD"],{timeout:15000});
  const pinnedBlob=sha===CAUSAL_ARTIFACT_VULNERABLE_SHA
    ? "38072d1d3a940d2f722f3e42d1475ab9cb5a04c5"
    : sha===CAUSAL_REVIEW_VULNERABLE_SHA
      ? "a85931fbe7215712b2df6d95366f41cc63b7cd29" : null;
  assert.ok(pinnedBlob,"unrecognized vulnerable SHA");
  assert.equal(execFileSync("git",["rev-parse",
    sha+":scripts/p0-rca-impact-gate.mjs"],{encoding:"utf8",timeout:15000}).trim(),
    pinnedBlob,"historical code blob differs from authenticated immutable source");
  const source=execFileSync("git",["show",sha+":scripts/p0-rca-impact-gate.mjs"],{
    encoding:"utf8",timeout:15000,maxBuffer:5*1024*1024,
  });
  const dependency=pathToFileURL(resolve("scripts/ci/merge-group-context.mjs")).href;
  const rewritten=source.replaceAll('"./ci/merge-group-context.mjs"',JSON.stringify(dependency));
  const dir=mkdtempSync(join(tmpdir(),"contaos-vulnerable-"));
  try {
    const filename=join(dir,"historical.mjs");
    writeFileSync(filename,rewritten);
    return await import(pathToFileURL(filename).href);
  } finally {rmSync(dir,{recursive:true,force:true});}
}
test("P0 V2 CAUSAL_RED artifact_attempt: historical false PASS then GREEN rejects old ZIP",async()=>{
  const vulnerable=await historicalGate(CAUSAL_ARTIFACT_VULNERABLE_SHA);
  const f=paFixture();
  f.record.schema="contaos.assistant-preaudit.v1";
  f.record.criteria=Object.fromEntries(vulnerable.ASSISTANT_PREAUDIT_CRITERIA.map(x=>[x,"PASS"]));
  f.artifact.name="contaos-teste-c-777-0";
  f.comments[0].body="<!-- "+vulnerable.ASSISTANT_PREAUDIT_MARKER+"\n"+
    JSON.stringify(f.record)+"\n-->";
  const before=vulnerable.validateAssistantPrecertRelease(f);
  assert.equal(before.pass,true,"RED: vulnerable commit must incorrectly authorize old attempt artifact: "+JSON.stringify(before));
  const green=paFixture();green.artifact.name=f.artifact.name;
  const after=paCheck(green);
  assert.equal(after.pass,false,"GREEN: present gate must reject old attempt ZIP");
  assert.match(after.issues.join(" "),/artefato/);
});
test("P0 V2 CAUSAL_RED review_comment: historical false PASS then GREEN preserves veto",async()=>{
  const vulnerable=await historicalGate(CAUSAL_REVIEW_VULNERABLE_SHA);
  const f=paFixture();
  f.reviews=[
    {id:40,commit_id:PA_HEAD,user:{login:"auditor"},state:"CHANGES_REQUESTED",
      submitted_at:"2026-11-21T12:00:00Z"},
    {id:41,commit_id:PA_HEAD,user:{login:"auditor"},state:"COMMENTED",
      submitted_at:"2026-11-21T12:30:00Z"},
  ];
  assert.equal(vulnerable.validateAssistantPrecertRelease(f).pass,true,
    "RED: COMMENTED must have erased CHANGES_REQUESTED in historical code");
  const green=paCheck(f);
  assert.equal(green.pass,false,"GREEN: comments must not clear the veto");
  assert.match(green.issues.join(" "),/CHANGES_REQUESTED/);
});

// Executable adversarial V2: one independently reported CI step per layer/lens.
test("P0 V2 LAYER 01: Frozen HEAD and base",async()=>{const f=paFixture(); assert.equal(paCheck(f).pass,true); f.currentMain="f".repeat(40); assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 02: Blind contract reconstruction",async()=>{const f=paFixture(); f.manifest.files[1]="src/rogue.ts"; assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 03: Threat and state mapping",async()=>{const f=paFixture(); f.pr.merged=true; assert.equal(paCheck(f).pass,false); f.pr.merged=false; f.pr.state="closed"; assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 04: Novel adversarial attacks",async()=>{const f=paFixture(); f.artifact.name="contaos-teste-c-777-2"; assert.equal(paCheck(f).pass,false); f.artifact.name="contaos-teste-c-777-1"; f.artifact.workflow_run.id=776; assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 05: RED origin evidence",async()=>{const f=paFixture(); f.record.adversarial_v2.red_runs=[]; setPaRecord(f); assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 06: GREEN negative regression",async()=>{const f=paFixture(); f.checkRuns[0].conclusion="failure"; assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 07: Lifecycle and postdecision revocation",async()=>{const f=paFixture(); f.reviews=[{id:900,commit_id:PA_HEAD,user:{login:"independent"},state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T15:00:00Z"}]; assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 08: Full diff and integrations",async()=>{const f=paFixture(); f.paths.push("scripts/hidden.mjs"); assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 09: Meta-audit detects fabricated coverage",async()=>{const f=paFixture(); f.record.adversarial_v2.meta_audit="NOT_PROVEN"; setPaRecord(f); assert.equal(paCheck(f).pass,false);});
test("P0 V2 LAYER 10: Live gate on exact decision",async()=>{const v=await paLiveVerification({manual:true,mutateReadback:"reviews"}); assert.equal(v.pass,false); assert.equal(v.release,"NO_GO");});
test("P0 V2 LENS security: Privilege boundary",async()=>{const f=paFixture();f.manifest.ativacao_autorizada=true;assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS provenance: Run attempt provenance",async()=>{const f=paFixture();f.artifact.name="contaos-teste-c-777-0";assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS concurrency: Readback race",async()=>{const v=await paLiveVerification({mutateReadback:"checks"});assert.equal(v.pass,false);});
test("P0 V2 LENS lifecycle: Late review veto",async()=>{const v=await paLiveVerification({manual:true,mutateReadback:"reviews"});assert.equal(v.pass,false);});
test("P0 V2 LENS state_machine: Inconsistent state",async()=>{const f=paFixture();f.pr.merged=true;f.pr.state="open";assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS integration: Artifact and job binding",async()=>{const f=paFixture();f.testCAttemptJobs.jobs[0].id=999;assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS resilience: Partial paginated API",async()=>{const f=paFixture();f.testCAttemptJobs.total_count=3;assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS governance: Independent veto",async()=>{const f=paFixture();f.reviews=[{id:9,commit_id:PA_HEAD,user:{login:"independent"},state:"CHANGES_REQUESTED",submitted_at:"2026-11-21T15:00:00Z"}];assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS supply_chain: Foreign check issuer",async()=>{const f=paFixture();f.checkRuns[0].app.id=999;assert.equal(paCheck(f).pass,false);});
test("P0 V2 LENS legitimate_regression: Preserve success path",async()=>{const f=paFixture();assert.equal(paCheck(f).pass,true);const v=await paLiveVerification();assert.equal(v.pass,true);});
test("P0 V2 LENS observability: Do not conceal failure",async()=>{const f=paFixture();f.testCRun.conclusion="failure";const out=paCheck(f);assert.equal(out.pass,false);assert.ok(out.issues.length>0);});
test("P0 V2 LENS operational_environment: Different workflow context",async()=>{const f=paFixture();f.testCRun.path=".github/workflows/unrelated.yml";assert.equal(paCheck(f).pass,false);});

test("P0 V2 probe evidence is authenticated, never self-declared 10+12",()=>{
  for (const change of [
    f=>f.v2Job.steps.splice(3,1),
    f=>f.v2Job.steps[0].conclusion="skipped",
    f=>f.v2Job.steps.push({...f.v2Job.steps[0]}),
    f=>f.v2Job.head_sha="f".repeat(40),
    f=>f.v2Job.id=900,
    f=>f.checkRuns.find(x=>x.name===ADVERSARIAL_V2_CHECK_NAME).conclusion="failure",
    f=>f.checkRuns.find(x=>x.name===ADVERSARIAL_V2_CHECK_NAME).app.id=99,
  ]){const f=paFixture();change(f);const o=paCheck(f);
    assert.equal(o.pass,false);
    assert.match(o.issues.join(" "),/25 provas executaveis/);
  }
});


test("P0 V2 NR-006: case-specific RED proof cannot be relabeled, omitted or reused",()=>{
  for(const mutate of [
    f=>f.record.adversarial_v2.red_cases.pop(),
    f=>f.record.adversarial_v2.red_cases[0].case_id="artifact_attempt",
    f=>f.record.adversarial_v2.red_cases[1].vulnerable_sha=f.record.adversarial_v2.red_cases[0].vulnerable_sha,
    f=>f.record.adversarial_v2.red_cases[2].vulnerable_blob="f".repeat(40),
    f=>f.record.adversarial_v2.red_cases[1].green_head="f".repeat(40),
    f=>f.record.adversarial_v2.red_cases[0].observed="UNRELATED_FAILURE",
    f=>f.record.adversarial_v2.red_cases[1].run_id=999,
    f=>f.v2Job.steps.find(x=>x.name==="P0 V2 CAUSAL_RED review_comment").conclusion="skipped",
  ]){const f=paFixture();mutate(f);setPaRecord(f);
    const o=paCheck(f);assert.equal(o.pass,false);
    assert.match(o.issues.join(" "),/NR-006|25 provas executaveis/);
  }
});

test("P0 V2 RED source cannot be arbitrary failed workflow",()=>{
  for(const mutate of [
    f=>f.redProvenance[0].run.conclusion="success",
    f=>f.redProvenance[0].run.head_sha=PA_HEAD,
    f=>f.redProvenance[0].jobs.jobs[0].steps[0].name="Unrelated build",
    f=>f.redProvenance[0].jobs.total_count=4,
    f=>f.redProvenance[0].run.path=".github/workflows/unrelated.yml",
    f=>f.redProvenance[0].run.pull_requests[0].number=692,
    f=>f.redProvenance[0].run.head_branch="other-branch",
  ]){const f=paFixture();mutate(f);
    const o=paCheck(f);assert.equal(o.pass,false);
    assert.match(o.issues.join(" "),/RED nao vinculado/);
  }
});


function protectedSourceBase() {
  return process.env.INPUT_PREAUDIT_BASE ||
    execFileSync("git", ["rev-parse", "origin/main"], {encoding: "utf8"}).trim();
}

test("P0 SEMANTIC SOURCE: CSDI proposal preserves the approved source bytes", () => {
  const approved = readP0690ProtectedSources("e007c4bad8f2c66c489c55e4752b71bb19c5ced0");
  const proposed = readP0690ProtectedSources("ee88b81a18882d4810702a1fab0f06f132b5e7c3");
  assert.deepEqual(proposed, approved);
  assert.equal(proposed.normative.activationAuthorized, false);
  assert.throws(() => readP0690ProtectedSources("3ee94171f2fc4cbec2e2d2b6f9efad88fc8ec9ff"));
});

test("P0 SEMANTIC SOURCE: protected PLAN and amendment are byte-bound, comprehensive line inventory remains NO_GO",()=>{
  const snapshots=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const out=inventoryProtectedSemanticLines(snapshots);
  assert.deepEqual(out.issues,[]);
  assert.equal(out.inventory_verified,true);
  assert.equal(out.lines.length,118,"protected textual inventory count must not silently drift");
  assert.equal(new Set(out.lines.map(x=>x.id)).size,out.lines.length);
  assert.ok(out.lines.every(x=>x.line>0 && x.text_sha256.length===64));
  assert.equal(out.semantic_completeness,"INCONCLUSIVE");
  assert.equal(out.release,"NO_GO");
  const sentenceInventory=inventorySemanticSentenceCandidates(out);
  assert.equal(sentenceInventory.partition_verified,true);
  assert.ok(sentenceInventory.candidate_count>out.lines.length);
  assert.equal(sentenceInventory.candidate_count,sentenceInventory.unreviewed);
  assert.equal(sentenceInventory.semantic_completeness,"INCONCLUSIVE");
  assert.match(sentenceInventory.inventory_sha256,/^[a-f0-9]{64}$/);
  const bySource=new Map(out.lines.map(x=>[x.id,x]));
  for(const source of out.lines){
    const chunks=sentenceInventory.candidates.filter(x=>x.source_id===source.id);
    assert.ok(chunks.length>=1);
    let cursor=0;
    for(const chunk of chunks){
      assert.equal(chunk.start,cursor);
      assert.equal(chunk.blob,source.blob);
      assert.equal(chunk.line,source.line);
      assert.equal(chunk.status,"UNREVIEWED");
      cursor=chunk.end;
    }
    assert.equal(cursor,source.text.length);
  }
  const forged=inventorySemanticSentenceCandidates({...out,inventory_verified:false});
  assert.equal(forged.partition_verified,false);
  assert.equal(forged.release,"NO_GO");
  const backlog=buildSevenAxisSemanticBacklog(out);
  const reverse=auditSemanticReverseCoverage(out,backlog);
  assert.equal(reverse.source_count,118);
  assert.equal(reverse.rule_count,137);
  assert.equal(reverse.unproven_rule_count,137);
  assert.equal(reverse.covered_source_count+reverse.uncovered_source_count,118);
  assert.equal(reverse.semantic_completeness,"INCONCLUSIVE");
  assert.equal(reverse.release,"NO_GO");
  assert.equal(reverse.invalid.length,0);
  assert.equal(reverse.uncovered_source_count,18);
  assert.ok(reverse.uncovered.every(x=>
    !!x.category&&x.assessment==="REQUIRES_STAGE_SEMANTIC_REVIEW"&&
    x.semantic_evidence===null&&x.negative_witness===null));
  assert.ok(reverse.uncovered.some(x=>x.category==="FORBIDDEN_SCOPE"));
  assert.ok(reverse.uncovered.some(x=>x.category==="RED_GREEN_SECURITY_GATES"));
  assert.ok(reverse.uncovered.some(x=>x.category==="PROTECTION_AND_REVIEW_AUTHORITY"));
  assert.equal(reverse.semantic_completeness,"INCONCLUSIVE");

  const forgedReverse=structuredClone(backlog);
  forgedReverse.normative_rules[0].source_links=["SRC-FAKE"];
  const rejectedReverse=auditSemanticReverseCoverage(out,forgedReverse);
  assert.equal(rejectedReverse.invalid.length,1);
  assert.ok(rejectedReverse.issues.some(x=>x.includes("INVALID_SOURCE_LINK")));
  assert.equal(rejectedReverse.release,"NO_GO");
  const allMapped=structuredClone(backlog);
  for(const [i,row] of out.lines.entries())
    allMapped.normative_rules[i%allMapped.normative_rules.length].source_links.push(row.id);
  const mapped=auditSemanticReverseCoverage(out,allMapped);
  assert.equal(mapped.uncovered_source_count,0);
  assert.equal(mapped.semantic_completeness,"INCONCLUSIVE",
    "complete traceability cannot certify interpretation or independent review");
  assert.equal(mapped.release,"NO_GO");

  assert.equal(backlog.axis_slots,826,"every one of the 118 spans needs seven individual axes");
  assert.equal(backlog.rows.length,118);
  assert.equal(backlog.normative_rule_count,137);
  assert.equal(backlog.normative_axis_slots,959);
  assert.equal(backlog.anchored_normative_rules,137);
  assert.equal(backlog.unlinked_normative_rules,0);
  assert.equal(backlog.provisionally_located_rules,0);
  assert.equal(backlog.all_possible_rule_pairs,9316);
  assert.equal(backlog.untriaged_rule_pairs,9316);
  assert.match(backlog.pair_inventory_sha256,/^[a-f0-9]{64}$/);
  assert.equal(backlog.semantic_completeness,"INCONCLUSIVE");

  assert.equal(backlog.normative_rules.filter(x=>x.source_link_level==="DIRECT_NUMBERED").length,10);
  assert.equal(backlog.positionally_verified_rules,90);
  assert.equal(backlog.segment_located_rules,37);
  const segments=backlog.normative_rules.filter(x=>
    x.source_link_level==="TEXT_SEGMENT_VERIFIED");
  assert.equal(segments.length,37);
  assert.ok(segments.every(x=>x.source_links.length===1&&
    x.source_atom?.text_sha256?.length===64));
  assert.ok(segments.every(x=>out.lines.some(y=>y.id===x.source_links[0]&&
    y.blob===x.source_atom.blob&&y.line===x.source_atom.line)));

  const positional=backlog.normative_rules.filter(x=>
    x.source_link_level==="POSITIONAL_SOURCE_VERIFIED");
  assert.equal(positional.length,90);
  assert.ok(positional.every(x=>x.source_links.length===1&&
    x.source_location?.blob&&x.source_location?.line>0&&
    x.source_location?.text_sha256?.length===64));
  assert.ok(positional.every(x=>out.lines.some(line=>
    line.id===x.source_links[0]&&line.path===x.source_location.path&&
    line.blob===x.source_location.blob&&line.line===x.source_location.line&&
    line.text_sha256===x.source_location.text_sha256)));

  assert.equal(backlog.normative_rules.filter(x=>x.source_link_level==="PROVISIONAL_ONLY").length,0);
  assert.ok(backlog.normative_rules.every(x=>x.source_links.length===1));
  for(const suffix of ["A","B","C","D","E","F"]){
    const rule=backlog.normative_rules.find(x=>x.rule_id==="EMENDA-N17-"+suffix);
    assert.equal(rule.source_clause_marker,"("+suffix.toLowerCase()+")");
  }

  for(let n=1;n<=10;n++){
    const rule=backlog.normative_rules.find(x=>x.rule_id==="PLAN-S3-"+String(n).padStart(2,"0"));
    assert.ok(rule);
    assert.equal(rule.source_links.length,1);
  }
  assert.equal(backlog.semantic_completeness,"INCONCLUSIVE");
  assert.deepEqual(validateSevenAxisSemanticBacklog(out,backlog).issues,[]);
  for(const mutant of [
    x=>x.rows.pop(),
    x=>delete x.rows[0].axes.authority,
    x=>x.rows[0].line++,
    x=>x.rows.push(structuredClone(x.rows[0])),
    x=>x.axis_slots=825,
    x=>x.normative_rules.pop(),
    x=>x.normative_rules[0].source_links=[],
    x=>delete x.normative_rules[0].axes.authority,
    x=>x.normative_axis_slots=958,
    x=>x.normative_rules.find(r=>r.source_link_level==="POSITIONAL_SOURCE_VERIFIED").source_location.line++,
    x=>x.normative_rules.find(r=>r.source_link_level==="TEXT_SEGMENT_VERIFIED").source_atom.text_sha256="f".repeat(64),
    x=>x.normative_rules.find(r=>r.rule_id==="EMENDA-N17-C").source_atom.start++,
    x=>x.normative_rules.find(r=>r.source_link_level==="TEXT_SEGMENT_VERIFIED").source_links=["fake"],
  ]){
    const changed=structuredClone(backlog);mutant(changed);
    const checked=validateSevenAxisSemanticBacklog(out,changed);
    assert.ok(checked.issues.length>0,"incomplete or false seven-axis worklist rejected");
    assert.equal(checked.semantic_completeness,"INCONCLUSIVE");
  }
  for(const [label,change] of [
    ["missing source",s=>delete s[Object.keys(s)[0]]],
    ["changed word",s=>{const p=Object.keys(s)[0];s[p].content+="\\nINJECTED RULE";}],
    ["falsified blob",s=>{const p=Object.keys(s)[1];s[p].blob="a".repeat(40);}],
    ["unknown source",s=>{s["injected.md"]={content:"test",blob:"x"};}],
  ]){
    const mutation=structuredClone(snapshots);change(mutation);
    const rejected=inventoryProtectedSemanticLines(mutation);
    assert.ok(rejected.issues.length>0,label);
    assert.equal(rejected.inventory_verified,false,label);
    assert.equal(rejected.release,"NO_GO",label);
  }
  const one=out.lines[0];
  const base={source_id:one.id,path:one.path,blob:one.blob,line:one.line,
    text_sha256:one.text_sha256,axes:{},negative_witnesses:[],
    independent_review:null};
  const incomplete=verifySemanticSourceClaims(out,[base],{release_stage:"PROD"});
  assert.equal(incomplete.verdict,"INCONCLUSIVE");
  assert.ok(incomplete.issues.some(x=>x.includes("UNPROVEN_AXES")));
  assert.ok(incomplete.issues.some(x=>x.includes("NO_EXECUTED_COUNTERPROOF")));
  assert.ok(incomplete.issues.some(x=>x.includes("NO_INDEPENDENT_REVIEW")));
  assert.equal(incomplete.unmapped.length,out.lines.length-1);
  for(const mutation of [
    [{...base,line:one.line+1}],
    [{...base,text_sha256:"a".repeat(64)}],
    [base,base],
    [{...base,source_id:"SRC-UNRECOGNIZED"}],
  ]){
    const check=verifySemanticSourceClaims(out,mutation,{release_stage:"PROD"});
    assert.ok(check.issues.length>0);
    assert.equal(check.verdict,"INCONCLUSIVE");
    assert.equal(check.release,"NO_GO");
  }
});


test("P0 SEMANTIC COMPLETENESS requires authenticated 137/381/118/9316 evidence; BUILD PASS not authority",async()=>{
  const sourceFiles=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(sourceFiles);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const reverseCoverage=auditSemanticReverseCoverage(inventory,worklist);
  const head="f5de50d3a5106caea62a5fbcf423299436bfdcc9";
  const input={inventory,worklist,sentenceInventory,reverseCoverage,head,base:protectedSourceBase(),release_stage:"PROD"};
  const empty=await assessSemanticCompletenessGate(input);
  assert.equal(empty.semantic_completeness,"INCONCLUSIVE");
  assert.equal(empty.release,"NO_GO");
  assert.equal(empty.rule_count,137);
  assert.equal(empty.sentence_count,381);
  assert.equal(empty.source_count,118);
  assert.equal(empty.pair_count,9316);
  assert.ok(empty.issues.some(x=>x.includes("RULES_COVERAGE")));
  assert.ok(empty.issues.some(x=>x.includes("SENTENCES_COVERAGE")));
  assert.ok(empty.issues.some(x=>x.includes("SOURCES_COVERAGE")));
  assert.ok(empty.issues.some(x=>x.includes("PAIRS_UNADJUDICATED")));
  assert.ok(empty.issues.some(x=>x.includes("INDEPENDENCE_UNPROVEN")));
  let authentications=0;
  const forged=await assessSemanticCompletenessGate({...input,
    independent:{head,review_id:123,author:"implementer",
      reviewer:"implementer",state:"APPROVED",scope:"FULL_SEMANTIC_CORPUS"},
    authenticateIndependent:async()=>{authentications++;return true;},
    authenticateWitness:async()=>{authentications++;return true;}});
  assert.equal(forged.semantic_completeness,"INCONCLUSIVE");
  assert.equal(authentications,0,
    "incomplete evidence must not trigger fake external attestations");
  const wrongBase=await assessSemanticCompletenessGate({...input,
    inventory:{...inventory,inventory_verified:false}});
  assert.ok(wrongBase.issues.includes("SEMANTIC_UNVERIFIED_SOURCE_OR_HEAD"));
  assert.equal(wrongBase.semantic_completeness,"INCONCLUSIVE");
  const badPairs=await assessSemanticCompletenessGate({...input,
    interactions:[{pair_id:"INVENTED|RULE",decision:"NONINTERACTING"}]});
  assert.ok(badPairs.issues.includes("SEMANTIC_PAIR_UNKNOWN_OR_DUPLICATE"));
  assert.equal(badPairs.release,"NO_GO");
});


test("P0 SEMANTIC GATE fixture only: all 9316 pairs do not bypass authentication or independence",async()=>{
  // Entirely SYNTHETIC contract fixture, NEVER an actual semantic audit.
  const snapshots=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(snapshots);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const reverseCoverage=auditSemanticReverseCoverage(inventory,worklist);
  const head="f5de50d3a5106caea62a5fbcf423299436bfdcc9";
  const base=protectedSourceBase();
  const report="Synthetic contract only, not independent audit evidence. ".repeat(9);
  const independent={head,base,review_id:72652,author:"implementer",
    reviewer:"independent-auditor",state:"APPROVED",
    scope:"FULL_SEMANTIC_CORPUS",modality:"INDEPENDENT",
    authorship_independent:true,contradiction_completed:true,report,
    report_sha256:createHash("sha256").update(report).digest("hex")};
  const axes={authority:{actor:"authorized reviewer",source:"protected PLAN"},
    antecedent:{event:"head transition",source:"protected PLAN"},
    outcomes:{positive:{decision:"allow qualified review",source:"PLAN"},
      negative:{decision:"fail closed",source:"PLAN"}},
    interactions:{clauses:["PLAN","EMENDA"],counterexample:"revoked review still green"},
    live:{source:"authenticated job",url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head,base},
    revocation:{trigger:"new head",source:"PLAN"},
    boundary:{phase:"BUILD",external:"activation separate"}};
  const proof=id=>({id,head,base,
    interpretation:`Synthetic fixture statement for ${id}, not a substantive legal interpretation.`,
    counterexample:`Synthetic contradictory case for ${id}, not executed evidence.`,
    witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head,base},
    negative_witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/2",head,base},
    independent_review_id:independent.review_id});
  const rules=worklist.normative_rules.map(x=>({
    ...proof(x.rule_id),rule_id:x.rule_id,axes}));
  const sentences=sentenceInventory.candidates.map(x=>({
    ...proof(x.id),classification:"NORMATIVE",source_id:x.source_id,
    text_sha256:x.text_sha256,axes}));
  const sources=inventory.lines.map(x=>({
    ...proof(x.id),source_id:x.id,text_sha256:x.text_sha256,blob:x.blob}));
  const interactions=[];
  for(let i=0;i<worklist.normative_rules.length;i++)
    for(let j=i+1;j<worklist.normative_rules.length;j++){
      const pair_id=worklist.normative_rules[i].rule_id+"|"+
        worklist.normative_rules[j].rule_id;
      interactions.push({...proof(pair_id),pair_id,decision:"NONINTERACTING",
        left_rule_id:worklist.normative_rules[i].rule_id,
        right_rule_id:worklist.normative_rules[j].rule_id,
        pair_rationale:"Synthetic fixture only: "+pair_id+" not a real adjudication of two protected rules.",
        separation_basis:"Synthetic non-interaction assumption unverified by independent reviewer."});
    }
  const input={inventory,worklist,sentenceInventory,reverseCoverage,
    head,base,release_stage:"PROD",independent,rules,sentences,sources,interactions};
  const recycledNegative=await assessSemanticCompletenessGate({...input,
    rules:rules.map((x,i)=>i===0?{...x,negative_witness:x.witness}:x),
    authenticateIndependent:async()=>true,
    authenticateWitness:async()=>true});
  assert.equal(recycledNegative.semantic_completeness,"INCONCLUSIVE");
  assert.match(recycledNegative.issues.join(" "),/SEMANTIC_RULE_UNPROVEN/);
  const missingPairRationale=await assessSemanticPreauditGate({...input,
    independent:null,
    rules:rules.map(({independent_review_id,...rest})=>rest),
    sentences:sentences.map(({independent_review_id,...rest})=>rest),
    sources:sources.map(({independent_review_id,...rest})=>rest),
    interactions:interactions.map((x,i)=>i===0?{...x,pair_rationale:"boilerplate"}:
      (({independent_review_id,...rest})=>rest)(x)),
    authenticateWitness:async()=>true});
  assert.equal(missingPairRationale.semantic_preaudit,"INCONCLUSIVE");
  assert.match(missingPairRationale.issues.join(" "),/SEMANTIC_PAIR_UNPROVEN/);
  const missingNegative=await assessSemanticCompletenessGate({...input,
    interactions:interactions.map((x,i)=>i===0?{...x,negative_witness:null}:x),
    authenticateIndependent:async()=>true,
    authenticateWitness:async()=>true});
  assert.equal(missingNegative.semantic_completeness,"INCONCLUSIVE");
  assert.match(missingNegative.issues.join(" "),/SEMANTIC_PAIR_UNPROVEN/);
  const duplicatedNarrative=await assessSemanticCompletenessGate({...input,
    rules:rules.map((x,i)=>i===1?{...x,
      interpretation:rules[0].interpretation,
      counterexample:rules[0].counterexample}:x),
    authenticateIndependent:async()=>true,
    authenticateWitness:async()=>true});
  assert.equal(duplicatedNarrative.semantic_completeness,"INCONCLUSIVE");
  assert.match(duplicatedNarrative.issues.join(" "),/SEMANTIC_REUSED_INTERPRETATION/);
  assert.match(duplicatedNarrative.issues.join(" "),/SEMANTIC_REUSED_COUNTEREXAMPLE/);
  const withoutExternal=await assessSemanticCompletenessGate(input);
  assert.equal(withoutExternal.semantic_completeness,"INCONCLUSIVE");
  assert.equal(withoutExternal.release,"NO_GO");
  assert.ok(withoutExternal.issues.includes("SEMANTIC_AUTHENTICATED_CONTRADICTION_MISSING"));
  let witnessCalls=0;
  const fakeReview=await assessSemanticCompletenessGate({...input,
    authenticateIndependent:async()=>false,
    authenticateWitness:async()=>{witnessCalls++;return true;}});
  assert.equal(fakeReview.semantic_completeness,"INCONCLUSIVE");
  assert.equal(witnessCalls,0,"failed independent audit cannot consume witnesses");
  const fakeWitness=await assessSemanticCompletenessGate({...input,
    authenticateIndependent:async()=>true,
    authenticateWitness:async()=>{witnessCalls++;return false;}});
  assert.equal(fakeWitness.semantic_completeness,"INCONCLUSIVE");
  assert.equal(witnessCalls,1,"gate issues: "+JSON.stringify(fakeWitness.issues));
  // Unit contract only. Callback mock intentionally cannot be installed
  // by production. This asserts the engine is not a permanently hardcoded
  // INCONCLUSIVE predicate, NOT that the supplied synthetic facts are true.
  const fixturePass=await assessSemanticCompletenessGate({...input,
    authenticateIndependent:async()=>true,
    authenticateWitness:async()=>true});
  assert.equal(fixturePass.semantic_completeness,"PASS");
  assert.equal(fixturePass.release,"SEMANTIC_REVIEW_CERTIFIED_ONLY");
  assert.deepEqual(fixturePass.issues,[]);
  assert.equal(fixturePass.review_modality,"INDEPENDENT");
  assert.equal(fixturePass.assisted_review_id,null);
  for(const mutation of [{...independent,authorship_independent:false},{...independent,base:"f".repeat(40)},{...independent,reviewer:independent.author.toUpperCase()},{...independent,report_sha256:"f".repeat(64)}]){
    const rejected=await assessSemanticCompletenessGate({...input,independent:mutation,authenticateIndependent:async()=>true,authenticateWitness:async()=>true});
    assert.equal(rejected.release,"NO_GO");
  }
  // PREAUDIT is necessarily prior to independent review; a stage-specific
  // PASS never writes or implies SEMANTIC_COMPLETENESS=PASS.
  const preauditInput={...input,independent:null,
    rules:rules.map(({independent_review_id,...rest})=>rest),
    sentences:sentences.map(({independent_review_id,...rest})=>rest),
    sources:sources.map(({independent_review_id,...rest})=>rest),
    interactions:interactions.map(({independent_review_id,...rest})=>rest),
    authenticateWitness:async()=>true};
  const preauditFixture=await assessSemanticPreauditGate(preauditInput);
  assert.equal(preauditFixture.semantic_preaudit,"PASS");
  assert.equal(preauditFixture.semantic_completeness,"INCONCLUSIVE");
  assert.equal(preauditFixture.release,"INDEPENDENT_REVIEW_ELIGIBLE_ONLY");
  assert.equal(preauditFixture.independent_review_id,null);

  // RED: a strict evidence provider must authenticate the exact material
  // claim, not merely its reusable id and the two opaque run receipts.
  // This is a SYNTHETIC contract regression; never material evidence.
  const sortedJson=(v)=>Array.isArray(v)?v.map(sortedJson):
    v!==null&&typeof v==="object"?Object.fromEntries(
      Object.keys(v).sort().map(k=>[k,sortedJson(v[k])])):v;
  const claimDigest=(claim)=>{
    const {witness,negative_witness,independent_review_id,assisted_review_id,...facts}=claim;
    return createHash("sha256").update(JSON.stringify(sortedJson(facts))).digest("hex");
  };
  const originalClaims=new Map([
    ...preauditInput.rules,...preauditInput.sentences,
    ...preauditInput.sources,...preauditInput.interactions,
  ].map(row=>[row.id,{digest:claimDigest(row),positive:row.witness,negative:row.negative_witness}]));
  let strictProviderCalls=0;
  const strictWitness=async(witness,actualHead,id,kind,context)=>{
    strictProviderCalls++;
    const recorded=originalClaims.get(id);
    return actualHead===head&&context?.base===base&&
      context?.release_stage==="PRE_PROD"&&
      context?.claim_sha256===recorded?.digest&&
      isDeepStrictEqualForSemanticTest(witness,kind==="POSITIVE"?recorded?.positive:recorded?.negative);
  };
  function isDeepStrictEqualForSemanticTest(a,b){
    return JSON.stringify(sortedJson(a))===JSON.stringify(sortedJson(b));
  }
  const bound=await assessSemanticPreauditGate({...preauditInput,
    release_stage:"PRE_PROD",authenticateWitness:strictWitness});
  assert.equal(bound.semantic_preaudit,"PASS",
    "P0 SEMANTIC_CLAIM_BINDING_MISSING: provider cannot verify exact proposition digest; "+
    JSON.stringify({issues:bound.issues,calls:strictProviderCalls}));
  assert.equal(strictProviderCalls,originalClaims.size*2);
  assert.match(bound.corpus_sha256,/^[0-9a-f]{64}$/);
  const changedClaim=await assessSemanticPreauditGate({...preauditInput,
    release_stage:"PRE_PROD",
    rules:preauditInput.rules.map((row,index)=>index===0?
      {...row,interpretation:"Changed proposition with the same externally recorded witness and rule identity."}:row),
    authenticateWitness:strictWitness});
  assert.equal(changedClaim.release,"NO_GO",
    "P0 SEMANTIC_REPLAY_CHANGED_CLAIM: stale witness must not authenticate altered interpretation");
  assert.match(changedClaim.issues.join(" "),/SEMANTIC_POSITIVE_WITNESS_NOT_AUTHENTICATED/);
  assert.equal(changedClaim.corpus_sha256,null);

  const withoutWitness=await assessSemanticPreauditGate({...preauditInput,
    authenticateWitness:null});
  assert.equal(withoutWitness.semantic_preaudit,"INCONCLUSIVE");
  assert.equal(withoutWitness.release,"NO_GO");
  const withPrematureReview=await assessSemanticPreauditGate({...preauditInput,
    independent});
  assert.equal(withPrematureReview.semantic_preaudit,"INCONCLUSIVE");
  assert.ok(withPrematureReview.issues.includes("SEMANTIC_PREAUDIT_INDEPENDENT_STAGE_CONFUSION"));
  const cannotCertifyFinal=await assessSemanticCompletenessGate(preauditInput);
  assert.equal(cannotCertifyFinal.semantic_completeness,"INCONCLUSIVE");
  assert.ok(cannotCertifyFinal.issues.includes("SEMANTIC_INDEPENDENCE_UNPROVEN"));
});


test("P0 MATERIAL TRIAGE: 137 rule texts, seven E axes, 381 sentence contents and all 9316 pairs reviewed for candidates, with no fake PASS",()=>{
  const snapshots=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(snapshots);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentences=inventorySemanticSentenceCandidates(inventory);
  const reverse=auditSemanticReverseCoverage(inventory,worklist);
  const result=analyzeSemanticCorpusForReview({
    inventory,worklist,sentenceInventory:sentences,reverseCoverage:reverse});
  assert.deepEqual(result.issues,[]);
  assert.deepEqual(
    [result.counts.rules,result.counts.axes,result.counts.sentences,result.counts.interactions],
    [137,959,381,9316]);
  assert.equal(new Set(result.interactions.map(x=>x.pair_id)).size,9316);
  assert.equal(Object.values(result.breakdown).reduce((a,b)=>a+b,0),9316);
  assert.ok(result.rules.every(x=>x.anchor&&x.exact_text&&
    x.axis_count===7&&Object.keys(x.axes).length===7&&
    x.axes.E5_live.positive_witness===null&&x.verdict==="INCONCLUSIVE"));
  assert.ok(result.sentences.every(x=>x.fragment.length>0&&x.source_anchored&&
    x.adjudication==="PENDING_HUMAN_INTERPRETATION"));
  assert.ok(result.interactions.every(x=>x.left_rule_id&&x.right_rule_id&&
    x.provisional_relationship&&x.adjudication==="PENDING_SUBSTANTIVE_REVIEW"&&
    x.decision===null));
  assert.equal(result.semantic_preaudit,"INCONCLUSIVE");
  assert.equal(result.semantic_completeness,"INCONCLUSIVE");
  assert.equal(result.merge,"NO_GO");
  assert.equal(result.activation,"NO_GO");
  // Matriz grande efetivamente gerada e consumida, com quantitativo por classe
  // na saída auditável do job. Nunca imprime dados pessoais, tokens ou URLs privados.
  process.stdout.write("P0-MATERIAL-TRIAGE "+JSON.stringify({
    counts:result.counts,breakdown:result.breakdown,
    heads_are_evidence:false,semantic_completeness:result.semantic_completeness})+"\n");
});


test("P0 TEN MATERIAL DISPUTES: ten source-bound E1–E7 hypotheses, no external certification",()=>{
  const snapshots=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inv=inventoryProtectedSemanticLines(snapshots);
  const worklist=buildSevenAxisSemanticBacklog(inv);
  const atom=inventorySemanticSentenceCandidates(inv);
  const reverse=auditSemanticReverseCoverage(inv,worklist);
  const triage=analyzeSemanticCorpusForReview({
    inventory:inv,worklist,sentenceInventory:atom,reverseCoverage:reverse});
  const verified=validatePrioritySemanticDisputes(triage);
  assert.deepEqual(verified.issues,[]);
  assert.equal(verified.cases,10);
  assert.equal(verified.source_bound_hypotheses,10);
  assert.equal(P0_SEMANTIC_PRIORITY_DISPUTES.length,10);
  assert.equal(verified.live_verified,0);
  assert.equal(verified.independent_contradictions,0);
  assert.equal(verified.verdict,"INCONCLUSIVE");
  assert.equal(verified.release,"NO_GO");
  const falsifiedText=structuredClone(triage);
  const wrong=falsifiedText.rules.find(x=>x.rule_id==="EMENDA-04");
  wrong.exact_text=wrong.exact_text.replaceAll("full_diff","TERM_REMOVED");
  assert.ok(validatePrioritySemanticDisputes(falsifiedText).issues.some(x=>
    x==="SEMANTIC_PRIORITY_TEXT_MISMATCH: FULL_DIFF_NO_DOCUMENTAL_ESCAPE"),
    "ID válido com fonte textual alterada não valida uma relação normativa");
  const mutant=structuredClone(triage);
  mutant.interactions=mutant.interactions.filter(x=>
    !x.pair_id.includes("PLAN-S31-05|PLAN-S31-07"));
  assert.ok(validatePrioritySemanticDisputes(mutant).issues.some(x=>
    x.includes("ANCHOR_INVALID")));
});


test("P0 SEMANTIC DOSSIER: all 137 E1–E7, 381 clauses, 9316 pairs are source read, without fictional live witnesses",()=>{
  const files=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(files);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const reverseCoverage=auditSemanticReverseCoverage(inventory,worklist);
  const triage=analyzeSemanticCorpusForReview({
    inventory,worklist,sentenceInventory,reverseCoverage});
  const result=assembleSemanticContradictionDossier(triage);
  assert.deepEqual(result.issues,[]);
  assert.deepEqual(
    [result.counts.rules,result.counts.axes,result.counts.sentences,
      result.counts.pairs,result.counts.unique_pairs],[137,959,381,9316,9316]);
  assert.equal(
    Object.values(result.counts.relationship_counts).reduce((a,b)=>a+b,0),9316);
  assert.equal(result.rules[0].source_anchor.blob,
    PROTECTED_SEMANTIC_SOURCES[
      "docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md"]);
  assert.ok(result.rules.every(r=>
    r.exact_text&&r.source_anchor&&Object.keys(r.axes).length===7&&
    r.axes.E5.head===null&&r.axes.E5.positive_witness===null&&
    r.axes.E5.negative_witness===null&&r.decision==="INCONCLUSIVE"));
  const allSubclauses=result.sentences.flatMap(x=>x.subordinate_clauses);
  assert.equal(allSubclauses.length,457,
    "381 unidades de frase geram 76 subcláusulas adicionais, não 76 regras certificadas");
  assert.equal(result.sentences.filter(x=>x.subordinate_clauses.length>1).length,46);
  for(const row of result.sentences){
    assert.equal(row.subordinate_clauses.map(x=>x.text).join(""),row.exact_text);
    for(const part of row.subordinate_clauses){
      assert.equal(
        createHash("sha256").update(part.text).digest("hex"),
        part.text_sha256);
      assert.equal(part.reviewed,false);
      assert.equal(part.negative_witness,null);
    }
  }
  assert.ok(result.sentences.every(x=>x.exact_text&&x.source_id&&
    x.text_sha256&&x.positive_witness===null&&x.human_classification===null));
  assert.ok(result.interactions.every(x=>x.source_a&&x.source_b&&
    x.rule_a_text&&x.rule_b_text&&x.relationship&&
    x.judgement==="UNADJUDICATED"&&x.positive_witness===null));
  assert.equal(new Set(result.interactions.map(x=>x.applicability_hypothesis)).size,9316,
    "each source pair requires a discriminating applicability comparison");
  assert.ok(result.interactions.every(x=>
    x.applicability_hypothesis.includes(x.rule_a)&&
    x.applicability_hypothesis.includes(x.rule_b)&&
    x.discriminating_probes.positive.includes(x.rule_a)&&
    x.discriminating_probes.positive.includes(x.rule_b)&&
    x.discriminating_probes.negative.includes(x.rule_a)&&
    x.discriminating_probes.missing.length===3&&
    x.discriminating_probes.positive!==x.discriminating_probes.negative&&
    x.judgement==="UNADJUDICATED"));
  assert.equal(result.rules_certified,0);
  assert.equal(result.sentences_certified,0);
  assert.equal(result.interactions_certified,0);
  assert.equal(result.semantic_preaudit,"INCONCLUSIVE");
  assert.equal(result.semantic_completeness,"INCONCLUSIVE");
  assert.equal(result.release,"NO_GO");
  const directory=mkdtempSync(join(tmpdir(),"contaos-semantic-corpus-"));
  try{
    const manifest=writeSemanticDossierJsonl(result,directory,{
      head:"a".repeat(40),base:"b".repeat(40)});
    assert.equal(manifest.semantic_completeness,"INCONCLUSIVE");
    assert.equal(manifest.release,"NO_GO");
    assert.deepEqual(Object.values(manifest.files).map(x=>x.rows),[137,381,9316]);
    for(const [file,metadata] of Object.entries(manifest.files)){
      const contents=readFileSync(join(directory,file),"utf8");
      assert.equal(metadata.sha256,
        createHash("sha256").update(contents).digest("hex"));
      assert.equal(contents.trimEnd().split("\n").length,metadata.rows);
      assert.equal(metadata.bytes,Buffer.byteLength(contents,"utf8"));
    }
    const diskManifest=JSON.parse(readFileSync(join(directory,"manifest.json"),"utf8"));
    assert.deepEqual(diskManifest,manifest);
    assert.throws(
      ()=>writeSemanticDossierJsonl({...result,counts:{...result.counts,pairs:9315}},directory),
      /SEMANTIC_DOSSIER_UNVERIFIED/);
    assert.throws(
      ()=>writeSemanticDossierJsonl(result,process.cwd()),
      /SEMANTIC_DOSSIER_OUT_OF_TREE_REQUIRED/);
    const wrongBlob=structuredClone(result);
    wrongBlob.rules[0].source_anchor.blob="0".repeat(40);
    assert.throws(()=>writeSemanticDossierJsonl(wrongBlob,directory),
      /SEMANTIC_DOSSIER_CONTENT_INVALID/);
    const wrongPair=structuredClone(result);
    wrongPair.interactions[0].rule_a_text="texto adulterado";
    assert.throws(()=>writeSemanticDossierJsonl(wrongPair,directory),
      /SEMANTIC_DOSSIER_CONTENT_INVALID/);
    const claimWithoutCausality=structuredClone(result);
    claimWithoutCausality.interactions[7].discriminating_probes.positive="FAKE";
    assert.throws(
      ()=>writeSemanticDossierJsonl(claimWithoutCausality,directory),
      /SEMANTIC_DOSSIER_CONTENT_INVALID/);
    const reusedPair=structuredClone(result);
    reusedPair.interactions[9315].pair_id=reusedPair.interactions[0].pair_id;
    assert.throws(()=>writeSemanticDossierJsonl(reusedPair,directory),
      /SEMANTIC_DOSSIER_CONTENT_INVALID/);
  }finally{rmSync(directory,{recursive:true,force:true});}
  for(const [type,mutation] of [
    ["rule",x=>x.rules.pop()],
    ["sentence",x=>x.sentences.splice(75,1)],
    ["pair",x=>x.interactions.splice(9315,1)],
    ["source",x=>{x.interactions[0].left_source_id=null;}],
  ]){
    const tampered=structuredClone(triage);
    mutation(tampered);
    const rejected=assembleSemanticContradictionDossier(tampered);
    assert.ok(rejected.issues.length>0,type+" missing must fail closed");
    assert.equal(rejected.semantic_completeness,"INCONCLUSIVE");
    assert.equal(rejected.release,"NO_GO");
  }
  process.stdout.write("P0-SEVEN-AXES-MATERIAL "+JSON.stringify({
    counts:result.counts,source_read_verified:result.source_read_verified,
    external_proofs:0,semantic_completeness:result.semantic_completeness})+"\n");
});


test("P0 TEN CAUSAL MODELS: each source-grounded pair has a positive and discriminating negative counterproof",()=>{
  const sources=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(sources);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentences=inventorySemanticSentenceCandidates(inventory);
  const reverse=auditSemanticReverseCoverage(inventory,worklist);
  const triage=analyzeSemanticCorpusForReview({
    inventory,worklist,sentenceInventory:sentences,reverseCoverage:reverse});
  const output=executePriorityCausalCounterproofs(triage);
  assert.deepEqual(output.issues,[]);
  assert.equal(output.cases,10);
  assert.equal(output.offlined_models_tested,20);
  assert.equal(output.positive_models,10);
  assert.equal(output.negative_models,10);
  assert.equal(output.github_authenticated_live_proofs,0);
  assert.equal(output.semantic_completeness,"INCONCLUSIVE");
  assert.equal(output.activation,"NO_GO");
  assert.ok(output.probes.every(x=>
    x.source_bound&&x.positive.model_allows===true&&
    x.negative.model_allows===false&&x.real_positive_witness===null&&
    x.real_negative_witness===null&&
    x.proof_scope==="OFFLINE_LOGICAL_MODEL_ONLY"));
  const probes=P0_PRIORITY_CAUSAL_PROBES;
  assert.equal(new Set(probes.map(x=>x.caseId)).size,10);
  for(const p of probes){
    assert.equal(typeof P0_PRIORITY_CAUSAL_MODELS[p.caseId],"function");
    assert.equal(P0_PRIORITY_CAUSAL_MODELS[p.caseId](p.positive),true);
    assert.equal(P0_PRIORITY_CAUSAL_MODELS[p.caseId]({
      ...p.positive,[p.discriminator]:false}),false);
  }
  const absent=structuredClone(triage);
  absent.rules=absent.rules.filter(x=>x.rule_id!=="EMENDA-04");
  const blocked=executePriorityCausalCounterproofs(absent);
  assert.ok(blocked.issues.some(x=>x.includes("SEMANTIC_PRIORITY_ANCHOR_INVALID")));
  assert.equal(blocked.semantic_completeness,"INCONCLUSIVE");
  process.stdout.write("P0-CAUSAL-MODELS "+JSON.stringify({
    cases:output.cases,positive:output.positive_models,
    negative:output.negative_models,live:0,
    semantic_completeness:output.semantic_completeness})+"\n");
});

test("P0 REVERSE 18 MATERIAL: provenance and distinct interpretations for all reverse source gaps",()=>{
  const blobs=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inv=inventoryProtectedSemanticLines(blobs);
  const work=buildSevenAxisSemanticBacklog(inv);
  const reverse=auditSemanticReverseCoverage(inv,work);
  const result=materialReviewOfReverseGaps(inv,work,reverse);
  assert.deepEqual(result.issues,[]);
  assert.deepEqual([result.total,result.unique,result.uncovered_spans_remaining],[18,18,18]);
  assert.equal(P0_REVERSE_GAP_REVIEWS.length,18);
  assert.ok(result.records.every(r=>r.text&&r.reason.length>=55&&
    r.independent_review===null&&r.positive_witness===null&&
    r.verdict==="REQUIRES_STAGE_SEMANTIC_REVIEW"));
  const missing=structuredClone(reverse);
  missing.uncovered.splice(2,1);
  assert.ok(materialReviewOfReverseGaps(inv,work,missing).issues.some(x=>
    x.startsWith("SEMANTIC_REVERSE_MATERIAL_OMITTED")));
  const forged=structuredClone(reverse);
  forged.uncovered[0].text_sha256="0".repeat(64);
  assert.ok(materialReviewOfReverseGaps(inv,work,forged).issues.some(x=>
    x.startsWith("SEMANTIC_REVERSE_MATERIAL_INVALID")));
  const wrongRule=structuredClone(work);
  wrongRule.normative_rules=wrongRule.normative_rules.filter(x=>
    x.rule_id!=="PLAN-S4-14");
  assert.ok(materialReviewOfReverseGaps(inv,wrongRule,reverse).issues.some(x=>
    x.startsWith("SEMANTIC_REVERSE_MATERIAL_INVALID")));
  assert.equal(result.semantic_completeness,"INCONCLUSIVE");
  assert.equal(result.release,"NO_GO");
  process.stdout.write("P0-REVERSE-MATERIAL "+JSON.stringify({
    reviewed:result.total,independent:0,remaining:18,release:"NO_GO"})+"\\n");
});


test("P0 MUTATION FULL CORPUS: 959 axes, 381 clauses and 9316 pairs, each with a negative mutation",()=>{
  const sources=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inv=inventoryProtectedSemanticLines(sources);
  const work=buildSevenAxisSemanticBacklog(inv);
  const sentences=inventorySemanticSentenceCandidates(inv);
  const reverse=auditSemanticReverseCoverage(inv,work);
  const triage=analyzeSemanticCorpusForReview({
    inventory:inv,worklist:work,sentenceInventory:sentences,reverseCoverage:reverse});
  const dossier=assembleSemanticContradictionDossier(triage);
  const run=executeSemanticCorpusIntegrityMutants(dossier);
  assert.deepEqual(run.issues,[]);
  assert.deepEqual([run.axis_slots,run.sentence_slots,run.pair_slots],[959,381,9316]);
  assert.deepEqual(
    [run.positive_model_integrity_probes,run.negative_model_integrity_probes,
      run.total_executed_model_probes],[10656,10656,21312]);
  assert.equal(run.live_github_witnesses,0);
  assert.equal(run.real_semantic_adjudications,0);
  assert.equal(run.semantic_completeness,"INCONCLUSIVE");
  const falsified=structuredClone(dossier);
  falsified.interactions[27].rule_b_text="NOT_IN_PROTECTED_SOURCE";
  const failed=executeSemanticCorpusIntegrityMutants(falsified);
  assert.ok(failed.issues.includes("PAIR_BASELINE_FAIL:"+falsified.interactions[27].pair_id));
  assert.equal(failed.release,"NO_GO");
  process.stdout.write("P0-CORPUS-STRUCTURAL-MUTANTS "+JSON.stringify({
    axes:run.axis_slots,sentences:run.sentence_slots,pairs:run.pair_slots,
    tests:run.total_executed_model_probes,live:0})+"\n");
});


test("P0 TEN REASONED INTERPRETATIONS: ten priority conflicts have source-bound explanations and negative causal model",()=>{
  const sources=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inv=inventoryProtectedSemanticLines(sources);
  const work=buildSevenAxisSemanticBacklog(inv);
  const sentences=inventorySemanticSentenceCandidates(inv);
  const reverse=auditSemanticReverseCoverage(inv,work);
  const triage=analyzeSemanticCorpusForReview({
    inventory:inv,worklist:work,sentenceInventory:sentences,reverseCoverage:reverse});
  const analysis=analyzePrioritySemanticProposals(triage);
  assert.deepEqual(analysis.issues,[]);
  assert.equal(analysis.proposals.length,10);
  assert.equal(P0_PRIORITY_SEMANTIC_PROPOSALS.length,10);
  assert.ok(analysis.proposals.every(x=>x.pair_id&&x.source_anchors.length===2&&
    x.reasoned_interpretation.length>=75&&
    x.critical_failure_mode.length>=75&&
    x.discriminating_proof_required.length>=75&&
    x.offline_model_positive.model_allows===true&&
    x.offline_model_negative.model_allows===false&&
    x.authenticated_live_positive===null&&
    x.independent_contradictory_review===null));
  assert.equal(analysis.materially_interpreted_by_author,10);
  assert.equal(analysis.adjudicated_independently,0);
  assert.equal(analysis.authenticated_live_pairs,0);
  assert.equal(analysis.semantic_completeness,"INCONCLUSIVE");
  const bad=structuredClone(triage);
  bad.interactions=bad.interactions.filter(x=>
    x.pair_id!=="PLAN-S31-05|PLAN-S31-07");
  assert.ok(analyzePrioritySemanticProposals(bad).issues.length>0);
  assert.equal(analysis.release,"NO_GO");
});


test("P0 CRYPTO SNAPSHOT: independent SHA256 pins all 118 sources, 381 sentences, 137 rules and 9316 pair identities",()=>{
  const sources=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inv=inventoryProtectedSemanticLines(sources);
  const work=buildSevenAxisSemanticBacklog(inv);
  const sentences=inventorySemanticSentenceCandidates(inv);
  assert.deepEqual(inv.issues,[]);
  assert.deepEqual(sentences.issues,[]);
  assert.equal(inv.lines.length,118);
  assert.equal(sentences.candidates.length,381);
  assert.equal(work.normative_rules.length,137);
  const digest=content=>createHash("sha256").update(content).digest("hex");
  const sourceDigest=digest(inv.lines.map(x=>x.id+"|"+x.text_sha256).join("\n"));
  const sentenceDigest=sentences.inventory_sha256;
  const idArray=work.normative_rules.map(x=>x.rule_id);
  const rulesDigest=digest(idArray.join("\n"));
  const pairIds=[];
  for(let i=0;i<idArray.length;i++)
    for(let j=i+1;j<idArray.length;j++)
      pairIds.push(idArray[i]+"|"+idArray[j]);
  assert.equal(pairIds.length,9316);
  const pairDigest=digest(pairIds.join("\n"));
  // Independently computed using a pure-JS SHA-256 implementation on the
  // protected Git blobs, verified against standard vectors before pinning.
  assert.equal(sourceDigest,
    "42f1deaae7f093ef6683b5745346913e322056bbb0445c205033d1fcc6910b5a");
  assert.equal(sentenceDigest,
    "3ad36fe3d672818259189a2644d131408e0e0965a1da8b06f5775246911def56");
  assert.equal(rulesDigest,
    "63716e4eaff2af0c93261c3b5a6bb7c09641381db6a97d419cd2e0b073ccd6b2");
  assert.equal(pairDigest,
    "10ee2cf80cf03a1cc401359708ef32f30b27e5e1eb288e0a3060a08828099c25");
  assert.notEqual(digest(pairIds.slice(1).join("\n")),pairDigest);
  assert.notEqual(digest(idArray.slice(1).join("\n")),rulesDigest);
  process.stdout.write("P0-CRYPTO-SNAPSHOT "+JSON.stringify({
    sourceDigest,sentenceDigest,rulesDigest,pairDigest})+"\n");
});

// Cumulative protected-main tests preserved during reconciliation of #690.

test("F3 CODE RED-GREEN — registry covers the canonical 138 cases and 20 producers", async () => {
  const { readFile } = await import("node:fs/promises");
  const catalogue = JSON.parse(await readFile(new URL("../docs/frontend/auditorias/integracao-funcional-v1/fase3/F3_CASES.json", import.meta.url), "utf8"));
  assert.equal(catalogue.cases.length, 138);
  assert.equal(new Set(catalogue.cases.map(c => c.caseId)).size, 138);
  const executorPath = fileURLToPath(new URL("./hml/integracao-v1-fase3-functional-138.mjs", import.meta.url));
  // This pre-install step must not import TypeScript-dependent product code.
  // Existence, syntax and actual exports are verified here; the functional CI
  // and RCA operational tests execute the module after frozen dependencies.
  const executor = await readFile(executorPath, "utf8");
  assert.equal(spawnSync(process.execPath, ["--check", executorPath]).status, 0);
  const drivers = await import("./hml/f3-code-functional-drivers.mjs");
  assert.match(executor, /export async function executeF3Functional138\(/);
  assert.match(executor, /export function validateF3AutomaticGate\(/);
  assert.equal(Object.keys(drivers.producerDrivers).length, 20);
  for (const c of catalogue.cases) {
    assert.equal(typeof drivers.producerDrivers[c.producerOrder], "function", c.caseId);
    assert.equal(typeof drivers.consumerDrivers[c.consumer], "function", c.caseId);
    assert.equal(typeof drivers.negativeDrivers[c.consumer], "function", c.caseId);
  }
});

// RED/GREEN F4: exercita o verificador de identidade realmente usado no CI.
import "./hml/f4-code-material-evidence.test.mjs";

// F5 CODE partial verifier: reject corrupted observations, not a phase certificate.
import "./hml/f5-code-material-evidence.test.mjs";

test("P0-ORQ F1 valida contrato CODE sem autoridade de execução", async () => {
  const { existsSync } = await import("node:fs");
  assert.ok(existsSync(new URL("./p0-actions-request.mjs", import.meta.url)), "RED_CAUSAL_TRANSPORT_VALIDATOR_ABSENT");
  const m = await import("./p0-actions-request.mjs");
  const q = {
    schema:"contaos.p0.actions-request.v1", request_id:"11111111-1111-4111-8111-111111111111",
    repository:"contaos999999/contaos-hml-control", mission_id:"P0-ORQ-ACTIONS-001",
    operation:"CANARY_CODE", environment:"CODE", source_sha:"a".repeat(40),
    source_pr:1, request_pr:2, plan_ref:"c".repeat(40), plan_blob:"e".repeat(40),
    authorization_ref:"d".repeat(40), predecessor_checkpoint_ref:123
  };
  const c = {schema:"contaos.p0.actions-catalog.v1", repository:q.repository, operations:[
    {operation:"CANARY_CODE",environment:"CODE",mode:"CODE_FIXTURE_ONLY",enabled:true},
    {operation:"TESTE_C_FULL_CODE",environment:"CODE",mode:"DISABLED",enabled:false}
  ]};
  assert.deepEqual(m.parseRequest(JSON.stringify(q)+"\n",q.repository),q);
  assert.deepEqual(m.validateCatalog(JSON.stringify(c)+"\n",q.repository),c);
  const verdict = m.authorizeRequest(q,c,{});
  assert.equal(verdict.status,"BLOCKED");
  assert.equal(verdict.executionAllowed,false);
  assert.throws(()=>m.parseRequest(JSON.stringify({...q,environment:"PROD"})+"\n",q.repository));
});

// ASCII selectors for the existing RCA runner; original tests remain intact.
test("P0 ORQ F1 CODE contract without execution authority", async () => {
  const { existsSync } = await import("node:fs");
  assert.ok(existsSync(new URL("./p0-actions-request.mjs", import.meta.url)), "RED_CAUSAL_TRANSPORT_VALIDATOR_ABSENT");
  const m = await import("./p0-actions-request.mjs");
  const q = {
    schema:"contaos.p0.actions-request.v1", request_id:"11111111-1111-4111-8111-111111111111",
    repository:"contaos999999/contaos-hml-control", mission_id:"P0-ORQ-ACTIONS-001",
    operation:"CANARY_CODE", environment:"CODE", source_sha:"a".repeat(40),
    source_pr:1, request_pr:2, plan_ref:"c".repeat(40), plan_blob:"e".repeat(40),
    authorization_ref:"d".repeat(40), predecessor_checkpoint_ref:123
  };
  const c = {schema:"contaos.p0.actions-catalog.v1", repository:q.repository, operations:[
    {operation:"CANARY_CODE",environment:"CODE",mode:"CODE_FIXTURE_ONLY",enabled:true},
    {operation:"TESTE_C_FULL_CODE",environment:"CODE",mode:"DISABLED",enabled:false}
  ]};
  assert.deepEqual(m.parseRequest(JSON.stringify(q)+"\n",q.repository),q);
  assert.deepEqual(m.validateCatalog(JSON.stringify(c)+"\n",q.repository),c);
  const verdict = m.authorizeRequest(q,c,{});
  assert.equal(verdict.status,"BLOCKED");
  assert.equal(verdict.executionAllowed,false);
  assert.throws(()=>m.parseRequest(JSON.stringify({...q,environment:"PROD"})+"\n",q.repository));
});

test("P0 RCA missing report blocks V2 build", () => {
  mustFail(null, /sem ficha RCA/);
});
test("P0 RCA divergent plan scope blocks build", () => {
  const f = fixture();
  f.escopo[0].versao = "V3";
  mustFail(f, /sem classificação/);
});

test("V2-04 aguarda o efeito antes de contar exatamente duas consultas", () => {
  const source = readFileSync(new URL("../src/test/v2-47-tela.test.tsx", import.meta.url), "utf8");
  const inicio = source.indexOf('it("abre o painel, registra a tarefa e rele o detalhe e o portao"');
  assert.notEqual(inicio, -1, "Caso original V2-04 ausente");
  const fim = source.indexOf("\n  it(", inicio + 1);
  assert.notEqual(fim, -1, "Limite do caso original V2-04 ausente");
  const caso = source.slice(inicio, fim);
  assert.match(
    caso,
    /await waitFor\(\(\) => \{\s*expect\(dados\.consultarPlanoAcao\)\.toHaveBeenCalledTimes\(2\)/,
    "RED_V2_04_CONTAGEM_PREMATURA: o caso conta as consultas sem aguardar o efeito",
  );
});

test("P0 ORQ F2 native transport rejects non-main event", async () => {
  const { existsSync } = await import("node:fs");
  assert.ok(existsSync(new URL("./p0-actions-transport.mjs", import.meta.url)), "RED_CAUSAL_NATIVE_TRANSPORT_ABSENT");
  const { validatePush } = await import("./p0-actions-transport.mjs");
  const result = await validatePush({ context: { eventName: "pull_request", ref: "refs/heads/other" } });
  assert.equal(result.status, "BLOCKED");
  assert.equal(result.executionAllowed, false);
});


test("P0 FISCAL RCA MANDATED_FULL_DIFF rejects the eight foreign paths without weakening scope",()=>{
  const manifest=JSON.parse(readFileSync("docs/frontend/planos/P0_GOV_PLAN_690.json","utf8"));
  assert.equal(manifest.files.length,14);
  assert.equal(manifest.full_diff,true);
  const foreign=[
    "scripts/hml/integracao-v1-fase3-backend-138.mjs",
    "scripts/hml/integracao-v1-fase3-backend-138.test.mjs",
    "scripts/hml/integracao-v1-fase3-backend.mjs",
    "scripts/hml/integracao-v1-fase3-backend.test.mjs",
    "scripts/hml/integracao-v1-fase3-code-138-runner.mjs",
    "scripts/hml/integracao-v1-fase3-code-138-runner.test.mjs",
    "scripts/hml/integracao-v1-fase3-code-drivers.mjs",
    "scripts/hml/integracao-v1-fase3-code-drivers.test.mjs"
  ];
  const args={protocol:readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8"),
    tests:{python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")},
    source:readFileSync("scripts/p0-rca-impact-gate.mjs","utf8"),
    workflow:readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8"),
    manifest,mission:{activation_authorized:false}};
  const structural=auditFullProtocolCoverage({...args,paths:[...manifest.files]});
  assert.equal(structural.rows.find(x=>x.id==="MANDATED_FULL_DIFF").status,"STRUCTURAL_WITNESS");
  const bad=auditFullProtocolCoverage({...args,paths:[...manifest.files,...foreign]});
  assert.equal(bad.verdict,"CHANGES_REQUESTED");
  assert.equal(bad.rows.find(x=>x.id==="MANDATED_FULL_DIFF").status,"MISSING_WITNESS");
  assert.ok(bad.issues.includes("Controle critico sem testemunha: MANDATED_FULL_DIFF"));
  const r=validateRcaImpact({planId:"76",changed:manifest.files,prNumber:690,governancePlan:manifest,fullDiffPaths:[...manifest.files,...foreign]});
  for(const file of foreign)assert.ok(r.errors.some(x=>x.includes(file)),file);
});


test("P0 FISCAL #781 protected amendment revalidated without semantic certification",()=>{
  const original=readP0690ProtectedSources("e007c4bad8f2c66c489c55e4752b71bb19c5ced0");
  const current=readP0690ProtectedSources(protectedSourceBase());
  assert.deepEqual(current.semanticSources,original.semanticSources);
  assert.deepEqual(current.manifest,original.manifest);
  assert.equal(current.normative.canonicalBlob,original.normative.canonicalBlob);
  assert.equal(current.normative.activationAuthorized,false);
  assert.deepEqual(current.normative.review_amendment,{
    pr:781,merge:"cb39a0b59addadceaacf75ed5bc4dc04534dcb57",
    blob:"eee5aac26c7be294f2237b32999481dc30d569a2",
    revalidation_plan:"d9cfb6b03be8011b5ee1472c16cbe2ba350fca7b",
    modality:"ASSISTED_PRE_PROD",semantic_certification:"NOT_CERTIFIED",
    activation_authorized:false
  });
  // Identical source bytes without the protected merge or revalidation PLAN
  // ancestry cannot grant the newly revalidated authority.
  for(const unapproved of ["cd731d27b7024c9f47bf2dce0ae01e6cac932a12",
    "cb39a0b59addadceaacf75ed5bc4dc04534dcb57"]){
    assert.throws(()=>readP0690ProtectedSources(unapproved));
  }
});
test("P0 FISCAL #781 later normative drift and rollback rejected in real isolated Git",t=>{
  const dir=mkdtempSync(join(tmpdir(),"p0-fiscal-781-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const root=execFileSync("git",["rev-parse","--show-toplevel"],{encoding:"utf8"}).trim();
  const env={PATH:process.env.PATH,HOME:process.env.HOME,LANG:"C",
    GIT_CONFIG_NOSYSTEM:"1",GIT_CONFIG_GLOBAL:"/dev/null",
    GIT_AUTHOR_NAME:"Fixture",GIT_AUTHOR_EMAIL:"fixture@example.invalid",
    GIT_COMMITTER_NAME:"Fixture",GIT_COMMITTER_EMAIL:"fixture@example.invalid"};
  execFileSync("git",["clone","--shared","--no-checkout",root,dir],{env,stdio:"pipe",timeout:60000});
  const g=(args,input)=>execFileSync("git",["-C",dir,...args],{encoding:"utf8",env,input,timeout:20000}).trim();
  const base=protectedSourceBase();
  const path="docs/frontend/governanca/PROTOCOLO_ORQUESTRACAO_AUDITORIA_AUTOMATIZADA_4_1.md";
  const before=execFileSync("git",["show",base+":"+path],{encoding:"utf8"});
  const proposal=execFileSync("git",["show","ee88b81a18882d4810702a1fab0f06f132b5e7c3:"+path],{encoding:"utf8"});
  for(const content of [before+"\nMudança normativa sem autorização.\n",proposal]){
    g(["read-tree",base]);
    const blob=g(["hash-object","-w","--stdin"],content);
    g(["update-index","--cacheinfo","100644,"+blob+","+path]);
    const tree=g(["write-tree"]);
    const commit=g(["commit-tree",tree,"-p",base,"-m","synthetic unapproved normative change"]);
    const script="import {readP0690ProtectedSources} from "+JSON.stringify(new URL("./p0-rca-impact-gate.mjs",import.meta.url).href)+"; readP0690ProtectedSources("+JSON.stringify(commit)+");";
    const result=spawnSync(process.execPath,["--input-type=module","-e",script],{cwd:dir,env,encoding:"utf8",timeout:30000});
    assert.equal(result.status,1,result.stdout+result.stderr);
    assert.match(result.stderr,/alteração normativa posterior exige revalidação/);
  }
});


// PLAN #863: RED causal, synthetic contract only; never a semantic receipt.
test("P0 #863 RED: full assisted semantic fixture must be admissible PRE_PROD, not PROD",async()=>{
  const snapshots=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(snapshots);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const reverseCoverage=auditSemanticReverseCoverage(inventory,worklist);
  const head="f5de50d3a5106caea62a5fbcf423299436bfdcc9";
  const independent={head,review_id:72652,author:"implementer",
    reviewer:"independent-auditor",state:"APPROVED",
    scope:"FULL_SEMANTIC_CORPUS"};
  const axes={authority:{actor:"authorized reviewer",source:"protected PLAN"},
    antecedent:{event:"head transition",source:"protected PLAN"},
    outcomes:{positive:{decision:"allow qualified review",source:"PLAN"},
      negative:{decision:"fail closed",source:"PLAN"}},
    interactions:{clauses:["PLAN","EMENDA"],counterexample:"revoked review still green"},
    live:{source:"authenticated job",url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head},
    revocation:{trigger:"new head",source:"PLAN"},
    boundary:{phase:"BUILD",external:"activation separate"}};
  const proof=id=>({id,head,
    interpretation:`Synthetic fixture statement for ${id}, not a substantive legal interpretation.`,
    counterexample:`Synthetic contradictory case for ${id}, not executed evidence.`,
    witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head},
    negative_witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/2",head},
    independent_review_id:independent.review_id});
  const rules=worklist.normative_rules.map(x=>({
    ...proof(x.rule_id),rule_id:x.rule_id,axes}));
  const sentences=sentenceInventory.candidates.map(x=>({
    ...proof(x.id),classification:"NORMATIVE",source_id:x.source_id,
    text_sha256:x.text_sha256,axes}));
  const sources=inventory.lines.map(x=>({
    ...proof(x.id),source_id:x.id,text_sha256:x.text_sha256,blob:x.blob}));
  const interactions=[];
  for(let i=0;i<worklist.normative_rules.length;i++)
    for(let j=i+1;j<worklist.normative_rules.length;j++){
      const pair_id=worklist.normative_rules[i].rule_id+"|"+
        worklist.normative_rules[j].rule_id;
      interactions.push({...proof(pair_id),pair_id,decision:"NONINTERACTING",
        left_rule_id:worklist.normative_rules[i].rule_id,
        right_rule_id:worklist.normative_rules[j].rule_id,
        pair_rationale:"Synthetic fixture only: "+pair_id+" not a real adjudication of two protected rules.",
        separation_basis:"Synthetic non-interaction assumption unverified by independent reviewer."});
    }
  const input={inventory,worklist,sentenceInventory,reverseCoverage,
    head,independent,rules,sentences,sources,interactions};

  const base="18b53fe3c7c80cba0c68cd4b203e5a0e84a4915e";
  const report="Synthetic assisted contract only, never a real review or certificate. ".repeat(8);
  const assisted={head,base,review_id:72653,author:"contaos9999",
    reviewer:"Edivan5002",state:"APPROVED",scope:"FULL_SEMANTIC_CORPUS",
    modality:"ASSISTED_PRE_PROD",report,report_sha256:createHash("sha256").update(report).digest("hex"),contradiction_completed:true};
  const assistedRow=({independent_review_id,...row})=>({...row,base,
    witness:{...row.witness,base},negative_witness:{...row.negative_witness,base},assisted_review_id:assisted.review_id});
  const candidate={...input,base,release_stage:"PRE_PROD",independent:null,assisted,
    rules:rules.map(assistedRow),sentences:sentences.map(assistedRow),
    sources:sources.map(assistedRow),interactions:interactions.map(assistedRow),
    authenticateAssisted:async()=>true,authenticateWitness:async()=>true};
  const result=await assessSemanticCompletenessGate(candidate);
  assert.equal(result.semantic_completeness,"PASS","P0 #863 assisted PRE_PROD false block: "+JSON.stringify(result.issues));
  assert.equal(result.release,"SEMANTIC_REVIEW_CERTIFIED_ONLY");
  assert.equal(result.review_modality,"ASSISTED_PRE_PROD");
  assert.equal(result.independent_review_id,null);
  assert.equal(result.assisted_review_id,assisted.review_id);
  const strip=({assisted_review_id,...row})=>row;
  const preaudit=await assessSemanticPreauditGate({...candidate,assisted:null,
    rules:candidate.rules.map(strip),sentences:candidate.sentences.map(strip),
    sources:candidate.sources.map(strip),interactions:candidate.interactions.map(strip)});
  assert.equal(preaudit.semantic_preaudit,"PASS");
  assert.equal(preaudit.release,"ASSISTED_REVIEW_ELIGIBLE_ONLY");
  assert.equal(preaudit.semantic_completeness,"INCONCLUSIVE");
  for(const bad of [
    {...candidate,release_stage:"PROD"},
    {...candidate,release_stage:"UNKNOWN"},
    {...candidate,release_stage:undefined},
    {...candidate,assisted:null},
    {...candidate,assisted:{...assisted,head:"c".repeat(40)}},
    {...candidate,assisted:{...assisted,base:"c".repeat(40)}},
    {...candidate,assisted:{...assisted,reviewer:assisted.author}},
    {...candidate,assisted:{...assisted,state:"CHANGES_REQUESTED"}},
    {...candidate,assisted:{...assisted,contradiction_completed:false}},
    {...candidate,assisted:{...assisted,report_sha256:"f".repeat(64)}},
    {...candidate,assisted:{...assisted,authorship_independent:true}},
    {...candidate,independent:{...independent,head}},
    {...candidate,rules:rules.map(assistedRow).map((x,i)=>i===0?{...x,independent_review_id:72652}:x)},
    {...candidate,authenticateAssisted:async()=>false},
    {...candidate,rules:rules.map(assistedRow).slice(1)},
    {...candidate,authenticateWitness:async()=>false},
    {...candidate,rules:candidate.rules.map((x,i)=>i===0?{...x,witness:{...x.witness,base:"f".repeat(40)}}:x)},
    {...candidate,base:"d9cfb6b03be8011b5ee1472c16cbe2ba350fca7b",assisted:{...assisted,base:"d9cfb6b03be8011b5ee1472c16cbe2ba350fca7b"}},
  ]){
    const denied=await assessSemanticCompletenessGate(bad);
    assert.equal(denied.release,"NO_GO",JSON.stringify(denied.issues));
  }
});
test("P0 #863 RED: missing or unknown release stage cannot inherit independent certification",async()=>{
  const snapshots=readP0690ProtectedSources(protectedSourceBase()).semanticSources;
  const inventory=inventoryProtectedSemanticLines(snapshots);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const reverseCoverage=auditSemanticReverseCoverage(inventory,worklist);
  const head="f5de50d3a5106caea62a5fbcf423299436bfdcc9";
  const independent={head,review_id:72652,author:"implementer",
    reviewer:"independent-auditor",state:"APPROVED",
    scope:"FULL_SEMANTIC_CORPUS"};
  const axes={authority:{actor:"authorized reviewer",source:"protected PLAN"},
    antecedent:{event:"head transition",source:"protected PLAN"},
    outcomes:{positive:{decision:"allow qualified review",source:"PLAN"},
      negative:{decision:"fail closed",source:"PLAN"}},
    interactions:{clauses:["PLAN","EMENDA"],counterexample:"revoked review still green"},
    live:{source:"authenticated job",url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head},
    revocation:{trigger:"new head",source:"PLAN"},
    boundary:{phase:"BUILD",external:"activation separate"}};
  const proof=id=>({id,head,
    interpretation:`Synthetic fixture statement for ${id}, not a substantive legal interpretation.`,
    counterexample:`Synthetic contradictory case for ${id}, not executed evidence.`,
    witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head},
    negative_witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/2",head},
    independent_review_id:independent.review_id});
  const rules=worklist.normative_rules.map(x=>({
    ...proof(x.rule_id),rule_id:x.rule_id,axes}));
  const sentences=sentenceInventory.candidates.map(x=>({
    ...proof(x.id),classification:"NORMATIVE",source_id:x.source_id,
    text_sha256:x.text_sha256,axes}));
  const sources=inventory.lines.map(x=>({
    ...proof(x.id),source_id:x.id,text_sha256:x.text_sha256,blob:x.blob}));
  const interactions=[];
  for(let i=0;i<worklist.normative_rules.length;i++)
    for(let j=i+1;j<worklist.normative_rules.length;j++){
      const pair_id=worklist.normative_rules[i].rule_id+"|"+
        worklist.normative_rules[j].rule_id;
      interactions.push({...proof(pair_id),pair_id,decision:"NONINTERACTING",
        left_rule_id:worklist.normative_rules[i].rule_id,
        right_rule_id:worklist.normative_rules[j].rule_id,
        pair_rationale:"Synthetic fixture only: "+pair_id+" not a real adjudication of two protected rules.",
        separation_basis:"Synthetic non-interaction assumption unverified by independent reviewer."});
    }
  const input={inventory,worklist,sentenceInventory,reverseCoverage,
    head,independent,rules,sentences,sources,interactions};

  for(const release_stage of [undefined,"UNKNOWN"]){
    const result=await assessSemanticCompletenessGate({...input,release_stage,
      authenticateIndependent:async()=>true,authenticateWitness:async()=>true});
    assert.equal(result.release,"NO_GO","P0 #863 missing/unknown stage improperly accepted: "+JSON.stringify(result.issues));
    assert.ok(result.issues.includes("SEMANTIC_RELEASE_STAGE_UNKNOWN"));
  }
});


test("P0 #863 protected modality authority exact merge, blob and ancestry, no certification",t=>{
  const base="18b53fe3c7c80cba0c68cd4b203e5a0e84a4915e";
  const prior="d9cfb6b03be8011b5ee1472c16cbe2ba350fca7b";
  const path="docs/frontend/planos/EMENDA_P0_690_MODALIDADE_AUDITORIA_PRE_PROD_2026-11-28.md";
  const current=readP0690ProtectedSources(base);
  const historical=readP0690ProtectedSources(prior);
  assert.deepEqual(current.semanticSources,historical.semanticSources);
  assert.deepEqual(current.manifest,historical.manifest);
  assert.equal(historical.normative.modality_amendment,undefined);
  assert.deepEqual(current.normative.modality_amendment,{
    pr:863,merge:base,blob:"4e4473aef5335a6891e78e2d248be50718ea591e",decision_id:7237068104,
    required_review_by_stage:{PRE_PROD:"ASSISTED_PRE_PROD",PROD:"INDEPENDENT"},
    activation_authorized:false,semantic_certification:"NOT_CERTIFIED"
  });
  assert.throws(()=>readP0690ProtectedSources("ec96b4708db8ea8075ef9c7b49b20ba09ef9e7e1"),/modalidade #863/);
  const dir=mkdtempSync(join(tmpdir(),"p0-fiscal-863-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const root=execFileSync("git",["rev-parse","--show-toplevel"],{encoding:"utf8"}).trim();
  const env={PATH:process.env.PATH,HOME:process.env.HOME,LANG:"C",
    GIT_CONFIG_NOSYSTEM:"1",GIT_CONFIG_GLOBAL:"/dev/null",
    GIT_AUTHOR_NAME:"Fixture",GIT_AUTHOR_EMAIL:"fixture@example.invalid",
    GIT_COMMITTER_NAME:"Fixture",GIT_COMMITTER_EMAIL:"fixture@example.invalid"};
  execFileSync("git",["clone","--shared","--no-checkout",root,dir],{env,stdio:"pipe",timeout:60000});
  const g=(args,input)=>execFileSync("git",["-C",dir,...args],{encoding:"utf8",env,input,timeout:20000}).trim();
  for(const action of ["alter","remove"]){
    g(["read-tree",base]);
    if(action==="alter"){
      const blob=g(["hash-object","-w","--stdin"],"unapproved change");
      g(["update-index","--cacheinfo","100644,"+blob+","+path]);
    }else g(["update-index","--force-remove",path]);
    const tree=g(["write-tree"]);
    const commit=g(["commit-tree",tree,"-p",base,"-m","synthetic #863 authority mutation"]);
    const script="import {readP0690ProtectedSources} from "+JSON.stringify(new URL("./p0-rca-impact-gate.mjs",import.meta.url).href)+"; readP0690ProtectedSources("+JSON.stringify(commit)+");";
    const result=spawnSync(process.execPath,["--input-type=module","-e",script],{cwd:dir,env,encoding:"utf8",timeout:30000});
    assert.equal(result.status,1,result.stdout+result.stderr);
    assert.match(result.stderr,/modalidade #863/);
  }
});
test("P0 #863 review stage priority models preserve independent PROD and no missing stage",()=>{
  for(const id of ["ACTIVE_VERSUS_CERTIFIED","CERTIFICATION_VERSUS_RECOVERY"]){
    const probe=P0_PRIORITY_CAUSAL_PROBES.find(x=>x.caseId===id);
    const check=P0_PRIORITY_CAUSAL_MODELS[id];
    assert.equal(check(probe.positive),true);
    assert.equal(check({...probe.positive,release_stage:"PROD"}),false);
    assert.equal(check({...probe.positive,release_stage:undefined}),false);
    assert.equal(check({...probe.positive,release_stage:"UNKNOWN"}),false);
    assert.equal(check({...probe.positive,assistedReview:false}),false);
    assert.equal(check({...probe.positive,independentReview:true}),false);
    assert.equal(check({...probe.positive,release_stage:"PROD",assistedReview:false,independentReview:true}),true);
  }
});


test("P0 #863 RED: verified flags cannot replace protected corpus or permit zero witnesses",async()=>{
  // Real protected source reconstruction; witnesses are deliberately absent.
  const base=protectedSourceBase();
  const head="a".repeat(40);
  let calls=0;
  const empty={inventory:{inventory_verified:true,lines:[]},
    worklist:{worklist_verified:true,normative_rules:[]},
    sentenceInventory:{partition_verified:true,candidates:[]},
    reverseCoverage:{source_count:0,unproven_rule_count:0},
    head,base,release_stage:"PRE_PROD",
    authenticateWitness:async()=>{calls++;return false;}};
  const actual=await assessSemanticPreauditGate(empty);
  assert.equal(actual.release,"NO_GO",
    "P0 CORPUS_EMPTY_FALSE_PASS: "+JSON.stringify({actual,calls}));
  assert.equal(actual.semantic_preaudit,"INCONCLUSIVE");
  assert.ok(actual.issues.includes("SEMANTIC_PROTECTED_CORPUS_MISMATCH"));
  assert.equal(calls,0,"incomplete corpus must fail before evidence requests");
});

test("P0 #863 RED: source-bound subset cannot masquerade as full corpus",async()=>{
  // Synthetic evidence is intentionally structurally valid for one row per
  // collection, never proof of actual semantic review.
  const base=protectedSourceBase(),head="a".repeat(40);
  const inventory=inventoryProtectedSemanticLines(readP0690ProtectedSources(base).semanticSources);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const rule=worklist.normative_rules[0],sentence=sentenceInventory.candidates[0],source=inventory.lines[0];
  const axes={authority:{actor:"authorized reviewer",source:"PLAN"},
    antecedent:{event:"head transition",source:"PLAN"},
    outcomes:{positive:{decision:"allow qualified review",source:"PLAN"},negative:{decision:"fail closed",source:"PLAN"}},
    interactions:{clauses:["PLAN","EMENDA"],counterexample:"revoked review still green"},
    live:{source:"synthetic fixture only",url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head,base},
    revocation:{trigger:"new head",source:"PLAN"},boundary:{phase:"BUILD",external:"activation separate"}};
  const proof=id=>({id,head,base,interpretation:"Synthetic interpretation for "+id+"; not a real audit.",
    counterexample:"Synthetic counterexample for "+id+"; not a real witness.",
    witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/1",head,base},
    negative_witness:{run_url:"https://github.com/contaos999999/contaos-hml-control/actions/runs/2",head,base}});
  let calls=0;
  const actual=await assessSemanticPreauditGate({
    inventory:{...inventory,lines:[source]},
    worklist:{...worklist,normative_rules:[rule]},
    sentenceInventory:{...sentenceInventory,candidates:[sentence]},
    reverseCoverage:{source_count:1,unproven_rule_count:1},
    rules:[{...proof(rule.rule_id),rule_id:rule.rule_id,axes}],
    sentences:[{...proof(sentence.id),classification:"NORMATIVE",source_id:sentence.source_id,text_sha256:sentence.text_sha256,axes}],
    sources:[{...proof(source.id),source_id:source.id,blob:source.blob,text_sha256:source.text_sha256}],
    interactions:[],head,base,release_stage:"PRE_PROD",
    authenticateWitness:async()=>{calls++;return true;}});
  assert.equal(actual.release,"NO_GO",
    "P0 CORPUS_SUBSET_FALSE_PASS: "+JSON.stringify({actual,calls}));
  assert.ok(actual.issues.includes("SEMANTIC_PROTECTED_CORPUS_MISMATCH"));
  assert.equal(calls,0,"truncated source set cannot reach external witness validation");
});


test("P0 #863 corpus integrity: same cardinality cannot hide replaced source or clause",async()=>{
  const base=protectedSourceBase(),head="a".repeat(40);
  const inventory=inventoryProtectedSemanticLines(readP0690ProtectedSources(base).semanticSources);
  const worklist=buildSevenAxisSemanticBacklog(inventory);
  const sentenceInventory=inventorySemanticSentenceCandidates(inventory);
  const reverseCoverage=auditSemanticReverseCoverage(inventory,worklist);
  const input={inventory,worklist,sentenceInventory,reverseCoverage,head,base,release_stage:"PRE_PROD"};
  let calls=0;
  const clean=await assessSemanticPreauditGate({...input,authenticateWitness:async()=>{calls++;return true;}});
  assert.equal(clean.semantic_preaudit,"INCONCLUSIVE");
  assert.ok(!clean.issues.includes("SEMANTIC_PROTECTED_CORPUS_MISMATCH"),JSON.stringify(clean.issues));
  assert.deepEqual([clean.rule_count,clean.source_count,clean.sentence_count,clean.pair_count],[137,118,381,9316]);
  for(const mutant of [
    {...input,inventory:{...inventory,lines:inventory.lines.map((x,i)=>i===0?{...x,text_sha256:"f".repeat(64)}:x)}},
    {...input,inventory:{...inventory,lines:inventory.lines.map((x,i)=>i===0?{...x,text:x.text+" adulterated"}:x)}},
    {...input,worklist:{...worklist,normative_rules:worklist.normative_rules.map((x,i)=>i===0?{...x,source_links:["SRC-FORGED"]}:x)}},
    {...input,sentenceInventory:{...sentenceInventory,candidates:sentenceInventory.candidates.map((x,i)=>i===0?{...x,text_sha256:"f".repeat(64)}:x)}},
    {...input,reverseCoverage:{...reverseCoverage,uncovered_source_count:0}},
  ]){
    const out=await assessSemanticPreauditGate({...mutant,authenticateWitness:async()=>{calls++;return true;}});
    assert.equal(out.release,"NO_GO");
    assert.ok(out.issues.includes("SEMANTIC_PROTECTED_CORPUS_MISMATCH"),JSON.stringify(out.issues));
    assert.deepEqual([out.rule_count,out.source_count,out.sentence_count,out.pair_count],[137,118,381,9316]);
  }
  assert.equal(calls,0);
});


// Pure transport fixtures, not material witnesses. The default CLI uses
// authenticated GitHub GET and immutable Git blobs; these tests cannot certify.
function semanticLiveTransportFixture(){
  const head="a".repeat(40),base="b".repeat(40),blob="c".repeat(40);
  const repo="contaos999999/contaos-hml-control";
  const prefix="/repos/"+repo;
  const pr={number:690,state:"open",draft:false,merged:false,user:{login:"contaos9999"},
    head:{sha:head,ref:"build/p0-abs-fiscal-universal",repo:{full_name:repo}},
    base:{sha:base,ref:"main",repo:{full_name:repo}}};
  const main={object:{sha:base}},reviews=[];
  const run={id:77,head_sha:head,run_attempt:1,head_branch:pr.head.ref,
    event:"pull_request",path:".github/workflows/contaos-frontend-zero-drift.yml",
    repository:{full_name:repo},pull_requests:[{number:690,head:{sha:head},base:{sha:base}}],
    status:"completed",conclusion:"success"};
  const job={id:88,run_id:77,head_sha:head,name:"ContaOS Frontend Zero-Drift",
    status:"completed",conclusion:"success",
    steps:[{name:"Material case",number:1,status:"completed",conclusion:"success",
      started_at:"2026-11-28T12:00:12Z",completed_at:"2026-11-28T12:00:25Z"}]};
  const receipt={schema:"contaos.semantic-witness.v1",record_id:"PLAN-S3-01",
    claim_sha256:"d".repeat(64),polarity:"POSITIVE",head,base,
    release_stage:"PRE_PROD",run_id:77,run_attempt:1,job_id:88,
    source_path:"scripts/p0-rca-impact-gate.test.mjs",source_blob:blob,
    test_name:"material source-bound fixture case",step_name:"Material case",
    expected:"AUTHORIZED_STATE",observed:"AUTHORIZED_STATE"};
  const fixture={pr,main,reviews,run,job,receipt,log:
    "2026-11-28T12:00:16.2500000Z # CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify(receipt)+"\n"+
    "2026-11-28T12:00:17.2500000Z ok 1 - "+receipt.test_name+"\n",blob};
  const witness={...receipt,run_url:"https://github.com/"+repo+"/actions/runs/77",
    log_sha256:createHash("sha256").update(fixture.log).digest("hex")};
  const context={base,release_stage:"PRE_PROD",modality:"ASSISTED_PRE_PROD",
    claim_sha256:receipt.claim_sha256,corpus_sha256:"e".repeat(64)};
  const api=async path=>{
    if(path===prefix+"/pulls/690")return structuredClone(fixture.pr);
    if(path===prefix+"/git/ref/heads/main")return structuredClone(fixture.main);
    if(path===prefix+"/actions/runs/77")return structuredClone(fixture.run);
    if(path===prefix+"/actions/jobs/88")return structuredClone(fixture.job);
    if(path===prefix+"/actions/runs/77/attempts/1/jobs?per_page=100")
      return {total_count:1,jobs:[structuredClone(fixture.job)]};
    throw Error("unexpected fixture endpoint");
  };
  const options={head,base,token:"TEST_FIXTURE_NOT_A_TOKEN",api,
    list:async path=>{assert.equal(path,prefix+"/pulls/690/reviews");return structuredClone(fixture.reviews);},
    readLog:async id=>{assert.equal(id,88);return fixture.log;},
    readBlob:async(path,sha)=>{assert.equal(path,receipt.source_path);assert.equal(sha,head);return fixture.blob;}};
  return {fixture,witness,context,options,head,base};
}
test("P0 SEMANTIC LIVE exact claim, attempt, source and log provenance",async()=>{
  const x=semanticLiveTransportFixture();
  const p=await createSemanticGithubEvidenceProvider(x.options);
  const call=(w=x.witness,c=x.context,kind="POSITIVE")=>
    p.authenticateWitness(w,x.head,w.record_id,kind,c);
  assert.equal(await call(),true,"positive transport fixture must remain usable");
  assert.equal(await call(x.witness,{...x.context,claim_sha256:"f".repeat(64)}),false);
  assert.equal(await call(x.witness,x.context,"NEGATIVE"),false);
  for(const patch of [{run_attempt:2},{log_sha256:"0".repeat(64)},
    {source_blob:"0".repeat(40)},{test_name:"wrong native test name"},
    {observed:"DENIED_STATE"},{run_url:"https://example.invalid/77"},
    {record_id:"PLAN-S3-02"}])
    assert.equal(await call({...x.witness,...patch}),false,JSON.stringify(patch));
  for(const mutate of [
    f=>{f.run.conclusion="failure";},
    f=>{f.run.run_attempt=2;},
    f=>{f.job.steps[0].conclusion="skipped";},
    f=>{f.blob="0".repeat(40);},
    f=>{f.log=f.log.replace("ok 1 - ","not ok 1 - ");},
    f=>{f.log+=f.log;},
  ]){
    const y=semanticLiveTransportFixture();mutate(y.fixture);
    const q=await createSemanticGithubEvidenceProvider(y.options);
    const w={...y.witness,log_sha256:createHash("sha256").update(y.fixture.log).digest("hex")};
    assert.equal(await q.authenticateWitness(w,y.head,w.record_id,"POSITIVE",y.context),false);
  }
  assert.equal(semanticClaimSha256({id:"a",base:"b",witness:{id:1}}),
    semanticClaimSha256({base:"b",id:"a",witness:{id:2},assisted_review_id:5}));
  assert.notEqual(semanticClaimSha256({id:"a",interpretation:"first"}),
    semanticClaimSha256({id:"a",interpretation:"second"}));
});
// Transport regression only: timestamps distinguish the declared step from
// unrelated successful steps in the same authenticated job.
test("P0 SEMANTIC LIVE refuses cross-step receipt and native PASS",async()=>{
  for(const misplaced of ["receipt","native-pass","boundary","missing-timestamp","overlapping-step"]){
    const x=semanticLiveTransportFixture();
    const stamp=(seconds,line)=>"2026-11-28T12:00:"+seconds+".2500000Z "+line+"\n";
    x.fixture.job.steps=[
      {name:"Setup unrelated",number:1,status:"completed",conclusion:"success",
        started_at:"2026-11-28T12:00:00Z",completed_at:"2026-11-28T12:00:10Z"},
      {name:"Material case",number:2,status:"completed",conclusion:"success",
        started_at:"2026-11-28T12:00:12Z",completed_at:"2026-11-28T12:00:25Z"},
    ];
    const marker="# CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify(x.fixture.receipt);
    const pass="ok 1 - "+x.fixture.receipt.test_name;
    x.fixture.log=misplaced==="receipt"?stamp("05",marker)+stamp("16",pass):
      misplaced==="native-pass"?stamp("05",pass)+stamp("16",marker):
      misplaced==="boundary"?stamp("12",marker)+stamp("16",pass):
      misplaced==="missing-timestamp"?marker+"\n"+stamp("16",pass):
      stamp("16",marker)+stamp("17",pass);
    if(misplaced==="overlapping-step")x.fixture.job.steps[0].completed_at="2026-11-28T12:00:18Z";
    const w={...x.witness,log_sha256:createHash("sha256").update(x.fixture.log).digest("hex")};
    const provider=await createSemanticGithubEvidenceProvider(x.options);
    assert.equal(await provider.authenticateWitness(w,x.head,w.record_id,"POSITIVE",x.context),false,
      "P0 SEMANTIC_CROSS_STEP_FALSE_PASS: "+misplaced);
  }
});

test("P0 SEMANTIC LIVE late native veto and stale producer readback",async()=>{
  for(const change of [
    f=>{f.main.object.sha="f".repeat(40);},
    f=>{f.run.run_attempt=2;},
    f=>{f.log+="changed";},
    f=>{f.reviews.push({id:6,commit_id:f.pr.head.sha,user:{login:"Edivan5002"},
      state:"CHANGES_REQUESTED",submitted_at:"2026-11-28T13:00:00Z"});},
  ]){
    const x=semanticLiveTransportFixture();
    const p=await createSemanticGithubEvidenceProvider(x.options);
    assert.equal(await p.authenticateWitness(x.witness,x.head,x.witness.record_id,"POSITIVE",x.context),true);
    assert.equal(await p.readback(),true);
    change(x.fixture);assert.equal(await p.readback(),false);
  }
});
test("P0 SEMANTIC LIVE assisted native review binds full corpus digest",async()=>{
  const x=semanticLiveTransportFixture();
  const report="Synthetic test of report provenance only, not actual material review. ".repeat(8);
  const review={head:x.head,base:x.base,review_id:9,author:"contaos9999",reviewer:"Edivan5002",
    state:"APPROVED",scope:"FULL_SEMANTIC_CORPUS",modality:"ASSISTED_PRE_PROD",
    contradiction_completed:true,authorship_independent:false,report,
    report_sha256:createHash("sha256").update(report).digest("hex"),
    corpus_sha256:x.context.corpus_sha256};
  const marker={schema:"contaos.semantic-assisted-review.v1",head:x.head,base:x.base,
    release_stage:"PRE_PROD",scope:review.scope,modality:review.modality,
    report_sha256:review.report_sha256,corpus_sha256:review.corpus_sha256,
    contradiction_completed:true,author:"contaos9999",reviewer:"edivan5002"};
  x.fixture.reviews.push({id:9,commit_id:x.head,user:{login:"Edivan5002"},
    state:"APPROVED",submitted_at:"2026-11-28T13:00:00Z",
    body:report+"\n<!-- CONTAOS_SEMANTIC_ASSISTED_REVIEW_V1\n"+JSON.stringify(marker)+"\n-->"});
  const p=await createSemanticGithubEvidenceProvider(x.options);
  assert.equal(await p.authenticateAssisted(review,x.head,x.context),true);
  assert.equal(await p.authenticateAssisted(review,x.head,{...x.context,corpus_sha256:"0".repeat(64)}),false);
  assert.equal(await p.authenticateAssisted({...review,review_id:10},x.head,x.context),false);
  assert.equal(await p.authenticateAssisted({...review,authorship_independent:true},x.head,x.context),false);
  assert.equal(await p.authenticateAssisted(review,x.head,{...x.context,release_stage:"PROD"}),false);
  x.fixture.reviews.push({id:10,commit_id:x.head,user:{login:"Edivan5002"},
    state:"CHANGES_REQUESTED",submitted_at:"2026-11-28T13:05:00Z"});
  await assert.rejects(createSemanticGithubEvidenceProvider(x.options),/SEMANTIC_LIVE_NATIVE_VETO/);
});


// PLAN #868: live bootstrap RED, not a semantic receipt or activation proof.
test("P0 PLAN-S3-01 bootstrap: protected base must supply active mission contract", () => {
  if (process.env.GITHUB_EVENT_NAME !== "pull_request" || !process.env.GITHUB_EVENT_PATH) return;
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  if (event.number !== 690 && event.pull_request?.number !== 690) return;
  const base = event.pull_request.base.sha;
  const head = event.pull_request.head.sha;
  assert.match(base, /^[a-f0-9]{40}$/);
  assert.match(head, /^[a-f0-9]{40}$/);
  const path = "docs/frontend/governanca/MISSAO_ATIVA_4_1.json";
  const read = (ref) => spawnSync("git", ["show", ref + ":" + path], { encoding: "utf8" });
  const candidate = read(head);
  assert.equal(candidate.status, 0, "BOOTSTRAP_CANDIDATE_CONTROL");
  assert.equal(JSON.parse(candidate.stdout).activation_authorized, false);
  const protectedContract = read(base);
  assert.equal(protectedContract.status, 0, "P0 BOOTSTRAP_PROTECTED_CONTRACT_MISSING: " + base);
  const contract = JSON.parse(protectedContract.stdout);
  assert.equal(contract.schema, "contaos.mission.v1");
  assert.equal(contract.mission_id, "P0-AUD-UNIVERSAL-001");
  assert.equal(contract.repo, "contaos999999/contaos-hml-control");
  assert.equal(contract.activation_authorized, false);
  assert.equal(contract.state, "ACTIVE");
});


// PLAN #870: RED focal of both full_diff consumers. Real protected Git
// snapshot; fixture receipts in the second test are not certification.
function postBootstrapFullDiffRedFixture() {
  const base="b07b7cd4d8f27fa1676100a6a41faa3b1881c8e1";
  const head="3e0277b0606718851294c3dd44aead5fb344495d";
  const contract="docs/frontend/governanca/MISSAO_ATIVA_4_1.json";
  const git=(args)=>execFileSync("git",args,{encoding:"utf8",timeout:15000}).trim();
  assert.equal(git(["merge-base",base,head]),base);
  const {manifest}=readP0690ProtectedSources(base);
  const paths=git(["diff","--name-only",base,head]).split("\n").filter(Boolean);
  const protectedEntry=git(["ls-tree",base,"--",contract]);
  assert.match(protectedEntry,/^100644 blob a237e3ed2b71a1a9db523e681aa1a8cf55cdf2f6\s/);
  assert.equal(git(["ls-tree",head,"--",contract]),protectedEntry);
  assert.equal(JSON.parse(git(["show",base+":"+contract])).activation_authorized,false);
  assert.equal(manifest.files.length,14);
  assert.equal(paths.length,13);
  assert.deepEqual([...paths].sort(),manifest.files.filter(p=>p!==contract).sort());
  return {base,head,contract,manifest,paths,
    fullDiffContext:{base,head}};
}
function postBootstrapCoverage(f) {
  return auditFullProtocolCoverage({
    protocol:readFileSync("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md","utf8"),
    tests:{python:readFileSync("scripts/auditoria/test_mission_supervisor.py","utf8"),
      rca:readFileSync("scripts/p0-rca-impact-gate.test.mjs","utf8"),
      queue:readFileSync("scripts/ci/merge-group-context.test.mjs","utf8")},
    source:readFileSync("scripts/p0-rca-impact-gate.mjs","utf8"),
    workflow:readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8"),
    manifest:f.manifest,paths:f.paths,mission:{activation_authorized:false},
    fullDiffContext:f.fullDiffContext});
}
function postBootstrapPrecert(f) {
  const x=paFixture();
  x.expectedHead=f.head;x.expectedBase=f.base;x.currentMain=f.base;
  x.pr.head.sha=f.head;x.pr.base.sha=f.base;
  return validateAssistantPrecertRelease({...x,manifest:f.manifest,
    paths:f.paths,fullDiffContext:f.fullDiffContext});
}
test("P0 PLAN-870 RED: matrix must accept exact 13 plus protected identical bootstrap",()=>{
  const f=postBootstrapFullDiffRedFixture();
  const out=postBootstrapCoverage(f);
  assert.equal(out.rows.find(x=>x.id==="MANDATED_FULL_DIFF").status,
    "STRUCTURAL_WITNESS","PLAN_870_MATRIX_REJECTS_PROTECTED_BOOTSTRAP");
});
test("P0 PLAN-870 RED: precert scope must accept exact 13 plus protected identical bootstrap",()=>{
  const f=postBootstrapFullDiffRedFixture();
  const out=postBootstrapPrecert(f);
  // Inspect scope only. Fixture receipts must never grant release.
  assert.equal(out.pass,false);
  assert.equal(out.issues.some(x=>x.includes("manifesto protegido e full_diff")),false,
    "PLAN_870_PRECERT_REJECTS_PROTECTED_BOOTSTRAP");
});
test("P0 PLAN-870 negative controls: missing other path, extra, duplicate and unavailable origin",()=>{
  const f=postBootstrapFullDiffRedFixture();
  const variants=[
    {...f,paths:f.paths.slice(1)},
    {...f,paths:[...f.paths.slice(1),f.contract]},
    {...f,paths:[...f.paths,"src/foreign.ts"]},
    {...f,paths:[...f.paths.slice(1),f.paths[1]]},
    {...f,fullDiffContext:undefined},
    {...f,fullDiffContext:{base:f.base,head:"0".repeat(40)}},
    {...f,fullDiffContext:{base:"2ec89f664e21a3a2fc9a59606231fb81beb9d272",head:f.head}}
  ];
  for(const v of variants){
    assert.equal(postBootstrapCoverage(v).rows.find(x=>x.id==="MANDATED_FULL_DIFF").status,
      "MISSING_WITNESS");
    assert.ok(postBootstrapPrecert(v).issues.some(x=>x.includes("manifesto protegido e full_diff")));
  }
});


// Mutate only disposable Git indexes/objects; no ref or worktree is changed.
test("P0 PLAN-870 negative Git objects: altered contract blob and mode, rename and false authority",()=>{
  const f=postBootstrapFullDiffRedFixture();
  const dir=mkdtempSync(join(tmpdir(),"p0-full-diff-870-"));
  const env={...process.env,GIT_INDEX_FILE:join(dir,"index"),
    GIT_AUTHOR_NAME:"RED fixture",GIT_AUTHOR_EMAIL:"fixture@example.invalid",
    GIT_COMMITTER_NAME:"RED fixture",GIT_COMMITTER_EMAIL:"fixture@example.invalid"};
  const git=(args,input)=>execFileSync("git",args,{env,input,encoding:"utf8",timeout:15000}).trim();
  const mutate=(start,changes,parent=start)=>{
    git(["read-tree",start]);
    changes();
    return git(["commit-tree",git(["write-tree"]),"-p",parent,"-m","P0 #870 negative fixture"]);
  };
  const put=(path,mode,blob)=>git(["update-index","--add","--cacheinfo",mode+","+blob+","+path]);
  const reject=(base,head)=>{
    const paths=git(["diff","--name-only",base,head]).split("\n").filter(Boolean);
    const x={...f,base,head,paths,fullDiffContext:{base,head}};
    const coverage=postBootstrapCoverage(x);
    const precert=postBootstrapPrecert(x);
    // Both consumers must reject the full_diff itself, not unrelated receipts.
    assert.equal(coverage.rows.find(r=>r.id==="MANDATED_FULL_DIFF").status,"MISSING_WITNESS");
    assert.ok(precert.issues.some(i=>i.includes("manifesto protegido e full_diff")));
  };
  try{
    const blob=git(["rev-parse",f.base+":"+f.contract]);
    const altered=git(["hash-object","-w","--stdin"],"invalid contract fixture");
    const target=".github/workflows/contaos-frontend-zero-drift.yml";
    const added="docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md";
    const sourceBlob=git(["rev-parse",f.base+":"+target]);
    reject(f.base,mutate(f.head,()=>put(f.contract,"100644",altered)));
    reject(f.base,mutate(f.head,()=>put(f.contract,"100755",blob)));
    reject(f.base,mutate(f.head,()=>put(target,"100755",git(["rev-parse",f.head+":"+target]))));
    reject(f.base,mutate(f.head,()=>{
      git(["update-index","--force-remove",target]);
      put(added,"100644",sourceBlob);
    }));
    const plan="docs/frontend/planos/PLAN_P0_690_FULL_DIFF_POS_BOOTSTRAP_2026-11-28.md";
    const falseBase=mutate(f.base,()=>put(plan,"100644",altered));
    const falseHead=mutate(f.head,()=>put(plan,"100644",altered),falseBase);
    reject(falseBase,falseHead);
  }finally{
    rmSync(dir,{recursive:true,force:true});
  }
});


// PLAN #868 material pilot, BUILD diagnostic scope only. Dedicated workflow
// steps opt in; the ordinary full suite never emits synthetic receipts.
const S3_01_REPO="contaos999999/contaos-hml-control";
const S3_01_CONTRACT="docs/frontend/governanca/MISSAO_ATIVA_4_1.json";
const S3_01_PLAN="docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md";
const S3_01_BOOTSTRAP="2ec89f664e21a3a2fc9a59606231fb81beb9d272";
const S3_01_BLOB="a237e3ed2b71a1a9db523e681aa1a8cf55cdf2f6";
const S3_01_PRODUCERS={
  POSITIVE:{job:"ContaOS Frontend Zero-Drift",step:"P0 MATERIAL PLAN-S3-01 positive witness",workflow:".github/workflows/contaos-frontend-zero-drift.yml"},
  NEGATIVE:{job:"P0-ABS Adversarial V2 executavel",step:"P0 MATERIAL PLAN-S3-01 negative witness",workflow:".github/workflows/contaos-auditoria-controller.yml"}
};
const s3Git=(...args)=>execFileSync("git",args,{encoding:"utf8",timeout:15000}).trim();
const s3Sha=x=>typeof x==="string"&&/^[0-9a-f]{40}$/.test(x);
function s3Blob(bytes){
  return createHash("sha1").update(Buffer.concat([Buffer.from("blob "+bytes.length+"\0"),bytes])).digest("hex");
}
// Bound retries to idempotent reads and transient transport failures. A denied
// permission, malformed payload, or divergent snapshot is never retried as PASS.
async function materialReadWithRetry(read, pause=ms=>new Promise(r=>setTimeout(r,ms))){
  let last;
  for(let attempt=1;attempt<=3;attempt++){
    try{return await read();}
    catch(error){
      last=error;
      const transient=error?.materialTransient===true ||
        (error instanceof TypeError && /fetch failed|terminated|network/i.test(error.message)) ||
        ["AbortError","TimeoutError"].includes(error?.name);
      if(!transient||attempt===3)throw error;
      await pause(250*attempt);
    }
  }
  throw last;
}
async function s3Api(path,raw=false){
  assert.ok(process.env.GITHUB_TOKEN,"material producer requires read-only Actions token");
  assert.ok(path.startsWith("/"),"invalid API path");
  return materialReadWithRetry(async()=>{
    const response=await fetch("https://api.github.com/repos/"+S3_01_REPO+path,{
      headers:{Authorization:"Bearer "+process.env.GITHUB_TOKEN,Accept:"application/vnd.github+json",
        "X-GitHub-Api-Version":"2022-11-28","User-Agent":"ContaOS-Material-S3-01"},
      signal:AbortSignal.timeout(30000)
    });
    if([429,500,502,503,504].includes(response.status)){
      const error=Error("transient read-only HTTP "+response.status);
      error.materialTransient=true;throw error;
    }
    assert.ok(response.ok,"material read-only API "+response.status+" "+path);
    return raw?await response.text():await response.json();
  });
}
test("P0 MATERIAL bounded GET retry does not retry authority or malformed data",async()=>{
  let calls=0;
  const result=await materialReadWithRetry(async()=>{
    if(++calls===1)throw new TypeError("fetch failed");
    return "verified-read";
  },async()=>{});
  assert.equal(result,"verified-read");assert.equal(calls,2);
  for(const error of [new Error("material read-only API 403"),new SyntaxError("malformed JSON"),new Error("snapshot changed")]){
    calls=0;
    await assert.rejects(materialReadWithRetry(async()=>{calls++;throw error;},async()=>{}),e=>e===error);
    assert.equal(calls,1);
  }
  calls=0;
  await assert.rejects(materialReadWithRetry(async()=>{calls++;throw new TypeError("fetch failed");},async()=>{}),/fetch failed/);
  assert.equal(calls,3);
});
async function s3Snapshot(){
  const [pr,main,branch,bootstrap]=await Promise.all([
    s3Api("/pulls/690"),s3Api("/git/ref/heads/main"),s3Api("/branches/main"),s3Api("/pulls/869")
  ]);
  const head=pr.head?.sha,base=pr.base?.sha;
  assert.ok(s3Sha(head)&&s3Sha(base));
  assert.equal(pr.number,690);assert.equal(pr.state,"open");
  assert.equal(pr.merged,false);assert.equal(pr.draft,false);
  assert.equal(pr.base.ref,"main");assert.equal(pr.head.ref,"build/p0-abs-fiscal-universal");
  assert.equal(pr.head.repo.full_name,S3_01_REPO);assert.equal(pr.base.repo.full_name,S3_01_REPO);
  assert.equal(main.object.sha,base);assert.equal(branch.commit.sha,base);
  assert.equal(branch.protected,true,"main must be protected");
  assert.equal(bootstrap.merged,true);assert.equal(bootstrap.merge_commit_sha,S3_01_BOOTSTRAP);
  assert.equal(s3Git("merge-base",S3_01_BOOTSTRAP,base),S3_01_BOOTSTRAP);
  assert.equal(s3Git("merge-base",base,head),base);
  return {head,base,author:pr.user.login};
}
async function s3ProtectedContract(base,head){
  const apiFile=await s3Api("/contents/"+S3_01_CONTRACT+"?ref="+base);
  assert.equal(apiFile.encoding,"base64");assert.equal(apiFile.sha,S3_01_BLOB);
  const bytes=Buffer.from(apiFile.content,"base64");
  assert.equal(s3Blob(bytes),apiFile.sha);
  assert.deepEqual(execFileSync("git",["show",base+":"+S3_01_CONTRACT]),bytes);
  const entry="100644 blob "+S3_01_BLOB+"\t"+S3_01_CONTRACT;
  assert.equal(s3Git("ls-tree",base,"--",S3_01_CONTRACT),entry);
  assert.equal(s3Git("ls-tree",head,"--",S3_01_CONTRACT),entry);
  const contract=JSON.parse(bytes.toString("utf8"));
  assert.equal(contract.activation_authorized,false);assert.equal(contract.state,"ACTIVE");
  assert.equal(contract.immutable_plan.path,S3_01_PLAN);
  const protectedSources=readP0690ProtectedSources(base);
  assert.equal(protectedSources.normative.verdict,"PASS");
  assert.equal(protectedSources.normative.planBlob,contract.immutable_plan.blob);
  const inventory=inventoryProtectedSemanticLines(protectedSources.semanticSources);
  const rule=buildSevenAxisSemanticBacklog(inventory).normative_rules.find(x=>x.rule_id==="PLAN-S3-01");
  assert.ok(rule&&rule.source_links.length===1);
  const source=inventory.lines.find(x=>x.id===rule.source_links[0]);
  assert.equal(source.path,S3_01_PLAN);assert.equal(source.line,23);
  assert.match(source.text,/Contrato imutável por revisão protegida/);
  return {contract,source,blob:apiFile.sha};
}
function s3Claim(snapshot,origin){
  const {head,base}=snapshot;
  const source=origin.source.path+":"+origin.source.line+"@"+origin.source.blob;
  return {id:"PLAN-S3-01",rule_id:"PLAN-S3-01",head,base,
    source_links:[origin.source.id],source_blob:origin.source.blob,
    interpretation:"No BUILD diagnostico, selecionar exclusivamente o contrato versionado na main protegida, validado contra Git e API de leitura. O avaliador local nao constitui instalacao do watchdog nem autorizacao de merge.",
    counterexample:"Um contrato candidato pode manter JSON valido e alterar o objetivo unilateralmente; a origem PR-candidate nao satisfaz N03 e nunca autoriza certificacao.",
    axes:{
      authority:{actor:"revisao protegida da main, nao executor da PR",source},
      antecedent:{event:"PR #690 aberta, main protegida e bootstrap #869 integrado; leitura do contrato pelo SHA da base",source},
      outcomes:{positive:{decision:"N03 ausente para contrato protegido autenticado; diagnostico sem autorizacao",source},
        negative:{decision:"N03 presente para contrato candidato unilateral; NO-GO",source}},
      interactions:{clauses:["PLAN-S3-04","PLAN-S3-06","PLAN-S3-07"],counterexample:"Identidade do contrato nao substitui lock, recibos, freshness ou revisao formal."},
      live:{source:"GET main/PR/contents e objetos Git reais; avaliador offline, sem watchdog LIVE",url:"https://github.com/"+S3_01_REPO+"/pull/690",head},
      revocation:{trigger:"mudanca de HEAD/base invalida snapshot; pin/checkpoint ainda exigem ato protegido; N05 permanece fail-closed",source},
      boundary:{phase:"BUILD diagnostico PRE_PROD",external:"N17(c), watchdog LIVE, App, fila, HML e PROD nao comprovados nem autorizados"}
    }};
}
function s3Evaluate(contract,evidence){
  const cleanEnv={...process.env};
  for(const key of ["GITHUB_TOKEN","CONTAOS_CANONICAL_READ_TOKEN","GH_TOKEN","GITHUB_PAT"])delete cleanEnv[key];
  const code=[
    "import json,sys,importlib.util",
    "s=importlib.util.spec_from_file_location('supervisor','scripts/auditoria/mission-supervisor.py')",
    "m=importlib.util.module_from_spec(s);s.loader.exec_module(m)",
    "data=json.load(sys.stdin)",
    "print(json.dumps(m.evaluate(data['contract'],data['evidence'])))"
  ].join("\n");
  const result=spawnSync("python",["-B","-c",code],{env:cleanEnv,input:JSON.stringify({contract,evidence}),encoding:"utf8",timeout:20000});
  assert.equal(result.status,0,result.stderr);
  return JSON.parse(result.stdout);
}
async function s3Produce(polarity){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request");
  assert.equal(process.env.GITHUB_REPOSITORY,S3_01_REPO);
  const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  assert.equal(event.pull_request.number,690);
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  assert.equal(event.pull_request.head.sha,head);assert.equal(event.pull_request.base.sha,base);
  assert.equal(s3Git("rev-parse",head+"^{tree}"),s3Git("rev-parse","HEAD^{tree}"));
  const origin=await s3ProtectedContract(base,head);
  const claim=s3Claim(snapshot,origin);
  const evidence={repo:S3_01_REPO,pr:690,head,base,live_base:base,live_head:head,
    target_branch:"main",contract_source:"protected-main",contract_blob:origin.blob,
    plan_blob:origin.contract.immutable_plan.blob,contract_integrity_verified:true,
    event:"pull_request",candidate_sha:head,author:snapshot.author,
    release_stage:"PRE_PROD"};
  const baseline=s3Evaluate(origin.contract,evidence);
  const codes=x=>x.issues.map(i=>i.code);
  assert.equal(baseline.certified,false);assert.equal(baseline.eligible,false);
  assert.equal(baseline.authoritative,false);assert.equal(codes(baseline).includes("N03"),false);
  assert.ok(codes(baseline).includes("N16"));
  let observed="PROTECTED_CONTRACT_N03_CLEAR_DIAGNOSTIC_ONLY";
  if(polarity==="NEGATIVE"){
    const candidate=structuredClone(origin.contract);
    candidate.target.objective+=" | unilateral candidate amendment";
    const candidateBlob=s3Blob(Buffer.from(JSON.stringify(candidate),"utf8"));
    assert.notEqual(candidateBlob,origin.blob);
    const negative=s3Evaluate(candidate,{...evidence,contract_source:"PR-candidate",
      contract_blob:candidateBlob,contract_integrity_verified:false});
    assert.ok(codes(negative).includes("N03"));
    assert.equal(negative.certified,false);assert.equal(negative.eligible,false);
    assert.equal(negative.authoritative,false);
    const stale=s3Evaluate(origin.contract,{...evidence,live_base:S3_01_BOOTSTRAP});
    assert.ok(codes(stale).includes("N05"));assert.equal(stale.certified,false);
    observed="CANDIDATE_N03_AND_STALE_N05_REJECTED_NO_GO";
  }
  assert.deepEqual(await s3Snapshot(),snapshot,"readback: snapshot changed");
  const run_id=Number(process.env.GITHUB_RUN_ID),run_attempt=Number(process.env.GITHUB_RUN_ATTEMPT);
  assert.ok(Number.isSafeInteger(run_id)&&run_id>0&&Number.isSafeInteger(run_attempt)&&run_attempt>0);
  const producer=S3_01_PRODUCERS[polarity];
  const [run,jobs]=await Promise.all([
    s3Api("/actions/runs/"+run_id),
    s3Api("/actions/runs/"+run_id+"/attempts/"+run_attempt+"/jobs?per_page=100")
  ]);
  assert.equal(run.id,run_id);assert.equal(run.run_attempt,run_attempt);
  assert.equal(run.event,"pull_request");assert.equal(run.head_sha,head);
  assert.equal(run.path,producer.workflow);assert.equal(run.repository.full_name,S3_01_REPO);
  assert.ok(run.pull_requests.some(x=>x.number===690&&x.head.sha===head&&x.base.sha===base));
  assert.equal(jobs.total_count,jobs.jobs.length);
  const matches=jobs.jobs.filter(x=>x.name===producer.job&&x.run_id===run_id&&x.head_sha===head&&x.status==="in_progress");
  assert.equal(matches.length,1);
  const source_path="scripts/p0-rca-impact-gate.test.mjs";
  const source_blob=s3Git("rev-parse",head+":"+source_path);
  assert.equal(s3Blob(readFileSync(source_path)),source_blob);
  const test_name="P0 MATERIAL PLAN-S3-01 "+polarity+" protected contract diagnostic";
  const expected=polarity==="POSITIVE"?"PROTECTED_CONTRACT_N03_CLEAR_DIAGNOSTIC_ONLY":"CANDIDATE_N03_AND_STALE_N05_REJECTED_NO_GO";
  assert.equal(observed,expected);
  console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
  console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
    schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),
    polarity,head,base,release_stage:"PRE_PROD",run_id,run_attempt,job_id:matches[0].id,
    source_path,source_blob,test_name,step_name:producer.step,expected,observed
  }));
}
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  test("P0 MATERIAL PLAN-S3-01 "+polarity+" protected contract diagnostic",async()=>s3Produce(polarity));
}


// Authentication is intentionally a later read-only operation on completed
// PR runs; never authenticate the producer's own in-progress run.
async function s3AuthenticatePilot(){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request_review");
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  const origin=await s3ProtectedContract(base,head);
  const claim=s3Claim(snapshot,origin),claim_sha256=semanticClaimSha256(claim);
  const listing=await s3Api("/actions/runs?event=pull_request&head_sha="+head+"&per_page=100");
  assert.equal(listing.total_count,listing.workflow_runs.length);
  const provider=await createSemanticGithubEvidenceProvider({head,base});
  const witnesses=[];
  for(const polarity of ["POSITIVE","NEGATIVE"]){
    const producer=S3_01_PRODUCERS[polarity];
    const candidates=listing.workflow_runs.filter(r=>r.event==="pull_request"&&
      r.head_sha===head&&r.status==="completed"&&r.conclusion==="success"&&r.path===producer.workflow&&
      r.pull_requests.some(p=>p.number===690&&p.head.sha===head&&p.base.sha===base));
    const receipts=[];
    for(const run of candidates){
      const jobs=await s3Api("/actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
      assert.equal(jobs.total_count,jobs.jobs.length);
      for(const job of jobs.jobs.filter(j=>j.name===producer.job&&j.conclusion==="success"&&
        j.steps.some(s=>s.name===producer.step&&s.conclusion==="success"))){
        const raw=await s3Api("/actions/jobs/"+job.id+"/logs",true);
        const markers=raw.split(/\r?\n/).map(x=>x.replace(/^\d{4}-\d{2}-\d{2}T[^\s]+Z /,"")
          .replace(/\x1b\[[0-9;]*m/g,"").trim().replace(/^# /,""))
          .filter(x=>x.startsWith("CONTAOS_SEMANTIC_WITNESS_V1 "))
          .map(x=>JSON.parse(x.slice("CONTAOS_SEMANTIC_WITNESS_V1 ".length)))
          .filter(x=>x.record_id===claim.id&&x.polarity===polarity);
        if(markers.length!==1)continue;
        const w={...markers[0],run_url:"https://github.com/"+S3_01_REPO+"/actions/runs/"+run.id,
          log_sha256:createHash("sha256").update(raw).digest("hex")};
        const ok=await provider.authenticateWitness(w,head,claim.id,polarity,
          {base,release_stage:"PRE_PROD",modality:"ASSISTED_PRE_PROD",claim_sha256});
        if(ok)receipts.push(w);
      }
    }
    assert.ok(receipts.length>0,"no authenticated current "+polarity+" receipt");
    witnesses.push(receipts.sort((a,b)=>b.run_id-a.run_id)[0]);
  }
  assert.notEqual(witnesses[0].run_id,witnesses[1].run_id);
  assert.equal(await provider.readback(),true);
  assert.deepEqual(await s3Snapshot(),snapshot);
  console.log("CONTAOS_SEMANTIC_PILOT_AUTHENTICATED_V1 "+JSON.stringify({
    ...claim,witness:witnesses[0],negative_witness:witnesses[1],
    scope:"PARTIAL_BUILD_DIAGNOSTIC",semantic_completeness:"INCONCLUSIVE",release:"NO_GO"
  }));
}
if(process.env.CONTAOS_MATERIAL_S3_01==="AUTHENTICATE"){
  test("P0 MATERIAL PLAN-S3-01 authenticate both completed PR receipts",s3AuthenticatePilot);
}


// Cumulative material batch 2: individual diagnostic predicates, never
// substitute a BUILD counterfactual for external enforcement or activation.
const S3_BATCH_2=[
 {n:3,topic:"mission lifecycle",interpretation:"A dependencia 690 autorizada pelo contrato ACTIVE pode ser diagnosticada; interrupcao, cancelamento unilateral e PR estranha nao concluem a missao.",
  counterexample:"Uma sessao interrompida ou um recibo de cancelamento local nao equivale a determinacao autenticada do titular.",
  actor:"titular do contrato protegido; controlador somente diagnostica",event:"PR filha autorizada e estado ACTIVE",positive:"AUTHORIZED_CHILD_ACTIVE_DIAGNOSTIC",negative:"INTERRUPTED_UNRELATED_AND_UNVERIFIED_CANCEL_BLOCKED",
  clauses:["PLAN-S3-01","PLAN-S3-06"],interaction:"A autorizacao de dependencia nao implica certificacao nem cancelamento.",revoke:"Interrupcao ou cancelamento sem autoridade autenticada",external:"Cancelamento formal pelo titular e estado CERTIFIED exigem recibos externos."},
 {n:4,topic:"mission lock",interpretation:"O avaliador distingue a PR filha e repositorio autorizados de uma missao estranha e rejeita conflito de lease declarado. A prova e do predicado diagnostico, nao da exclusao mutua real.",
  counterexample:"Uma segunda execucao em conflito de lease ou PR fora do contrato nao pode obter elegibilidade, mesmo com identidade de repositorio correta.",
  actor:"controlador limitado pelo contrato; enforcement real em gate separado",event:"identidade PR/repositorio e ausencia ou presenca de conflito de lease",positive:"AUTHORIZED_SCOPE_NO_CONFLICT_DIAGNOSTIC",negative:"FOREIGN_SCOPE_AND_LEASE_CONFLICT_BLOCKED",
  clauses:["PLAN-S3-01","PLAN-S3-02"],interaction:"Comparacao de escopo e conflito declarado nao substituem lock atomico nem check obrigatorio.",revoke:"Mudanca de escopo ou conflito concorrente",external:"Lease real, objetivo e enforcement nativo permanecem sem prova material neste lote."},
 {n:5,topic:"audit segregation",interpretation:"No avaliador diagnostico, identidades distintas sao condicao necessaria de revisao; a identidade do proprio autor nao pode substituir revisor elegivel.",
  counterexample:"A atribuicao da identidade do autor ao campo de revisor deve produzir N06, ainda que a PR seja autorizada.",
  actor:"revisor elegivel distinto do implementador",event:"identidades de autor e revisor no snapshot da PR",positive:"DISTINCT_IDENTITIES_NOT_AUTHORIZATION",negative:"SELF_REVIEW_N06_BLOCKED",
  clauses:["PLAN-S3-06","PLAN-S3-09"],interaction:"Segregacao de identidade nao transforma auditoria assistida em independencia de autoria nem permite merge.",revoke:"Revisor coincide com autor ou falta prova de modalidade",external:"Reutilizacao do perfil auditor, isolamento operacional e parecer formal sao obrigacoes separadas."},
 {n:6,topic:"two proof certification",interpretation:"A missao ACTIVE com BUILD local nao esta certificada. O avaliador recusa inclusive recibo offline estruturalmente completo quando a missao se declara CERTIFIED.",
  counterexample:"JSON com merge, readback, checkpoint e revisao declarados verdadeiros nao constitui prova administrativa autenticada.",
  actor:"titular e revisao elegivel, com integracao protegida",event:"avaliacao de ACTIVE ou recibo offline autodeclarado",positive:"ACTIVE_DIAGNOSTIC_NOT_CERTIFIED",negative:"SELF_DECLARED_CERTIFICATION_N01_BLOCKED",
  clauses:["PLAN-S3-03","PLAN-S3-09"],interaction:"A prova tecnica e a prova administrativa sao cumulativas; recibos locais nao substituem readback.",revoke:"HEAD/base, revisao ou recibo deixam de corresponder ao snapshot",external:"Merge protegido, recibo oficial e readback pos-merge da 690 ainda nao ocorreram."},
 {n:7,topic:"watchdog timing",interpretation:"No modelo diagnostico do watchdog, uma observacao recente nao gera alerta de estagnacao; CI com duas horas e PR sem progresso por 24 horas geram acoes especificas.",
  counterexample:"Check ainda em progresso no limite de duas horas e observacao sem progresso no limite de 24 horas nao devem ser tratados como saudaveis.",
  actor:"watchdog read-only; sem poder de merge",event:"observacoes controladas ancoradas nas PRs reais e relogio explicito",positive:"FRESH_OBSERVATION_NO_TIMING_ALERT",negative:"STALL_AND_NO_PROGRESS_ALERTS_AT_BOUNDARY",
  clauses:["PLAN-S3-08","PLAN-S3-10"],interaction:"Alerta de watchdog indica investigacao, nao retry automatico nem certificacao.",revoke:"Atingir os limites temporais exige novo diagnostico",external:"Heartbeat, schedule e supervisor LIVE com pins vigentes nao sao provados por estes cenarios controlados."},
 {n:8,topic:"causal retry",interpretation:"Com uma tentativa sem delta o predicado N08 de repeticao ainda nao incide; ao atingir duas tentativas sem delta causal a avaliacao deve bloquear.",
  counterexample:"Repetir a mesma tentativa com contador dois sem causa corrigida deve produzir N08, mesmo sem mudanca de HEAD.",
  actor:"controlador e implementador sob RCA",event:"contador inteiro de tentativas sem delta causal",positive:"ONE_ATTEMPT_NO_RETRY_THRESHOLD",negative:"TWO_ATTEMPTS_AND_MALFORMED_COUNT_BLOCKED",
  clauses:["PLAN-S3-07","PLAN-S3-10"],interaction:"O alerta temporal e o contador causal sao controles distintos; nenhum equivale a conclusao.",revoke:"Segunda tentativa sem delta ou contador invalido",external:"A medicao de progresso causal em execucoes operacionais nao e substituida pelo teste do limiar."},
 {n:10,topic:"transparent recovery",interpretation:"O watchdog diagnostico preserva a identidade da dependencia observada e identifica divergencia do pin protegido, sem afirmar elegibilidade nem certificacao.",
  counterexample:"Uma lista que omite a dependencia autorizada nao permite diagnostico completo nem proxima acao inventada.",
  actor:"controlador read-only com observacoes completas",event:"HEAD real da dependencia difere do pin do contrato; conjunto de PRs conhecido",positive:"REAL_PIN_DRIFT_WITH_ACTION_AND_IDENTITY",negative:"INCOMPLETE_OBSERVATION_REJECTED",
  clauses:["PLAN-S3-01","PLAN-S3-07"],interaction:"A acao de revalidacao nao altera o pin; a transicao protegida precisa de ato proprio.",revoke:"Mudanca do HEAD/base ou ausencia de observacao obrigatoria",external:"Atualizacao protegida do checkpoint e dos pins, retomada LIVE e continuidade da sessao nao autorizadas."}
];
const s3BatchId=d=>"PLAN-S3-"+String(d.n).padStart(2,"0");
// Protected source inventory is immutable for a verified base. Reuse it
// inside the producer process, not across HEAD/base changes or review events.
const materialInventoryByBase=new Map();
function materialInventory(base){
  if(!materialInventoryByBase.has(base)){
    const sources=readP0690ProtectedSources(base);
    const inventory=inventoryProtectedSemanticLines(sources.semanticSources);
    const worklist=buildSevenAxisSemanticBacklog(inventory);
    assert.equal(inventory.inventory_verified,true);assert.equal(worklist.worklist_verified,true);
    materialInventoryByBase.set(base,{inventory,worklist});
  }
  return materialInventoryByBase.get(base);
}
function s3BatchClaim(d,snapshot,origin){
  const id=s3BatchId(d),{head,base}=snapshot;
  const {inventory,worklist}=materialInventory(base);
  const rule=worklist.normative_rules.find(x=>x.rule_id===id);
  assert.ok(rule&&rule.source_links.length===1);
  const source=inventory.lines.find(x=>x.id===rule.source_links[0]);
  assert.equal(source.path,S3_01_PLAN);assert.equal(source.line,22+d.n);
  assert.equal(source.blob,origin.source.blob);
  const ref=source.path+":"+source.line+"@"+source.blob;
  return {id,rule_id:id,head,base,source_links:[source.id],source_blob:source.blob,
    interpretation:d.interpretation,counterexample:d.counterexample,
    axes:{
      authority:{actor:d.actor,source:ref},antecedent:{event:d.event,source:ref},
      outcomes:{positive:{decision:d.positive,source:ref},negative:{decision:d.negative,source:ref}},
      interactions:{clauses:d.clauses,counterexample:d.interaction},
      live:{source:"Contrato e identidade GitHub autenticados; predicado diagnostico executado com contrafactual controlado",url:"https://github.com/"+S3_01_REPO+"/pull/690",head},
      revocation:{trigger:d.revoke,source:ref},boundary:{phase:"BUILD diagnostico PRE_PROD",external:d.external}
    }};
}
function s3BatchEvidence(snapshot,origin){
  const {head,base,author}=snapshot;
  return {repo:S3_01_REPO,pr:690,head,base,live_base:base,live_head:head,target_branch:"main",
    contract_source:"protected-main",contract_blob:origin.blob,plan_blob:origin.contract.immutable_plan.blob,
    contract_integrity_verified:true,event:"pull_request",candidate_sha:head,author,reviewer:"Edivan5002",
    release_stage:"PRE_PROD",attempts_without_delta:0,lock_conflict:false,runner_status:"completed"};
}
function s3WatchdogDiagnostic(contract,data,now){
  const code=[
    "import json,sys,importlib.util",
    "s=importlib.util.spec_from_file_location('supervisor','scripts/auditoria/mission-supervisor.py')",
    "m=importlib.util.module_from_spec(s);s.loader.exec_module(m)",
    "d=json.load(sys.stdin)",
    "try:",
    " print(json.dumps({'report':m.assess_watchdog(d['contract'],d['data'],d['now'])}))",
    "except m.InvalidEvidence as e:",
    " print(json.dumps({'rejected':str(e)}))"
  ].join("\n");
  const env={...process.env};for(const key of ["GITHUB_TOKEN","CONTAOS_CANONICAL_READ_TOKEN","GH_TOKEN","GITHUB_PAT"])delete env[key];
  const result=spawnSync("python",["-B","-c",code],{env,input:JSON.stringify({contract,data,now}),encoding:"utf8",timeout:20000});
  assert.equal(result.status,0,result.stderr);
  return JSON.parse(result.stdout);
}
async function s3WatchdogObservations(snapshot,origin){
  const pr679=await s3Api("/pulls/"+origin.contract.target.pr);
  const pr690=await s3Api("/pulls/690");
  assert.equal(pr690.head.sha,snapshot.head);assert.equal(pr690.base.sha,snapshot.base);
  const data=[pr679,pr690].map(pr=>({repo:S3_01_REPO,number:pr.number,head_sha:pr.head.sha,
    base_sha:pr.base.sha,live_main_sha:snapshot.base,post_merge_proven:false,
    updated_at:pr.updated_at,state:pr.state,merged:pr.merged,merged_at:pr.merged_at,
    merge_commit_sha:pr.merge_commit_sha,checks:[]}));
  // Empty checks are an explicitly controlled omission, not a claim about
  // the real check list. PR identity/merge metadata are fetched from GitHub.
  return data;
}
function s3NoAuthority(r){
  assert.equal(r.certified,false);assert.equal(r.eligible,false);
  assert.equal(r.authoritative??r.authoritative_for_merge,false);
}
async function s3RunBatchPredicate(d,polarity,snapshot,origin){
  const e=s3BatchEvidence(snapshot,origin),c=origin.contract;
  const codes=r=>r.issues.map(i=>i.code),diagnose=(contract,ev)=>{
    const r=s3Evaluate(contract,ev);s3NoAuthority(r);return r;
  };
  const has=(r,code)=>assert.ok(codes(r).includes(code),"expected "+code);
  const absent=(r,code)=>assert.equal(codes(r).includes(code),false,"unexpected "+code);
  const pos=polarity==="POSITIVE";
  switch(d.n){
    case 3:{
      assert.equal(c.state,"ACTIVE");
      if(pos){const r=diagnose(c,e);absent(r,"N02");absent(r,"N07");has(r,"N16");}
      else{
        has(diagnose(c,{...e,runner_status:"interrupted"}),"N07");
        has(diagnose(c,{...e,pr:999999}),"N02");
        const fake={...c,state:"CANCELLED_BY_OWNER",cancellation_receipt:{verified:true}};
        const r=diagnose(fake,e);assert.equal(r.state,"BLOCKED_EXTERNAL");has(r,"N10");
      }break;
    }
    case 4:{
      if(pos){const r=diagnose(c,e);absent(r,"N02");absent(r,"N09");}
      else{
        has(diagnose(c,{...e,repo:"foreign/repo"}),"N02");
        has(diagnose(c,{...e,pr:999999}),"N02");
        has(diagnose(c,{...e,lock_conflict:true}),"N09");
      }break;
    }
    case 5:{
      if(pos){
        assert.notEqual(e.author.toLowerCase(),e.reviewer.toLowerCase());
        const r=diagnose(c,e);
        assert.equal(r.issues.some(i=>i.detail==="implementer and reviewer same identity or absent"),false);
        has(r,"N17");
      }else{
        const r=diagnose(c,{...e,reviewer:e.author});
        assert.ok(r.issues.some(i=>i.code==="N06"&&i.detail==="implementer and reviewer same identity or absent"));
      }break;
    }
    case 6:{
      if(pos){assert.equal(c.state,"ACTIVE");const r=diagnose(c,e);has(r,"N17");has(r,"N16");}
      else{
        const fake={...c,state:"CERTIFIED",certification_receipt:{merged:true,merge_sha:snapshot.base,
          main_readback:true,checkpoint_sha:snapshot.base,release_stage:"PRE_PROD",audit_modality:"ASSISTED_PRE_PROD",
          audit_pass:true,review_approved:true}};
        const r=diagnose(fake,e);assert.equal(r.state,"BLOCKED_EXTERNAL");
        assert.ok(r.issues.some(i=>i.code==="N01"&&i.detail==="offline evidence is not a trusted certification receipt"));
      }break;
    }
    case 7:{
      const data=await s3WatchdogObservations(snapshot,origin);
      const clock=new Date(),now=clock.toISOString();
      for(const item of data){item.updated_at=now;item.checks=[];}
      const child=data.find(x=>x.number===690);
      if(!pos){
        child.updated_at=new Date(clock.getTime()-86400000).toISOString();
        child.checks=[{id:1,head_sha:child.head_sha,integration_id:15368,name:"controlled timing counterfactual",
          status:"in_progress",conclusion:null,started_at:new Date(clock.getTime()-7200000).toISOString()}];
      }
      const x=s3WatchdogDiagnostic(c,data,now);assert.ok(x.report,x.rejected);
      s3NoAuthority(x.report);
      const actions=x.report.issues.filter(i=>i.pr===690).map(i=>i.action);
      assert.equal(actions.includes("INVESTIGATE_CI_STALL"),!pos);
      assert.equal(actions.includes("INVESTIGATE_NO_PROGRESS"),!pos);
      break;
    }
    case 8:{
      if(pos){absent(diagnose(c,{...e,attempts_without_delta:1}),"N08");}
      else{
        has(diagnose(c,{...e,attempts_without_delta:2}),"N08");
        has(diagnose(c,{...e,attempts_without_delta:"2"}),"N08");
      }break;
    }
    case 10:{
      const data=await s3WatchdogObservations(snapshot,origin);
      const now=new Date().toISOString();
      if(pos){
        assert.notEqual(snapshot.head,c.dependency_heads["690"]);
        const x=s3WatchdogDiagnostic(c,data,now);assert.ok(x.report,x.rejected);s3NoAuthority(x.report);
        assert.ok(x.report.issues.some(i=>i.pr===690&&i.code==="N05"&&i.action==="REVALIDATE_HEAD"&&
          i.detail==="dependency HEAD differs from protected mission pin"));
        assert.ok(x.report.observed_prs.some(i=>i.number===690&&i.head===snapshot.head));
        assert.ok(typeof x.report.next_action==="string"&&x.report.next_action.length>0);
      }else{
        const x=s3WatchdogDiagnostic(c,data.filter(i=>i.number!==690),now);
        assert.match(x.rejected,/N02: observations do not cover authorized PRs/);
      }break;
    }
    default:throw Error("undefined material predicate");
  }
  return pos?d.positive:d.negative;
}
async function s3BatchProducerContext(polarity){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request");assert.equal(process.env.GITHUB_REPOSITORY,S3_01_REPO);
  const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  assert.equal(event.pull_request.number,690);assert.equal(event.pull_request.head.sha,head);assert.equal(event.pull_request.base.sha,base);
  assert.equal(s3Git("rev-parse",head+"^{tree}"),s3Git("rev-parse","HEAD^{tree}"));
  const origin=await s3ProtectedContract(base,head);
  const run_id=Number(process.env.GITHUB_RUN_ID),run_attempt=Number(process.env.GITHUB_RUN_ATTEMPT);
  assert.ok(Number.isSafeInteger(run_id)&&run_id>0&&Number.isSafeInteger(run_attempt)&&run_attempt>0);
  const producer=S3_01_PRODUCERS[polarity];
  const [run,jobs]=await Promise.all([s3Api("/actions/runs/"+run_id),
    s3Api("/actions/runs/"+run_id+"/attempts/"+run_attempt+"/jobs?per_page=100")]);
  assert.equal(run.id,run_id);assert.equal(run.run_attempt,run_attempt);assert.equal(run.event,"pull_request");
  assert.equal(run.head_sha,head);assert.equal(run.path,producer.workflow);assert.equal(run.repository.full_name,S3_01_REPO);
  assert.ok(run.pull_requests.some(x=>x.number===690&&x.head.sha===head&&x.base.sha===base));
  assert.equal(jobs.total_count,jobs.jobs.length);
  const matches=jobs.jobs.filter(x=>x.name===producer.job&&x.run_id===run_id&&x.head_sha===head&&x.status==="in_progress");
  assert.equal(matches.length,1);
  const source_path="scripts/p0-rca-impact-gate.test.mjs",source_blob=s3Git("rev-parse",head+":"+source_path);
  assert.equal(s3Blob(readFileSync(source_path)),source_blob);
  return {snapshot,origin,head,base,run_id,run_attempt,job_id:matches[0].id,source_path,source_blob,step_name:producer.step};
}
const s3BatchTestName=(d,polarity)=>"P0 MATERIAL "+s3BatchId(d)+" "+polarity+" "+d.topic+" diagnostic";
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  let contextPromise;
  for(const d of S3_BATCH_2)test(s3BatchTestName(d,polarity),async()=>{
    contextPromise??=s3BatchProducerContext(polarity);
    const {snapshot,origin,...receipt}=await contextPromise;
    const claim=s3BatchClaim(d,snapshot,origin);
    const observed=await s3RunBatchPredicate(d,polarity,snapshot,origin);
    const expected=polarity==="POSITIVE"?d.positive:d.negative;
    assert.equal(observed,expected);
    assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
    console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
      schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),
      polarity,...receipt,release_stage:"PRE_PROD",test_name:s3BatchTestName(d,polarity),expected,observed
    }));
  });
}
async function s3AuthenticateBatch2(){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request_review");
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  const origin=await s3ProtectedContract(base,head);
  const listing=await s3Api("/actions/runs?event=pull_request&head_sha="+head+"&per_page=100");
  assert.equal(listing.total_count,listing.workflow_runs.length);
  const provider=await createSemanticGithubEvidenceProvider({head,base});
  const claims=S3_BATCH_2.map(d=>s3BatchClaim(d,snapshot,origin));
  const receipts=new Map(claims.map(c=>[c.id,{}]));
  for(const polarity of ["POSITIVE","NEGATIVE"]){
    const producer=S3_01_PRODUCERS[polarity];
    const candidates=listing.workflow_runs.filter(r=>r.event==="pull_request"&&r.head_sha===head&&r.status==="completed"&&
      r.conclusion==="success"&&r.path===producer.workflow&&r.pull_requests.some(p=>p.number===690&&p.head.sha===head&&p.base.sha===base))
      .sort((a,b)=>b.id-a.id);
    for(const run of candidates){
      const jobs=await s3Api("/actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
      assert.equal(jobs.total_count,jobs.jobs.length);
      for(const job of jobs.jobs.filter(j=>j.name===producer.job&&j.conclusion==="success"&&
        j.steps.some(s=>s.name===producer.step&&s.conclusion==="success"))){
        const raw=await s3Api("/actions/jobs/"+job.id+"/logs",true);
        const markers=raw.split(/\r?\n/).map(x=>x.replace(/^\d{4}-\d{2}-\d{2}T[^\s]+Z /,"")
          .replace(/\x1b\[[0-9;]*m/g,"").trim().replace(/^# /,""))
          .filter(x=>x.startsWith("CONTAOS_SEMANTIC_WITNESS_V1 "))
          .map(x=>JSON.parse(x.slice("CONTAOS_SEMANTIC_WITNESS_V1 ".length)));
        const log_sha256=createHash("sha256").update(raw).digest("hex");
        for(const claim of claims){
          if(receipts.get(claim.id)[polarity])continue;
          const hits=markers.filter(x=>x.record_id===claim.id&&x.polarity===polarity);
          if(hits.length!==1)continue;
          const w={...hits[0],run_url:"https://github.com/"+S3_01_REPO+"/actions/runs/"+run.id,log_sha256};
          if(await provider.authenticateWitness(w,head,claim.id,polarity,{base,release_stage:"PRE_PROD",
            modality:"ASSISTED_PRE_PROD",claim_sha256:semanticClaimSha256(claim)}))
            receipts.get(claim.id)[polarity]=w;
        }
      }
    }
  }
  const records=claims.map(claim=>{
    const {POSITIVE:witness,NEGATIVE:negative_witness}=receipts.get(claim.id);
    assert.ok(witness&&negative_witness,"missing authenticated witness "+claim.id);
    assert.notEqual(witness.run_id,negative_witness.run_id);
    return {...claim,witness,negative_witness};
  });
  assert.equal(await provider.readback(),true);assert.deepEqual(await s3Snapshot(),snapshot);
  for(const row of records)console.log("CONTAOS_SEMANTIC_BATCH_AUTHENTICATED_V1 "+JSON.stringify({
    ...row,scope:"PARTIAL_BUILD_DIAGNOSTIC",semantic_completeness:"INCONCLUSIVE",release:"NO_GO"
  }));
  assert.equal(records.length,7);
}
if(process.env.CONTAOS_MATERIAL_S3_01==="AUTHENTICATE"){
  test("P0 MATERIAL PLAN-S3-BATCH-2 authenticate seven pairs",s3AuthenticateBatch2);
}


// Material batch 3: PLAN section 5 N01-N17, individual diagnostic
// counterfactuals. These do NOT simulate native enforcement as a real PASS.
const S5_BATCH_3=[
 [1,"completed report","DONE ou resultado verde nao pode substituir merge e checkpoint; em contrato ACTIVE o supervisor permanece sem autoridade de certificacao.","Um recibo de certificacao autodeclarado, sem checkpoint, deve registrar N01.","titular e integracao protegida","relatorio local DONE com contrato ACTIVE","ACTIVE_REPORT_NOT_CERTIFIED","INCOMPLETE_CERTIFIED_RECEIPT_N01",["PLAN-S3-06","PLAN-S3-03"],"Relatorio de BUILD nao satisfaz prova administrativa.","Ausencia de checkpoint ou readback invalida certificacao.","Merge e checkpoint reais nao executados neste teste."],
 [2,"authorized target","A excecao de PR filha e delimitada pelo contrato protegido, pelo repositorio e pela branch alvo; nao constitui permissao geral de outra missao.","Uma PR estranha ou branch alvo diferente deve registrar N02 mesmo com contrato valido.","contrato protegido e controlador","PR 690 e target main","AUTHORIZED_TARGET_N02_CLEAR","WRONG_TARGET_OR_REPO_N02",["PLAN-S3-04","PLAN-S5-15"],"A dependencia formal nao autoriza outro alvo.","Mudanca de alvo, repositorio ou PR invalida o contexto.","Gate obrigatorio real exige prova separada."],
 [3,"contract provenance","O blob do PLAN vinculado ao contrato e a origem protegida sao predicados cumulativos de N03; a alteracao unilateral nao satisfaz essa verificacao.","Trocar o blob do PLAN ou marcar a origem como candidata deve produzir N03.","revisao protegida da main","contrato e PLAN autenticados por Git/API","PINNED_PLAN_AND_ORIGIN_N03_CLEAR","UNPINNED_PLAN_OR_CANDIDATE_N03",["PLAN-S3-01","PLAN-S5-06"],"Blob autentico nao dispensa origem protegida.","Alteracao do PLAN ou origem revoga a evidencia.","O avaliador recebe prova de origem; ativacao do produtor confiavel e externa."],
 [4,"required checks","Cada check requerido precisa aparecer uma vez no SHA efetivo com status concluido e success; neutral, skipped, ausencia ou duplicata sao falhas diagnosticas.","Mesmo checks verdes de outro SHA ou dois checks homonimos nao comprovam N04.","GitHub e supervisor diagnostico","vetor controlado de checks requeridos do contrato","EXACT_REQUIRED_CHECK_VECTOR_N04_CLEAR","STALE_NEUTRAL_SKIPPED_MISSING_DUPLICATE_N04",["PLAN-S5-06","PLAN-S5-17"],"Check individual nao substitui status do grupo.","Mudanca do SHA ou conclusao exige nova evidencia.","Checks sinteticos exercitam o validador, nao provam elegibilidade nativa."],
 [5,"snapshot freshness","A identidade HEAD/base atual deve coincidir com o snapshot observado; deriva separada de qualquer um exige N05, mesmo se o outro for preservado.","Manter o HEAD e trocar a base, ou preservar a base e trocar o HEAD, nao valida recibo antigo.","GitHub ref viva e controlador","HEAD e base obtidos por GET e Git","HEAD_BASE_CURRENT_N05_CLEAR","INDEPENDENT_HEAD_OR_BASE_DRIFT_N05",["PLAN-S5-13","PLAN-S31-06"],"Frescor do snapshot e frescor de review sao cumulativos.","Qualquer deriva invalida recibo anterior.","Avanco nativo de fila exige prova propria."],
 [6,"stage audit","Uma avaliacao PRE_PROD distingue auditoria assistida da independente e nao aceita mistura de modalidades ou identidade do autor como revisor.","Fornecer auditoria de modalidade errada ou revisor igual ao autor nao satisfaz N06.","revisor elegivel separado do autor","recibo controlado da modalidade PRE_PROD","ASSISTED_MODE_PREDICATE_N06_CLEAR","MIXED_MODE_OR_SELF_REVIEW_N06",["PLAN-S3-05","PLAN-S3-09"],"Modalidade de auditoria nao autoriza ativacao.","Troca de identidade ou modalidade invalida parecer.","Recibo controlado nao e review real nem certificacao."],
 [7,"runner termination","O estado de sessao concluida nao e certificado; cancelamento ou interrupcao do runner adiciona N07 sem promover o estado da missao.","Runner cancelado ou interrompido deve registrar N07, mesmo se as outras evidencias estiverem presentes.","controlador de sessao","estado controlado do runner","COMPLETED_RUNNER_N07_CLEAR","CANCELLED_INTERRUPTED_RUNNER_N07",["PLAN-S3-03","PLAN-S3-10"],"Termino do runner nao encerra o contrato.","Interrupcao exige retomada do checkpoint.","Sem prova de retomada autonoma neste teste."],
 [8,"retry counter","O contador de tentativas sem delta precisa ser inteiro e inferior a dois para nao acionar o limiar N08; o supervisor rejeita valores malformados.","Contador dois, tres ou textual nao deve passar pelo predicado de antiestagnacao.","controlador sob RCA","contador de tentativas controlado","INTEGER_BELOW_THRESHOLD_N08_CLEAR","RETRY_THRESHOLD_OR_TYPE_N08",["PLAN-S3-08","PLAN-S3-07"],"Heartbeat nao substitui delta causal.","Atingir limiar exige investigacao causal.","Nao prova medicao real de delta."],
 [9,"lease conflict","A ausencia de conflito declarado permite apenas diagnostico; conflito de lease exige N09, sem afirmar exclusao mutua real.","Declarar conflito de lease no mesmo HEAD deve bloquear a decisao diagnostica.","controlador de concorrencia","flag de lease controlada","NO_DECLARED_CONFLICT_N09_CLEAR","DECLARED_CONFLICT_N09",["PLAN-S3-04","PLAN-S5-09"],"Conflito e limiar de retry sao controles distintos.","Conflito requer reconciliacao de execucao.","Lease atomico e escrita concorrente reais permanecem sem prova."],
 [10,"owner cancellation","O estado ACTIVE nao e cancelado por encerramento local; um contrato CANCELLED_BY_OWNER com recibo offline continua sem autoridade autenticada.","Recibo autodeclarado de cancelamento nao pode dispensar verificacao da decisao do titular.","titular da missao","ACTIVE e contrafactual de cancelamento","ACTIVE_NO_CANCELLATION_N10_CLEAR","UNVERIFIED_OWNER_CANCEL_N10",["PLAN-S3-03","PLAN-S3-10"],"Cancelamento nao equivale a CERTIFIED.","Sem decisao verificavel nao ha encerramento.","Autorizacao real do titular nao e simulada."],
 [11,"tool availability","Ferramenta indisponivel ou publicador malformado produz N11; a ausencia desses erros no vetor controlado nao constitui autorizacao.","Erro de acesso declarado ou publisher nulo deve ser bloqueado pelo avaliador.","controlador read-only","disponibilidade e tipo de evidencia","AVAILABLE_WELL_TYPED_N11_CLEAR","UNAVAILABLE_OR_NULL_PUBLISHER_N11",["PLAN-S3-10","PLAN-S5-16"],"Indisponibilidade tecnica e identidade de publicador sao distintos.","Perda de acesso exige nova verificacao.","Nao afirma que todas falhas HTTP reais foram executadas."],
 [12,"review freshness","Review declarada APPROVED deve referir-se ao HEAD exato; recibo assinado para outro commit provoca N12 mesmo com estado textual aprovado.","Trocar apenas o HEAD da review ou o HEAD do parecer controlado invalida o predicado.","revisor elegivel e API de reviews","review e auditoria controladas no snapshot","CURRENT_REVIEW_AND_AUDIT_N12_CLEAR","STALE_REVIEW_OR_AUDIT_N12",["PLAN-S5-06","PLAN-S5-18"],"Frescor do parecer e autorizacao sao cumulativos.","Novo commit exige nova review.","Nenhuma review ficticia e publicada."],
 [13,"group context","O modelo diagnostico exige evento reconhecido, SHA do grupo ativo, base e PR unica; origem nao verificada do publicador produz N13.","Grupo com outra PR, base diversa, evento desconhecido ou origem nao verificada nao satisfaz contexto.","GitHub e publicador confiavel","contexto de grupo controlado","VALID_GROUP_SHAPE_N13_CLEAR","AMBIGUOUS_GROUP_ORIGIN_N13",["PLAN-S31-06","PLAN-S5-17"],"Contexto de grupo nao substitui status novo.","Remocao ou troca de grupo invalida evidencia.","Nao prova fila real ou ID de App instalado."],
 [14,"dependency exception","A autorizacao da dependencia 690 nao se estende a outra PR de governanca pelo simples fato de ser governanca; o numero deve integrar a lista protegida.","Trocar a PR para outra nao autorizada produz N02, mesmo no mesmo repositorio.","titular e contrato protegido","lista real de dependencias","LISTED_DEPENDENCY_N02_CLEAR","UNLISTED_GOVERNANCE_DEPENDENCY_N02",["PLAN-S3-03","PLAN-S5-03"],"Excecao filha nao e allowlist aberta.","Alteracao da lista exige revisao protegida.","Nao cria ou mescla nova PR de governanca."],
 [15,"publisher outage","No modelo diagnostico, publicador declarado indisponivel produz N15 e nunca elegibilidade, mesmo com formato correto de status.","Manter status textual success e marcar publicador indisponivel deve gerar N15.","publicador confiavel e operador autorizado","disponibilidade controlada do publicador","AVAILABLE_PUBLISHER_N15_CLEAR","UNAVAILABLE_PUBLISHER_N15",["PLAN-S6-03","PLAN-S5-17"],"Recuperacao nao autoriza merge nem bypass.","Indisponibilidade exige nova execucao confiavel.","Recuperacao de App e ruleset reais requer ensaio externo."],
 [16,"group status","Status de grupo declarado precisa ter success no SHA candidato e origem verificada para nao acionar o predicado N16 de frescor; N16 de desativacao permanece obrigatorio.","Status antigo, ausente ou pending nao satisfaz a decisao de grupo, ainda que outros checks sejam verdes.","publicador confiavel e GitHub","SHA de grupo controlado e status declarado","CURRENT_GROUP_STATUS_PREDICATE_ONLY","STALE_OR_PENDING_GROUP_STATUS_N16",["PLAN-S31-04","PLAN-S31-05"],"Admissao e decisao de grupo sao diferentes.","Novo grupo invalida status anterior.","Nenhum App ou status real e publicado neste teste."],
 [17,"authorization revocation","A review e a autorizacao especifica sao cumulativas: mesmo com review APPROVED controlada, revogacao, falta de autorizacao ou review ausente produz N17.","Manter a review e revogar exclusivamente a autorizacao, ou manter autorizacao e invalidar a review, deve acionar N17.","titular e revisor elegivel","review e autorizacao controladas no mesmo snapshot","REVIEW_AUTH_PREDICATE_N17_CLEAR","REVOKED_OR_MISSING_REVIEW_AUTH_N17",["PLAN-S31-07","EMENDA-N17-C"],"Aprovacao nao restaura autorizacao revogada.","Revogacao invalida decisao anterior.","N17(c), veto nativo e corrida pos-status exigem prova real separada."]
].map(([n,topic,interpretation,counterexample,actor,event,positive,negative,clauses,interaction,revoke,external])=>
 Object.freeze({n,topic,interpretation,counterexample,actor,event,positive,negative,clauses,interaction,revoke,external}));
const s5Id=d=>"PLAN-S5-"+String(d.n+1).padStart(2,"0");
function s5Claim(d,snapshot,origin){
  const id=s5Id(d),{head,base}=snapshot;
  const {inventory,worklist}=materialInventory(base);
  const rule=worklist.normative_rules.find(x=>x.rule_id===id);
  assert.ok(rule&&rule.source_links.length===1);
  const source=inventory.lines.find(x=>x.id===rule.source_links[0]);
  assert.equal(source.path,S3_01_PLAN);assert.equal(source.line,70+d.n);assert.equal(source.blob,origin.source.blob);
  assert.ok(source.text.includes("N"+String(d.n).padStart(2,"0")+":"));
  const ref=source.path+":"+source.line+"@"+source.blob;
  return {id,rule_id:id,head,base,source_links:[source.id],source_blob:source.blob,
    interpretation:d.interpretation,counterexample:d.counterexample,axes:{
      authority:{actor:d.actor,source:ref},antecedent:{event:d.event,source:ref},
      outcomes:{positive:{decision:d.positive,source:ref},negative:{decision:d.negative,source:ref}},
      interactions:{clauses:d.clauses,counterexample:d.interaction},
      live:{source:"Git/API do snapshot protegido e execucao do supervisor candidato sobre contrafactuais controlados; nao e enforcement LIVE",url:"https://github.com/"+S3_01_REPO+"/pull/690",head},
      revocation:{trigger:d.revoke,source:ref},boundary:{phase:"BUILD diagnostico PRE_PROD",external:d.external}
    }};
}
function s5ControlledEvidence(snapshot,origin){
  const e=s3BatchEvidence(snapshot,origin);
  // Explicitly controlled vectors, not native GitHub check/review receipts.
  const report="CONTROLLED DIAGNOSTIC TEST ONLY. Not an actual review, authorization, check, merge or release receipt. ".repeat(5);
  const review={state:"APPROVED",head:snapshot.head,login:"Edivan5002",id:"controlled-review-only"};
  const owner_authorization={verified:true,head:snapshot.head,base:snapshot.base,review_id:review.id,revoked:false};
  const assisted_audit={verified_pass:true,modality:"ASSISTED_PRE_PROD",head:snapshot.head,base:snapshot.base,review_id:review.id,
    author:snapshot.author,reviewer:"Edivan5002",contradiction_completed:true,authorship_independent:false,
    report,report_sha256:createHash("sha256").update(report).digest("hex")};
  const checks=origin.contract.requirements.required_checks.map((name,i)=>({name,sha:snapshot.head,status:"completed",conclusion:"success",run_id:"controlled-"+i}));
  return {...e,review,owner_authorization,assisted_audit,checks,publisher:{available:true},tooling:"available"};
}
function s5Run(d,polarity,snapshot,origin){
  const c=origin.contract,e=s5ControlledEvidence(snapshot,origin),pos=polarity==="POSITIVE";
  const evalCase=(ev=e,contract=c)=>{const r=s3Evaluate(contract,ev);s3NoAuthority(r);return r;};
  const contains=(r,code,detail)=>r.issues.some(i=>i.code===code&&(!detail||i.detail.includes(detail)));
  const requireIssue=(r,code,detail)=>assert.ok(contains(r,code,detail),"missing "+code+" "+(detail||""));
  const forbidIssue=(r,code,detail)=>assert.equal(contains(r,code,detail),false,"unexpected "+code+" "+(detail||""));
  // Controlled group uses a known object ID, never an assertion of a real group.
  const group={...e,event:"merge_group",candidate_sha:snapshot.base,
    merge_group:{state:"active",sha:snapshot.base,base:snapshot.base,prs:[690]},
    checks:e.checks.map(x=>({...x,sha:snapshot.base})),
    publisher:{available:true,sha:snapshot.base,state:"success",verified_origin:true}};
  const base=evalCase();requireIssue(base,"N16","activation_authorized=false");
  switch(d.n){
    case 1:
      if(pos){assert.equal(c.state,"ACTIVE");s3NoAuthority(evalCase({...e,report:"DONE"}));}
      else {let r=evalCase(e,{...c,state:"CERTIFIED",certification_receipt:{merged:true,merge_sha:snapshot.base,main_readback:false}});requireIssue(r,"N01","without both proofs");}
      break;
    case 2:
      if(pos)forbidIssue(base,"N02");
      else{requireIssue(evalCase({...e,target_branch:"other"}),"N02","unexpected target branch");requireIssue(evalCase({...e,repo:"other/repo"}),"N02","repository outside");}
      break;
    case 3:
      if(pos)forbidIssue(base,"N03");
      else {requireIssue(evalCase({...e,plan_blob:snapshot.head}),"N03");requireIssue(evalCase({...e,contract_source:"PR-candidate"}),"N03");}
      break;
    case 4:
      if(pos)forbidIssue(base,"N04");
      else for(const checks of [[],[...e.checks,e.checks[0]],e.checks.map((x,i)=>i?x:{...x,sha:snapshot.base}),...["neutral","skipped"].map(conclusion=>e.checks.map((x,i)=>i?x:{...x,conclusion}))])requireIssue(evalCase({...e,checks}),"N04");
      break;
    case 5:
      if(pos)forbidIssue(base,"N05");
      else{requireIssue(evalCase({...e,live_base:S3_01_BOOTSTRAP}),"N05","base advanced");requireIssue(evalCase({...e,live_head:snapshot.base}),"N05","head drift");}
      break;
    case 6:
      if(pos)forbidIssue(base,"N06");
      else{requireIssue(evalCase({...e,independent_audit:{}}),"N06","missing or mixed");requireIssue(evalCase({...e,reviewer:e.author}),"N06","same identity");}
      break;
    case 7:
      if(pos)forbidIssue(base,"N07");
      else for(const runner_status of ["cancelled","interrupted"])requireIssue(evalCase({...e,runner_status}),"N07");
      break;
    case 8:
      if(pos)for(const attempts_without_delta of [0,1])forbidIssue(evalCase({...e,attempts_without_delta}),"N08");
      else for(const attempts_without_delta of [2,3,"2"])requireIssue(evalCase({...e,attempts_without_delta}),"N08");
      break;
    case 9:
      if(pos)forbidIssue(base,"N09");
      else requireIssue(evalCase({...e,lock_conflict:true}),"N09","concurrent lease");
      break;
    case 10:
      if(pos){assert.equal(c.state,"ACTIVE");forbidIssue(base,"N10");}
      else{let r=evalCase(e,{...c,state:"CANCELLED_BY_OWNER",cancellation_receipt:{verified:true}});requireIssue(r,"N10","offline receipt");assert.equal(r.state,"BLOCKED_EXTERNAL");}
      break;
    case 11:
      if(pos)forbidIssue(base,"N11");
      else{requireIssue(evalCase({...e,tooling:"unavailable"}),"N11","tool/API unavailable");requireIssue(evalCase({...e,publisher:null}),"N11","publisher evidence malformed");}
      break;
    case 12:
      if(pos)forbidIssue(base,"N12");
      else{requireIssue(evalCase({...e,review:{...e.review,head:snapshot.base}}),"N12","different head");requireIssue(evalCase({...e,assisted_audit:{...e.assisted_audit,head:snapshot.base}}),"N12","audit HEAD/base stale");}
      break;
    case 13:
      if(pos)forbidIssue(evalCase(group),"N13");
      else{requireIssue(evalCase({...group,merge_group:{...group.merge_group,prs:[690,679]}}),"N13","unique PR");requireIssue(evalCase({...group,merge_group:{...group.merge_group,base:S3_01_BOOTSTRAP}}),"N13","group base");requireIssue(evalCase({...group,publisher:{...group.publisher,verified_origin:false}}),"N13","publisher integration");requireIssue(evalCase({...e,event:"unknown"}),"N13","unrecognized event");}
      break;
    case 14:
      if(pos){assert.ok(c.allowed_dependencies.includes(690));forbidIssue(base,"N02");}
      else requireIssue(evalCase({...e,pr:999999}),"N02","outside protected mission");
      break;
    case 15:
      if(pos)forbidIssue(evalCase(group),"N15");
      else requireIssue(evalCase({...group,publisher:{...group.publisher,available:false}}),"N15","trusted publisher unavailable");
      break;
    case 16:
      if(pos)forbidIssue(evalCase(group),"N16","fresh GitHub App group status absent");
      else{requireIssue(evalCase({...group,publisher:{...group.publisher,sha:snapshot.head}}),"N16","fresh GitHub App group status absent");requireIssue(evalCase({...group,publisher:{...group.publisher,state:"pending"}}),"N16","fresh GitHub App group status absent");}
      break;
    case 17:
      if(pos)forbidIssue(base,"N17");
      else{requireIssue(evalCase({...e,owner_authorization:{...e.owner_authorization,revoked:true}}),"N17","authorization stale or revoked");requireIssue(evalCase({...e,owner_authorization:null}),"N17","authorization unverified");requireIssue(evalCase({...e,review:{...e.review,state:"DISMISSED"}}),"N17","review absent/revoked/not approved");}
      break;
    default:throw Error("unknown N predicate");
  }
  return pos?d.positive:d.negative;
}
const s5TestName=(d,p)=>"P0 MATERIAL "+s5Id(d)+" "+p+" "+d.topic+" diagnostic";
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  let contextPromise;
  for(const d of S5_BATCH_3)test(s5TestName(d,polarity),async()=>{
    contextPromise??=s3BatchProducerContext(polarity);
    const {snapshot,origin,...receipt}=await contextPromise;
    const claim=s5Claim(d,snapshot,origin);
    const observed=s5Run(d,polarity,snapshot,origin);
    const expected=polarity==="POSITIVE"?d.positive:d.negative;
    assert.equal(observed,expected);
    assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
    console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
      schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),polarity,...receipt,
      release_stage:"PRE_PROD",test_name:s5TestName(d,polarity),expected,observed
    }));
  });
}
async function s5AuthenticateBatch3(){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request_review");
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  const origin=await s3ProtectedContract(base,head);
  const listing=await s3Api("/actions/runs?event=pull_request&head_sha="+head+"&per_page=100");
  assert.equal(listing.total_count,listing.workflow_runs.length);
  const provider=await createSemanticGithubEvidenceProvider({head,base});
  const claims=S5_BATCH_3.map(d=>s5Claim(d,snapshot,origin));
  const receipts=new Map(claims.map(c=>[c.id,{}]));
  for(const polarity of ["POSITIVE","NEGATIVE"]){
    const producer=S3_01_PRODUCERS[polarity];
    const candidates=listing.workflow_runs.filter(r=>r.event==="pull_request"&&r.head_sha===head&&r.status==="completed"&&r.conclusion==="success"&&
      r.path===producer.workflow&&r.pull_requests.some(p=>p.number===690&&p.head.sha===head&&p.base.sha===base)).sort((a,b)=>b.id-a.id);
    for(const run of candidates){
      const jobs=await s3Api("/actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
      assert.equal(jobs.total_count,jobs.jobs.length);
      for(const job of jobs.jobs.filter(j=>j.name===producer.job&&j.conclusion==="success"&&j.steps.some(s=>s.name===producer.step&&s.conclusion==="success"))){
        const raw=await s3Api("/actions/jobs/"+job.id+"/logs",true);
        const markers=raw.split(/\r?\n/).map(x=>x.replace(/^\d{4}-\d{2}-\d{2}T[^\s]+Z /,"").replace(/\x1b\[[0-9;]*m/g,"").trim().replace(/^# /,""))
          .filter(x=>x.startsWith("CONTAOS_SEMANTIC_WITNESS_V1 ")).map(x=>JSON.parse(x.slice("CONTAOS_SEMANTIC_WITNESS_V1 ".length)));
        const log_sha256=createHash("sha256").update(raw).digest("hex");
        for(const claim of claims){
          if(receipts.get(claim.id)[polarity])continue;
          const hits=markers.filter(x=>x.record_id===claim.id&&x.polarity===polarity);
          if(hits.length!==1)continue;
          const w={...hits[0],run_url:"https://github.com/"+S3_01_REPO+"/actions/runs/"+run.id,log_sha256};
          if(await provider.authenticateWitness(w,head,claim.id,polarity,{base,release_stage:"PRE_PROD",modality:"ASSISTED_PRE_PROD",claim_sha256:semanticClaimSha256(claim)}))receipts.get(claim.id)[polarity]=w;
        }
      }
    }
  }
  const rows=claims.map(claim=>{
    const {POSITIVE:witness,NEGATIVE:negative_witness}=receipts.get(claim.id);
    assert.ok(witness&&negative_witness,"missing authenticated witness "+claim.id);
    assert.notEqual(witness.run_id,negative_witness.run_id);return {...claim,witness,negative_witness};
  });
  assert.equal(await provider.readback(),true);assert.deepEqual(await s3Snapshot(),snapshot);
  for(const row of rows)console.log("CONTAOS_SEMANTIC_BATCH3_AUTHENTICATED_V1 "+JSON.stringify({
    ...row,scope:"PARTIAL_BUILD_DIAGNOSTIC",semantic_completeness:"INCONCLUSIVE",release:"NO_GO"}));
  assert.equal(rows.length,17);
}
if(process.env.CONTAOS_MATERIAL_S3_01==="AUTHENTICATE"){
  test("P0 MATERIAL PLAN-S5-BATCH-3 authenticate seventeen pairs",s5AuthenticateBatch3);
}


// Material batch 4: 105 distinct pairwise diagnostic interaction probes.
// These receipts intentionally omit the final normative pair decision:
// coexistence of two evaluator discriminators is not full clause adjudication.
const S5_PAIR_DISCRIMINATORS=[
 {n:2,code:"N02",detail:"unexpected target branch",change:"target_branch=other",apply:e=>({...e,target_branch:"other"})},
 {n:3,code:"N03",detail:"protected main contract/PLAN provenance",change:"plan_blob=head",apply:e=>({...e,plan_blob:e.head})},
 {n:4,code:"N04",detail:"",change:"first required check neutral",apply:e=>({...e,checks:e.checks.map((x,i)=>i?x:{...x,conclusion:"neutral"})})},
 {n:5,code:"N05",detail:"head drift",change:"live_head=base",apply:e=>({...e,live_head:e.base})},
 {n:6,code:"N06",detail:"missing or mixed audit modality",change:"mixed independent_audit",apply:e=>({...e,independent_audit:{}})},
 {n:7,code:"N07",detail:"auditor session not completed",change:"runner_status=interrupted",apply:e=>({...e,runner_status:"interrupted"})},
 {n:8,code:"N08",detail:"same attempt repeated without cause correction",change:"attempts_without_delta=2",apply:e=>({...e,attempts_without_delta:2})},
 {n:9,code:"N09",detail:"concurrent lease conflict",change:"lock_conflict=true",apply:e=>({...e,lock_conflict:true})},
 {n:11,code:"N11",detail:"tool/API unavailable",change:"tooling=unavailable",apply:e=>({...e,tooling:"unavailable"})},
 {n:12,code:"N12",detail:"review signed for different head",change:"review.head=base",apply:e=>({...e,review:{...e.review,head:e.base}})},
 {n:13,code:"N13",detail:"publisher integration identity unverified",change:"publisher.verified_origin=false",apply:e=>({...e,publisher:{...e.publisher,verified_origin:false}})},
 {n:14,code:"N02",detail:"PR outside protected mission",change:"pr=999999",apply:e=>({...e,pr:999999})},
 {n:15,code:"N15",detail:"trusted publisher unavailable",change:"publisher.available=false",apply:e=>({...e,publisher:{...e.publisher,available:false}})},
 {n:16,code:"N16",detail:"fresh GitHub App group status absent",change:"publisher.sha=head",apply:e=>({...e,publisher:{...e.publisher,sha:e.head}})},
 {n:17,code:"N17",detail:"authorization stale or revoked",change:"owner_authorization.revoked=true",apply:e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}})}
];
const s5PairRuleId=x=>s5Id(S5_BATCH_3.find(d=>d.n===x.n));
const S5_PAIRS_4=S5_PAIR_DISCRIMINATORS.flatMap((left,i)=>
  S5_PAIR_DISCRIMINATORS.slice(i+1).map(right=>({left,right,id:s5PairRuleId(left)+"|"+s5PairRuleId(right)})));
const s5PairTestName=(p,polarity)=>"P0 MATERIAL PAIR "+p.id+" "+polarity+" diagnostic coexistence";
function s5PairClaims(snapshot,origin){
  const byN=new Map(S5_BATCH_3.map(d=>[d.n,{d,claim:s5Claim(d,snapshot,origin)}]));
  const ruleOrder=materialInventory(snapshot.base).worklist.normative_rules.map(x=>x.rule_id);
  assert.equal(S5_PAIRS_4.length,105);
  assert.equal(new Set(S5_PAIRS_4.map(x=>x.id)).size,105);
  return S5_PAIRS_4.map(p=>{
    const a=byN.get(p.left.n),b=byN.get(p.right.n);
    const left=a.claim.id,right=b.claim.id;
    assert.ok(ruleOrder.indexOf(left)>=0&&ruleOrder.indexOf(left)<ruleOrder.indexOf(right));
    assert.equal(p.id,left+"|"+right);
    return {id:p.id,pair_id:p.id,left_rule_id:left,right_rule_id:right,head:snapshot.head,base:snapshot.base,
      source_links:[...new Set([...a.claim.source_links,...b.claim.source_links])],
      source_blob:origin.source.blob,
      diagnostic_relation:"COEXISTENCE_OF_SELECTED_DISCRIMINATORS_ONLY",
      interpretation:left+" ("+a.d.topic+") requires "+a.d.positive+
        "; "+right+" ("+b.d.topic+") requires "+b.d.positive+
        ". This probe checks that the selected diagnostics "+p.left.code+" ["+p.left.detail+"] and "+
        p.right.code+" ["+p.right.detail+"] are not reported for the controlled baseline and remain distinguishable under individual and combined changes.",
      counterexample:"Starting from the same controlled group vector, apply "+p.left.change+" for "+left+
        " and "+p.right.change+" for "+right+". A masking defect would suppress one targeted diagnostic when the other change is present, or report it before its own antecedent occurs.",
      pair_rationale:left+" and "+right+" are grounded in separate protected source clauses. "+
        "The actual candidate evaluator is called on the valid vector, each single change and both composition orders; only the selected discriminator interaction is tested.",
      conflict_conditions:["Either individual mutation must retain its diagnostic when the other mutation is applied; evaluation must remain nonauthoritative."],
      partial_scope:"CONTROLLED_DIAGNOSTIC_PREDICATE_INTERACTION_ONLY; final normative relation and LIVE enforcement not adjudicated",
      source_evidence:[{rule:left,links:a.claim.source_links,blob:a.claim.source_blob},{rule:right,links:b.claim.source_links,blob:b.claim.source_blob}]};
  });
}
function s5PairBaseline(snapshot,origin){
  const e=s5ControlledEvidence(snapshot,origin);
  return {...e,event:"merge_group",candidate_sha:snapshot.base,
    merge_group:{state:"active",sha:snapshot.base,base:snapshot.base,prs:[690]},
    checks:e.checks.map(x=>({...x,sha:snapshot.base})),
    publisher:{available:true,sha:snapshot.base,state:"success",verified_origin:true}};
}
const s5PairExpected=(pair,polarity)=>polarity==="POSITIVE"?
  "CONTROLLED_BASELINE_CLEARS_"+s5PairRuleId(pair.left)+"_AND_"+s5PairRuleId(pair.right):
  "SINGLE_AND_JOINT_MUTATIONS_RETAIN_"+s5PairRuleId(pair.left)+"_AND_"+s5PairRuleId(pair.right);
// Execute the real pure evaluator once per shared input vector, using one
// interpreter process. Each pair still has its own native test/receipt and
// independently checks both joint evaluation orders.
function materialEvaluateVectors(contract,vectors){
  const env={...process.env};
  for(const key of ["GITHUB_TOKEN","CONTAOS_CANONICAL_READ_TOKEN","GH_TOKEN","GITHUB_PAT"])delete env[key];
  const code=[
    "import json,sys,importlib.util",
    "s=importlib.util.spec_from_file_location('supervisor','scripts/auditoria/mission-supervisor.py')",
    "m=importlib.util.module_from_spec(s);s.loader.exec_module(m)",
    "d=json.load(sys.stdin)",
    "print(json.dumps([m.evaluate(d['contract'],v) for v in d['vectors']]))"
  ].join("\n");
  const result=spawnSync("python",["-B","-c",code],{env,input:JSON.stringify({contract,vectors}),encoding:"utf8",timeout:120000,maxBuffer:32*1024*1024});
  assert.equal(result.status,0,result.stderr||String(result.error||"batch evaluator failure"));
  const rows=JSON.parse(result.stdout);
  assert.equal(rows.length,vectors.length);
  for(const row of rows){
    s3NoAuthority(row);
    assert.ok(row.issues.some(i=>i.code==="N16"&&i.detail.includes("activation_authorized=false")));
  }
  return rows;
}
function s5PairMatrix(polarity,snapshot,origin){
  const baseline=s5PairBaseline(snapshot,origin);
  const vectors=[baseline],singles=new Map(),joints=new Map();
  if(polarity==="NEGATIVE"){
    for(const d of S5_PAIR_DISCRIMINATORS){singles.set(d.n,vectors.length);vectors.push(d.apply(baseline));}
    for(const pair of S5_PAIRS_4){
      const ab=pair.right.apply(vectors[singles.get(pair.left.n)]),
        ba=pair.left.apply(vectors[singles.get(pair.right.n)]);
      assert.deepEqual(ab,ba,pair.id+" mutation order");
      joints.set(pair.id,[vectors.length,vectors.length+1]);vectors.push(ab,ba);
    }
  }
  const results=materialEvaluateVectors(origin.contract,vectors);
  assert.equal(results.length,polarity==="POSITIVE"?1:1+S5_PAIR_DISCRIMINATORS.length+2*S5_PAIRS_4.length);
  console.log("CONTAOS_MATERIAL_EXECUTION_MATRIX "+JSON.stringify({
    polarity,records:S5_PAIRS_4.length,actual_evaluator_calls:results.length,python_processes:1
  }));
  return {baseline:results[0],singles,joints,results};
}
function s5ExecutePair(pair,polarity,matrix){
  const found=(r,d)=>r.issues.some(i=>i.code===d.code&&(!d.detail||i.detail.includes(d.detail)));
  const assertPair=(r,l,rgt)=>{
    assert.equal(found(r,pair.left),l,pair.id+" left discriminator");
    assert.equal(found(r,pair.right),rgt,pair.id+" right discriminator");
  };
  assertPair(matrix.baseline,false,false);
  if(polarity==="NEGATIVE"){
    assertPair(matrix.results[matrix.singles.get(pair.left.n)],true,false);
    assertPair(matrix.results[matrix.singles.get(pair.right.n)],false,true);
    const [i,j]=matrix.joints.get(pair.id);
    const abResult=matrix.results[i],baResult=matrix.results[j];
    assertPair(abResult,true,true);assertPair(baResult,true,true);
    assert.deepEqual(abResult,baResult,pair.id+" diagnostic order");
  }
  return s5PairExpected(pair,polarity);
}
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  let contextPromise;
  for(const [i,pair] of S5_PAIRS_4.entries())test(s5PairTestName(pair,polarity),async()=>{
    contextPromise??=(async()=>{
      const context=await s3BatchProducerContext(polarity);
      const claims=s5PairClaims(context.snapshot,context.origin);
      const matrix=s5PairMatrix(polarity,context.snapshot,context.origin);
      return {...context,claims,matrix};
    })();
    const {snapshot,origin,claims,matrix,...receipt}=await contextPromise;
    const claim=claims[i];
    assert.equal(claim.id,pair.id);
    const observed=s5ExecutePair(pair,polarity,matrix);
    const expected=s5PairExpected(pair,polarity);assert.equal(observed,expected);
    if(i===S5_PAIRS_4.length-1)assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
    console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
      schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),
      polarity,...receipt,release_stage:"PRE_PROD",test_name:s5PairTestName(pair,polarity),expected,observed
    }));
  });
}
async function s5AuthenticatePairs4(){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request_review");
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  const origin=await s3ProtectedContract(base,head);
  const listing=await s3Api("/actions/runs?event=pull_request&head_sha="+head+"&per_page=100");
  assert.equal(listing.total_count,listing.workflow_runs.length);
  const provider=await createSemanticGithubEvidenceProvider({head,base});
  const claims=s5PairClaims(snapshot,origin);
  const receipts=new Map(claims.map(c=>[c.id,{}]));
  for(const polarity of ["POSITIVE","NEGATIVE"]){
    const producer=S3_01_PRODUCERS[polarity];
    const candidates=listing.workflow_runs.filter(r=>r.event==="pull_request"&&r.head_sha===head&&r.status==="completed"&&r.conclusion==="success"&&
      r.path===producer.workflow&&r.pull_requests.some(p=>p.number===690&&p.head.sha===head&&p.base.sha===base)).sort((a,b)=>b.id-a.id);
    for(const run of candidates){
      const jobs=await s3Api("/actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
      assert.equal(jobs.total_count,jobs.jobs.length);
      for(const job of jobs.jobs.filter(j=>j.name===producer.job&&j.conclusion==="success"&&j.steps.some(s=>s.name===producer.step&&s.conclusion==="success"))){
        const raw=await s3Api("/actions/jobs/"+job.id+"/logs",true);
        const markers=raw.split(/\r?\n/).map(x=>x.replace(/^\d{4}-\d{2}-\d{2}T[^\s]+Z /,"").replace(/\x1b\[[0-9;]*m/g,"").trim().replace(/^# /,""))
          .filter(x=>x.startsWith("CONTAOS_SEMANTIC_WITNESS_V1 ")).map(x=>JSON.parse(x.slice("CONTAOS_SEMANTIC_WITNESS_V1 ".length)));
        const log_sha256=createHash("sha256").update(raw).digest("hex");
        for(const claim of claims){
          if(receipts.get(claim.id)[polarity])continue;
          const hits=markers.filter(x=>x.record_id===claim.id&&x.polarity===polarity);
          if(hits.length!==1)continue;
          const w={...hits[0],run_url:"https://github.com/"+S3_01_REPO+"/actions/runs/"+run.id,log_sha256};
          if(await provider.authenticateWitness(w,head,claim.id,polarity,{base,release_stage:"PRE_PROD",modality:"ASSISTED_PRE_PROD",claim_sha256:semanticClaimSha256(claim)}))receipts.get(claim.id)[polarity]=w;
        }
      }
    }
  }
  const rows=claims.map(claim=>{
    const {POSITIVE:witness,NEGATIVE:negative_witness}=receipts.get(claim.id);
    assert.ok(witness&&negative_witness,"missing authenticated pair witness "+claim.id);
    assert.notEqual(witness.run_id,negative_witness.run_id);return {...claim,witness,negative_witness};
  });
  assert.equal(await provider.readback(),true);assert.deepEqual(await s3Snapshot(),snapshot);
  for(const row of rows)console.log("CONTAOS_SEMANTIC_BATCH4_AUTHENTICATED_V1 "+JSON.stringify(row));
  assert.equal(rows.length,105);
}
if(process.env.CONTAOS_MATERIAL_S3_01==="AUTHENTICATE"){
  test("P0 MATERIAL PLAN-S5-BATCH-4 authenticate 105 diagnostic pairs",s5AuthenticatePairs4);
}



// Material batch 5: the two contract state transitions excluded from the
// ordinary evidence-only coexistence matrix have distinct control flow.
// N01 retains evidence diagnostics; N10 short-circuits, but never releases.
// The mutually exclusive state case is rejected by the actual contract parser.
const S5_STATE_PAIRS=(()=>{
  const ordinary=new Set(S5_PAIRS_4.map(p=>p.id));
  return S5_BATCH_3.flatMap((left,i)=>S5_BATCH_3.slice(i+1).map(right=>({
    left,right,id:s5Id(left)+"|"+s5Id(right)
  }))).filter(p=>!ordinary.has(p.id));
})();
const s5StateTestName=(p,polarity)=>"P0 MATERIAL PAIR "+p.id+" "+polarity+" state precedence";
function s5StatePairClaims(snapshot,origin){
  const byN=new Map(S5_BATCH_3.map(d=>[d.n,s5Claim(d,snapshot,origin)]));
  assert.equal(S5_STATE_PAIRS.length,31);
  return S5_STATE_PAIRS.map(p=>{
    const a=byN.get(p.left.n),b=byN.get(p.right.n);
    const stateOnly=[p.left.n,p.right.n].includes(1)&&[p.left.n,p.right.n].includes(10);
    const cancelled=[p.left.n,p.right.n].includes(10);
    const other=[p.left,p.right].find(d=>d.n!==1&&d.n!==10);
    const discriminator=S5_PAIR_DISCRIMINATORS.find(d=>d.n===other?.n);
    const relation=stateOnly?"MUTUALLY_EXCLUSIVE_CONTRACT_STATES":cancelled?
      "CANCELLATION_SHORT_CIRCUIT_RETAINS_BLOCK":"CERTIFICATION_RETAINS_BOTH_DIAGNOSTICS";
    const effect=stateOnly?
      "ACTIVE is a distinct valid state; the separate CERTIFIED and CANCELLED_BY_OWNER counterfactuals remain blocked, and the combined state is rejected by check_contract.":
      cancelled?
      "The "+discriminator.change+" counterfactual alone produces "+discriminator.code+
      "; in CANCELLED_BY_OWNER, N10 deliberately terminates evaluation first, suppressing that later diagnostic but retaining a nonauthoritative BLOCKED_EXTERNAL result.":
      "The "+discriminator.change+" counterfactual alone produces "+discriminator.code+
      "; a structurally incomplete CERTIFIED receipt adds N01 while preserving that evidence diagnostic, and the result stays BLOCKED_EXTERNAL.";
    return {id:p.id,pair_id:p.id,left_rule_id:a.id,right_rule_id:b.id,
      head:snapshot.head,base:snapshot.base,source_links:[...new Set([...a.source_links,...b.source_links])],
      source_blob:origin.source.blob,diagnostic_relation:relation,
      interpretation:p.id+": "+p.left.interpretation+" "+p.right.interpretation+" "+effect,
      counterexample:stateOnly?
        p.id+": a contract declaring state CERTIFIED|CANCELLED_BY_OWNER must not be accepted as either valid lifecycle state.":
        p.id+": apply "+discriminator.change+" and "+(cancelled?"an unverified cancellation claim":"an incomplete certification receipt")+
        "; a defect would "+(cancelled?"return authority or evaluate beyond the cancellation boundary":"omit N01 or lose the evidence diagnostic")+".",
      pair_rationale:p.id+": separate protected clauses ("+a.source_links.join(",")+
        " and "+b.source_links.join(",")+") are exercised by the actual candidate evaluator. "+effect,
      conflict_conditions:[effect],
      partial_scope:"CONTROLLED_CONTRACT_STATE_INTERACTION_ONLY; normative adjudication and external enforcement remain unproven",
      source_evidence:[{rule:a.id,links:a.source_links,blob:a.source_blob},{rule:b.id,links:b.source_links,blob:b.source_blob}]};
  });
}
function s5StateMatrix(polarity,snapshot,origin){
  assert.equal(origin.contract.state,"ACTIVE");
  const baseline=s5PairBaseline(snapshot,origin),c=origin.contract;
  const certified={...c,state:"CERTIFIED",certification_receipt:{
    merged:true,merge_sha:snapshot.base,main_readback:false}};
  const cancelled={...c,state:"CANCELLED_BY_OWNER",cancellation_receipt:{verified:true}};
  const cases=[{id:"active",contract:c,evidence:baseline}];
  if(polarity==="NEGATIVE"){
    cases.push({id:"certified",contract:certified,evidence:baseline},
      {id:"cancelled",contract:cancelled,evidence:baseline},
      {id:"dual",contract:{...certified,cancellation_receipt:cancelled.cancellation_receipt,
        state:"CERTIFIED|CANCELLED_BY_OWNER"},evidence:baseline});
    for(const d of S5_PAIR_DISCRIMINATORS){
      const evidence=d.apply(baseline);
      cases.push({id:"active:"+d.n,contract:c,evidence},
        {id:"certified:"+d.n,contract:certified,evidence},
        {id:"cancelled:"+d.n,contract:cancelled,evidence});
    }
  }
  const env={...process.env};
  for(const key of ["GITHUB_TOKEN","CONTAOS_CANONICAL_READ_TOKEN","GH_TOKEN","GITHUB_PAT"])delete env[key];
  const code=[
    "import json,sys,importlib.util",
    "s=importlib.util.spec_from_file_location('supervisor','scripts/auditoria/mission-supervisor.py')",
    "m=importlib.util.module_from_spec(s);s.loader.exec_module(m)",
    "cases=json.load(sys.stdin); rows=[]",
    "for c in cases:",
    " try: rows.append({'id':c['id'],'result':m.evaluate(c['contract'],c['evidence'])})",
    " except m.InvalidEvidence as e: rows.append({'id':c['id'],'rejected':str(e)})",
    "print(json.dumps(rows))"
  ].join("\n");
  const result=spawnSync("python",["-B","-c",code],{env,input:JSON.stringify(cases),encoding:"utf8",timeout:120000,maxBuffer:32*1024*1024});
  assert.equal(result.status,0,result.stderr||String(result.error||"state matrix evaluator failure"));
  const rows=JSON.parse(result.stdout);
  assert.equal(rows.length,cases.length);
  assert.deepEqual(rows.map(x=>x.id),cases.map(x=>x.id));
  for(const row of rows){
    if(row.id==="dual"){assert.equal(row.rejected,"mission state");continue;}
    assert.ok(row.result,row.rejected);
    s3NoAuthority(row.result);
    assert.equal(row.result.state,"BLOCKED_EXTERNAL");
  }
  console.log("CONTAOS_MATERIAL_STATE_MATRIX "+JSON.stringify({polarity,records:S5_STATE_PAIRS.length,actual_evaluator_calls:rows.length,python_processes:1}));
  return new Map(rows.map(x=>[x.id,x]));
}
function s5StateExpected(p,polarity){
  const ns=[p.left.n,p.right.n];
  return polarity==="POSITIVE"?"ACTIVE_BASELINE_CLEARS_"+p.id:
    ns.includes(1)&&ns.includes(10)?"MUTUALLY_EXCLUSIVE_STATES_REJECTED_"+p.id:
    ns.includes(10)?"CANCELLATION_PRECEDENCE_BLOCKS_"+p.id:"CERTIFICATION_AND_EVIDENCE_BLOCK_"+p.id;
}
function s5ExecuteStatePair(p,polarity,matrix){
  const ns=[p.left.n,p.right.n],other=ns.find(n=>n!==1&&n!==10);
  const d=S5_PAIR_DISCRIMINATORS.find(x=>x.n===other);
  const contains=(row,code,detail)=>row.result.issues.some(i=>i.code===code&&(!detail||i.detail.includes(detail)));
  const baseline=matrix.get("active");
  assert.equal(contains(baseline,"N01"),false);
  assert.equal(contains(baseline,"N10"),false);
  assert.ok(contains(baseline,"N16","activation_authorized=false"));
  if(d)assert.equal(contains(baseline,d.code,d.detail),false,p.id);
  if(polarity==="NEGATIVE"){
    if(ns.includes(1)){
      const cert=matrix.get("certified");
      assert.ok(contains(cert,"N01","without both proofs"),p.id);
      assert.ok(contains(cert,"N01","offline evidence"),p.id);
    }
    if(ns.includes(10))assert.deepEqual(matrix.get("cancelled").result.issues,
      [{code:"N10",detail:"offline receipt cannot authenticate cancellation by owner"}],p.id);
    if(!d){
      assert.equal(matrix.get("dual").rejected,"mission state",p.id);
    }else{
      const single=matrix.get("active:"+d.n);
      assert.ok(contains(single,d.code,d.detail),p.id);
      assert.equal(contains(single,"N01"),false,p.id);
      assert.equal(contains(single,"N10"),false,p.id);
      if(ns.includes(10)){
        const joint=matrix.get("cancelled:"+d.n);
        assert.deepEqual(joint.result.issues,matrix.get("cancelled").result.issues,p.id);
        assert.equal(contains(joint,d.code,d.detail),false,p.id);
      }else{
        const joint=matrix.get("certified:"+d.n);
        assert.ok(contains(joint,"N01","without both proofs"),p.id);
        assert.ok(contains(joint,"N01","offline evidence"),p.id);
        assert.ok(contains(joint,d.code,d.detail),p.id);
      }
    }
  }
  return s5StateExpected(p,polarity);
}
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  let contextPromise;
  for(const [i,p] of S5_STATE_PAIRS.entries())test(s5StateTestName(p,polarity),async()=>{
    contextPromise??=(async()=>{
      const context=await s3BatchProducerContext(polarity);
      return {...context,claims:s5StatePairClaims(context.snapshot,context.origin),
        matrix:s5StateMatrix(polarity,context.snapshot,context.origin)};
    })();
    const {snapshot,origin,claims,matrix,...receipt}=await contextPromise;
    const claim=claims[i];assert.equal(claim.id,p.id);
    const observed=s5ExecuteStatePair(p,polarity,matrix),expected=s5StateExpected(p,polarity);
    assert.equal(observed,expected);
    assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
    console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
      schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),
      polarity,...receipt,release_stage:"PRE_PROD",test_name:s5StateTestName(p,polarity),expected,observed
    }));
  });
}


// Scope material family: distinct protected Git obligations, not a
// substitute for administrative integration, native enforcement or review.
const S4_SCOPE_CASES=[
  [1,"plan-first","PLAN integrado e documental, ancestral do BUILD; fonte anterior a integracao nao fornece autoridade.", "Leitura protegida anterior ao PLAN e ao manifesto deve falhar.",["PLAN-S4-02","PLAN-S5-01"],"Rito formal completo de revisao e merge do BUILD tem prova separada."],
  [2,"closed-manifest","Manifesto protegido de 14 caminhos e diff real de 13 mais contrato identico; lista candidata nao concede autoridade.", "Mesmo diff com approved=false ou PR divergente e rejeitado.",["PLAN-S4-01","PLAN-S4-14"],"Manifesto nao concede poderes de ativacao."],
  [3,"agents-scope","AGENTS permanece com blob protegido e fora do manifesto vigente; a referencia proposta nao autoriza edicao nesta PR.", "Adicionar AGENTS ao diff candidato deve falhar pela allowlist.",["PLAN-S4-02","PLAN-S4-14"],"Uma futura autorizacao especifica teria de provar referencia curta e sem duplicacao."],
  [4,"orchestration-scope","Protocolo de orquestracao tem entrada Git identica na base e HEAD; candidato nao pode editar o rito vigente.", "Incluir o caminho do protocolo no diff deve ser rejeitado, mesmo sendo documento.",["PLAN-S4-02","PLAN-S3-05"],"Nao certifica eventual emenda de revisao futura."],
  [5,"new-norm","Nova norma fiscal aparece no diff real e no manifesto protegido pelo caminho exato.", "Arquivo de norma fiscal alternativo fora do manifesto deve ser rejeitado.",["PLAN-S4-02","PLAN-S4-04"],"Presenca do arquivo nao certifica seu conteudo semantico integral."],
  [6,"contract-bootstrap","Contrato da missao #679 e o blob 869 protegido identico na base e HEAD, nao uma fonte alterada pela PR.", "Avaliador recebe origem PR-candidate e integridade falsa: N03 bloqueia.",["PLAN-S3-01","PLAN-S4-02"],"Validador diagnostico nao e publicador nem enforcement real."],
  [7,"powershell-scope","Os dois scripts PowerShell mencionados condicionalmente estao excluidos do diff autorizado atual.", "Acrescentar qualquer um dos scripts sem permissao protegida deve falhar.",["PLAN-S4-02","PLAN-S4-08"],"Nao afirma necessidade tecnica de futura alteracao PowerShell."],
  [8,"internal-module","Os dois caminhos Python do supervisor e testes sao autorizados e presentes no diff, sem novo arquivo de agente.", "Novo agente Python fora dos dois caminhos deve ser rejeitado.",["PLAN-S4-07","PLAN-S4-14"],"Escopo dos arquivos nao prova instalacao de agente ou watchdog."],
  [9,"workflow-boundary","Controlador e watchdog sao os caminhos autorizados; seus blocos superiores de permissoes sao apenas read.", "Workflow extra nao autorizado falha e mutante de permissao write viola o invariante.",["PLAN-S3-05","PLAN-S4-13"],"Nao comprova enforcement nativo, credenciais ou instalacao de App."],
  [10,"checkpoint-history","O historico inteiro da base esta contido na ordem original na arvore candidata, ainda que haja novas entradas antes ou depois.", "Remover uma linha historica unica e detectado pela comparacao das duas arvores.",["PLAN-S3-10","PLAN-S3-06"],"Checkpoint candidato nao constitui readback pos-merge."],
  [11,"ledger-scope","Ledger NR-001 permanece no blob protegido e nao integra o diff desta PR; prova hipotetica nao autoriza alteracao.", "Incluir ledger sem emenda autorizada deve produzir erro de escopo.",["PLAN-S4-02","PLAN-S5-01"],"Nao declara ocorrencia real nova nem autentica um registro de ledger."],
  [12,"active-plan","PLANO_ATIVO preservado na arvore candidata; rito ADR nao pode ser autorizado retrospectivamente por esta PR.", "Alterar PLANO_ATIVO fora do manifesto deve ser bloqueado.",["PLAN-S4-01","PLAN-S4-02"],"Nao substitui rito completo do ADR-DEV-002."],
  [13,"queue-amendment","Emenda #691 integrada antes do BUILD e caminhos reais de contexto/fila autorizados pelo manifesto.", "Introduzir consumidores adicionais nao previstos, ainda que sejam gates de fila, deve falhar.",["PLAN-S31-08","PLAN-S4-02"],"Nao comprova matriz de eventos em fila real nem ativa merge_queue."],
  [14,"forbidden-product","Diff real preserva produto, tipos e dependencias; manifesto nao permite caminhos externos ao mecanismo fiscal.", "Incluir caminho src, public, dependencia ou tipo congelado deve falhar individualmente e em conjunto.",["PLAN-S4-02","PLAN-S4-08"],"Nao executa nem autoriza backend, Supabase, credenciais, main ou PROD."]
].map(([n,topic,interpretation,counterexample,clauses,external])=>({n,id:"PLAN-S4-"+String(n).padStart(2,"0"),topic,interpretation,counterexample,clauses,external}));
const S4_ORCHESTRATION="docs/frontend/governanca/PROTOCOLO_ORQUESTRACAO_AUDITORIA_AUTOMATIZADA_4_1.md";
const S4_NORM="docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_4_1.md";
const S4_CHECKPOINT="docs/frontend/ESTADO_E_RETOMADA_CONTAOS_4_1.md";
const S4_LEDGER="docs/frontend/governanca/P0_NR_001_LEDGER.json";
const S4_ACTIVE_PLAN="docs/frontend/planos/PLANO_ATIVO.json";
const s4Name=(d,p)=>"P0 MATERIAL "+d.id+" "+p+" "+d.topic+" diagnostic";
const s4Outcome=(d,p)=>d.id+"_"+(p==="POSITIVE"?"PROTECTED_SCOPE_OBSERVED":"SPECIFIC_COUNTERFACTUAL_REJECTED");
function s4ScopeClaims(snapshot,origin){
  const {inventory,worklist}=materialInventory(snapshot.base);
  return S4_SCOPE_CASES.map(d=>{
    const rule=worklist.normative_rules.find(x=>x.rule_id===d.id);
    assert.ok(rule&&rule.source_links.length===1);
    const anchor=inventory.lines.find(x=>x.id===rule.source_links[0]);
    assert.equal(anchor.path,S3_01_PLAN);
    const source=anchor.path+":"+anchor.line+"@"+anchor.blob;
    return {id:d.id,rule_id:d.id,head:snapshot.head,base:snapshot.base,
      source_links:[anchor.id],source_blob:anchor.blob,
      interpretation:d.interpretation,counterexample:d.counterexample,
      axes:{
        authority:{actor:"manifesto e fontes integradas na main protegida; controlador read-only",source},
        antecedent:{event:d.topic+" no diff e objetos Git do snapshot autenticado",source},
        outcomes:{positive:{decision:s4Outcome(d,"POSITIVE"),source},negative:{decision:s4Outcome(d,"NEGATIVE"),source}},
        interactions:{clauses:d.clauses,counterexample:d.counterexample},
        live:{source:"Git real da base/HEAD e API de leitura; contrafactuais controlados, sem enforcement LIVE",url:"https://github.com/"+S3_01_REPO+"/pull/690",head:snapshot.head},
        revocation:{trigger:"Alteracao da base, HEAD, fonte, manifesto ou caminho sob prova invalida "+d.id,source},
        boundary:{phase:"BUILD diagnostico PRE_PROD",external:d.external}
      }};
  });
}
function s4HistoryPreserved(baseText,candidateText){
  const a=baseText.split("\n"),b=candidateText.split("\n");
  let i=0;for(const line of b)if(line===a[i])i++;
  return i===a.length;
}
function s4Readonly(source){
  const m=/\npermissions:\n((?:  [a-z-]+: [a-z]+\n)+)/.exec(source);
  return !!m&&m[1].trim().split("\n").every(s=>/^[a-z-]+: read$/.test(s.trim()))&&
    !/\bpermissions:\s*write-all\b|\bruns-on:\s*self-hosted\b/i.test(source)&&
    !/\b[a-z-]+:\s*write\b/.test(m[1]);
}
async function s4ScopeContext(polarity){
  const ctx=await s3BatchProducerContext(polarity);
  const {snapshot,origin}=ctx;
  const protectedSources=readP0690ProtectedSources(snapshot.base);
  const manifest=protectedSources.manifest;
  const paths=s3Git("diff","--name-only",snapshot.base,snapshot.head).split("\n").filter(Boolean);
  assert.equal(manifest.files.length,14);
  assert.equal(paths.length,13);
  assert.deepEqual([...paths].sort(),manifest.files.filter(p=>p!==S3_01_CONTRACT).sort());
  const [plan,amend,planFiles]=await Promise.all([s3Api("/pulls/689"),s3Api("/pulls/691"),s3Api("/pulls/689/files?per_page=100")]);
  assert.equal(plan.merged,true);assert.equal(amend.merged,true);
  assert.equal(planFiles.length,1);assert.equal(planFiles[0].filename,S3_01_PLAN);
  for(const pr of [plan,amend]){
    assert.ok(s3Sha(pr.merge_commit_sha));
    assert.equal(s3Git("merge-base",pr.merge_commit_sha,snapshot.base),pr.merge_commit_sha);
  }
  const gitText=(ref,path)=>execFileSync("git",["show",ref+":"+path],{encoding:"utf8",timeout:15000,maxBuffer:16*1024*1024});
  const scope=(changed=paths,authority=manifest,prNumber=690)=>validateRcaImpact({
    planId:"75",changed,fullDiffPaths:changed,prNumber,governancePlan:authority});
  assert.deepEqual(scope().errors,[]);
  const entry=(ref,path)=>s3Git("ls-tree",ref,"--",path);
  const unchanged=path=>{
    const before=entry(snapshot.base,path);
    assert.ok(before,"missing protected path "+path);
    assert.equal(entry(snapshot.head,path),before,path+" modified");
    assert.equal(paths.includes(path),false,path+" appears in diff");
    assert.equal(manifest.files.includes(path),false,path+" unexpectedly authorized");
  };
  const allowed=path=>{
    assert.ok(manifest.files.includes(path),path+" not authorized");
    assert.ok(paths.includes(path),path+" absent from actual diff");
    assert.match(entry(snapshot.head,path),/^100644 blob [0-9a-f]{40}\s/);
  };
  const denied=(...extra)=>{
    const outcome=scope([...new Set([...paths,...extra])]);
    assert.equal(outcome.version,"P0_GOV_FULL_DIFF");
    for(const p of extra)assert.ok(outcome.errors.some(s=>s.includes("fora da allowlist full_diff")&&s.includes(p)),p+" scope not rejected");
  };
  return {...ctx,manifest,paths,plan,amend,gitText,scope,unchanged,allowed,denied,
    claims:s4ScopeClaims(snapshot,origin)};
}
function s4Execute(d,p,c){
  const neg=p==="NEGATIVE",{snapshot,origin,manifest,paths,plan,amend,gitText,scope,unchanged,allowed,denied}=c;
  switch(d.n){
    case 1:
      assert.equal(plan.changed_files,1);
      assert.equal(plan.base.ref,"main");
      assert.equal(manifest.plan_documento,S3_01_PLAN);
      if(neg)assert.throws(()=>readP0690ProtectedSources(plan.base.sha));
      break;
    case 2:
      assert.equal(manifest.approved,true);assert.equal(manifest.pr_number,690);
      assert.equal(manifest.full_diff,true);
      if(neg){
        assert.match(scope(paths,{...manifest,approved:false}).errors.join(" "),/manifesto full_diff protegido/);
        assert.match(scope(paths,{...manifest,pr_number:691}).errors.join(" "),/manifesto full_diff protegido/);
      }break;
    case 3:unchanged("AGENTS.md");if(neg)denied("AGENTS.md");break;
    case 4:unchanged(S4_ORCHESTRATION);if(neg)denied(S4_ORCHESTRATION);break;
    case 5:
      allowed(S4_NORM);
      if(neg)denied("docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_ALTERNATIVO.md");
      break;
    case 6:
      assert.equal(origin.contract.target.pr,679);assert.equal(origin.blob,S3_01_BLOB);
      assert.equal(paths.includes(S3_01_CONTRACT),false);
      if(neg){
        const e=s5ControlledEvidence(snapshot,origin);
        const bad=s3Evaluate(origin.contract,{...e,contract_source:"PR-candidate",contract_integrity_verified:false});
        s3NoAuthority(bad);
        assert.ok(bad.issues.some(x=>x.code==="N03"&&x.detail.includes("provenance")));
      }break;
    case 7:{
      const ps=["scripts/auditoria/auditar-pr.ps1","scripts/auditoria/test-controller.ps1"];
      for(const f of ps)unchanged(f);
      if(neg)for(const f of ps)denied(f);
      break;}
    case 8:
      allowed("scripts/auditoria/mission-supervisor.py");allowed("scripts/auditoria/test_mission_supervisor.py");
      assert.ok(paths.filter(p=>p.startsWith("scripts/auditoria/")).length===2);
      if(neg)denied("scripts/auditoria/novo-agente.py");
      break;
    case 9:
      for(const f of [".github/workflows/contaos-auditoria-controller.yml",".github/workflows/contaos-missao-auditoria.yml"]){
        allowed(f);const doc=gitText(snapshot.head,f);assert.equal(s4Readonly(doc),true,f);
        if(neg){const bad=doc.replace("actions: read","actions: write");assert.notEqual(doc,bad);assert.equal(s4Readonly(bad),false);}
      }
      if(neg)denied(".github/workflows/p0-privileged-publisher.yml");
      break;
    case 10:{
      allowed(S4_CHECKPOINT);
      const base=gitText(snapshot.base,S4_CHECKPOINT),head=gitText(snapshot.head,S4_CHECKPOINT);
      assert.ok(head.length>=base.length);assert.equal(s4HistoryPreserved(base,head),true);
      if(neg){
        const lines=head.split("\n"),counts=new Map();
        for(const line of lines)counts.set(line,(counts.get(line)||0)+1);
        const unique=base.split("\n").find(line=>line.trim().length>20&&counts.get(line)===1);
        assert.ok(unique,"no unique historical line for mutation");
        assert.equal(s4HistoryPreserved(base,lines.filter(line=>line!==unique).join("\n")),false);
      }break;}
    case 11:unchanged(S4_LEDGER);if(neg)denied(S4_LEDGER);break;
    case 12:unchanged(S4_ACTIVE_PLAN);if(neg)denied(S4_ACTIVE_PLAN);break;
    case 13:
      assert.equal(amend.merged,true);
      assert.equal(manifest.emenda_fila,"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md");
      for(const f of ["scripts/ci/merge-group-context.mjs","scripts/ci/merge-group-context.test.mjs",
        ".github/workflows/contaos-frontend-zero-drift.yml",".github/workflows/contaos-teste-c-independente.yml",
        ".github/workflows/p0-nr001-anti-recurrence.yml","scripts/p0-rca-impact-gate.mjs"])allowed(f);
      if(neg)for(const f of ["scripts/frontend-scope-gate.mjs","scripts/context-freshness-gate.mjs","scripts/p0-version-order-gate.mjs"])denied(f);
      break;
    case 14:{
      assert.ok(paths.every(x=>!/^(?:src|public)\//.test(x)&&!/^(?:package\.json|bun\.lockb?|pnpm-lock\.yaml|yarn\.lock)$/.test(x)));
      const disallowed=["src/integrations/supabase/types.ts","src/fora-escopo.ts","public/fora-escopo.txt","package.json","bun.lock"];
      if(neg){for(const f of disallowed)denied(f);denied(...disallowed);}
      break;}
    default:throw Error("undefined S4 material case");
  }
  return s4Outcome(d,p);
}
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  let scopePromise;
  for(const [i,d] of S4_SCOPE_CASES.entries())test(s4Name(d,polarity),async()=>{
    scopePromise??=s4ScopeContext(polarity);
    const c=await scopePromise,{snapshot,origin,manifest,paths,plan,amend,gitText,scope,unchanged,allowed,denied,claims,...receipt}=c;
    const claim=claims[i];assert.equal(claim.id,d.id);
    const observed=s4Execute(d,polarity,c),expected=s4Outcome(d,polarity);
    assert.equal(observed,expected);
    // Each marker is accepted only from an entirely successful job; a
    // final batch readback invalidates all earlier markers on drift.
    if(i===S4_SCOPE_CASES.length-1)assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
    console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
      schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),
      polarity,...receipt,release_stage:"PRE_PROD",test_name:s4Name(d,polarity),expected,observed
    }));
  });
}


// Distinct event/authority predicates. No native queue is simulated as real.
const DOMAIN_CASES=[
 ["PLAN-S3-02","activation-invariant","Controlled green evidence cannot release the candidate; enabling activation in its contract is rejected."],
 ["PLAN-S3-09","owner-separation","APPROVED and green checks do not replace separate owner authorization."],
 ["PLAN-S31-05","group-new-status","Admission SHA cannot satisfy the group status predicate."],
 ["PLAN-S31-06","group-parentage","A group must have exact base/head parents; extra or reversed parents fail."],
 ["PLAN-S31-07","stage-review","Both PR and group require current review and authorization linked to that review ID."],
 ["PLAN-S31-08","event-isolation","The actual resolver rejects push before queue lookup."],
 ["PLAN-S31-ATOM-A18","group-identity","Entry of another PR or repository fails despite matching group identity."],
 ["PLAN-S31-ATOM-A19","group-readback","A second authenticated-read interface call must detect moved PR."],
 ["PLAN-S31-ATOM-A20","group-removal","Missing queue ref or inactive entry invalidates the group."],
 ["PLAN-S8-01","historical-review","Only the current review SHA satisfies review freshness."],
 ["PLAN-S9-01","base-freshness","Changed live base fails despite a consistent stale event."],
 ["EMENDA-02","protected-manifest","The protected manifest binds exact PR and scope."],
 ["EMENDA-04","documentary-full-diff","Immutable manifesto cannot bypass checks as a documentary diff."],
 ["EMENDA-06","pr-event-base","The actual PR event base is bound to Git, not a stale event base."],
 ["EMENDA-09","group-tree","Independently expected tree and actual checkout tree must both match."],
 ["EMENDA-11","rename-origin","Both rename paths enter scope validation."],
 ["EMENDA-12","push-merge-identity","Controlled integration association requires both parents and exact merge SHA."],
 ["EMENDA-13","pre-diff-source","The manifest is read from before, not the candidate or after."],
 ["EMENDA-14","regular-doc-boundary","Ordinary documentation may retain N/A; ambiguous sensitive integration cannot."],
 ["EMENDA-18","authorization-revocation","Exclusive authorization revocation or wrong base fails with review still APPROVED."]
].map(([id,topic,obligation])=>({id,topic,obligation}));
const domainName=(d,p)=>"P0 MATERIAL "+d.id+" "+p+" "+d.topic+" domain diagnostic";
const domainOutcome=(d,p)=>d.id+"_"+(p==="POSITIVE"?"EXACT_PREDICATE_OBSERVED":"CAUSAL_MUTATION_REJECTED");
function domainClaims(snapshot){
  const {inventory,worklist}=materialInventory(snapshot.base),proposals=new Map(MATERIAL_RULE_PROPOSALS.map(x=>[x.id,x]));
  return DOMAIN_CASES.map(d=>{
    const rule=worklist.normative_rules.find(x=>x.rule_id===d.id),proposal=proposals.get(d.id);
    assert.ok(rule&&rule.source_links.length===1&&proposal);
    const a=inventory.lines.find(x=>x.id===rule.source_links[0]);assert.ok(a);
    const source=a.path+":"+a.line+"@"+a.blob;
    return {id:d.id,rule_id:d.id,head:snapshot.head,base:snapshot.base,source_links:[a.id],source_blob:a.blob,source_atom:rule.source_atom??null,
      interpretation:d.obligation,counterexample:proposal.counterexample,axes:{
      authority:{actor:"protected source and actual read-only validator",source},antecedent:{event:d.topic,source},
      outcomes:{positive:{decision:domainOutcome(d,"POSITIVE"),source},negative:{decision:domainOutcome(d,"NEGATIVE"),source}},
      interactions:{clauses:[],counterexample:proposal.counterexample},
      live:{source:"Protected Git/API snapshot; controlled predicate, not native enforcement",url:"https://github.com/"+S3_01_REPO+"/pull/690",head:snapshot.head},
      revocation:{trigger:"Change of protected source, HEAD or base invalidates receipt",source},
      boundary:{phase:"BUILD diagnostic PRE_PROD",external:"Full normative decision, native enforcement and formal authorization unproved"}}};
  });
}
function domainGroup(snapshot){
  const head=createHash("sha1").update("controlled-group"+snapshot.head).digest("hex"),tree=createHash("sha1").update("controlled-tree"+snapshot.head).digest("hex"),base=snapshot.base;
  const ref="refs/heads/gh-readonly-queue/main/pr-690-"+snapshot.head.slice(0,7);
  return {event:{action:"checks_requested",repository:{full_name:S3_01_REPO},merge_group:{head_ref:ref,head_sha:head,base_ref:"refs/heads/main",base_sha:base}},
    entry:{id:"controlled-entry",state:"AWAITING_CHECKS",headCommit:{oid:head},baseCommit:{oid:base},pullRequest:{number:690}},
    pull:{number:690,headRefOid:snapshot.head,baseRefName:"main"},liveBase:base,repo:S3_01_REPO,
    checkoutSha:head,checkoutRef:ref,gitParents:[base,snapshot.head],checkoutTree:tree,liveHeadRefSha:head,eventSha:head,observedTree:tree,expectedTree:tree};
}
function domainResolver(snapshot,variant="baseline"){
  const f=domainGroup(snapshot),g=f.event.merge_group,counts={base:0,ref:0,entry:0};
  const env={GITHUB_EVENT_NAME:variant==="wrong-event"?"push":"merge_group",GITHUB_EVENT_PATH:"/controlled-fixture",GITHUB_TOKEN:"controlled-not-a-credential",GITHUB_REPOSITORY:S3_01_REPO,GITHUB_SHA:g.head_sha,GITHUB_REF:g.head_ref};
  const http=async(path,_token,post)=>{
    if(path==="/graphql"){
      assert.ok(post.query.includes("mergeQueueEntry"));counts.entry++;
      const pull=structuredClone(f.pull),entry=structuredClone(f.entry);
      if(variant==="moved-pr"&&counts.entry===2)pull.headRefOid=snapshot.base;
      if(variant==="inactive")entry.state="LOCKED";
      return {data:{repository:{pullRequest:{...pull,mergeQueueEntry:entry}}}};
    }
    if(path.endsWith("/git/ref/heads/main")){counts.base++;return {object:{sha:snapshot.base}};}
    if(path.endsWith("/git/ref/"+g.head_ref.slice(5))){counts.ref++;if(variant==="missing-ref")throw Error("controlled 404 queue ref removed");return {ref:g.head_ref,object:{type:"commit",sha:g.head_sha}};}
    throw Error("unexpected controlled read "+path);
  };
  const gitFn=(...args)=>{
    const key=args.join(" ");
    if(key==="rev-parse HEAD")return g.head_sha;
    if(key==="rev-parse HEAD^{tree}"||key==="rev-parse "+g.head_sha+"^{tree}")return f.observedTree;
    if(key==="show -s --format=%P HEAD")return f.gitParents.join(" ");
    if(key==="merge-tree --write-tree "+snapshot.base+" "+snapshot.head)return f.expectedTree;
    throw Error("unexpected controlled git "+key);
  };
  return {env,http,gitFn,readEvent:()=>f.event,counts};
}
async function domainExecute(d,p,ctx){
  const neg=p==="NEGATIVE",{snapshot,origin}=ctx,c=origin.contract;
  const e=s5ControlledEvidence(snapshot,origin),group=s5PairBaseline(snapshot,origin);
  const ev=(v,contract=c)=>{const r=s3Evaluate(contract,v);s3NoAuthority(r);return r;};
  const has=(r,code,detail)=>r.issues.some(x=>x.code===code&&(!detail||x.detail.includes(detail)));
  const f=domainGroup(snapshot);
  const badGroup=(mutate,pattern)=>{const x=structuredClone(f);mutate(x);const r=verifyDomainGroup(x);assert.equal(r.valid,false);assert.match(r.issues.join("; "),pattern);};
  const goodGroup=()=>{const r=verifyDomainGroup(f);assert.equal(r.valid,true);assert.equal(r.pr,690);};
  const manifest=()=>readP0690ProtectedSources(snapshot.base).manifest;
  const scope=(paths,m=manifest())=>validateRcaImpact({planId:"75",changed:paths,fullDiffPaths:paths,prNumber:690,governancePlan:m});
  switch(d.id){
    case "PLAN-S3-02":
      assert.equal(c.activation_authorized,false);assert.ok(has(ev(e),"N16","activation_authorized=false"));
      if(neg)assert.throws(()=>s3Evaluate({...c,activation_authorized:true},e),/privileged activation must remain disabled/);break;
    case "PLAN-S3-09":
      assert.equal(e.review.state,"APPROVED");assert.equal(has(ev(e),"N17"),false);assert.ok(has(ev(e),"N16","activation_authorized=false"));
      if(neg)assert.ok(has(ev({...e,owner_authorization:null}),"N17","specific owner authorization unverified"));break;
    case "PLAN-S31-05":
      assert.equal(has(ev(group),"N16","fresh GitHub App group status absent"),false);
      if(neg)assert.ok(has(ev({...group,publisher:{...group.publisher,sha:snapshot.head}}),"N16","fresh GitHub App group status absent"));break;
    case "PLAN-S31-06":
      goodGroup();if(neg){badGroup(x=>x.gitParents.push(f.event.merge_group.head_sha),/group parentage/);badGroup(x=>x.gitParents.reverse(),/group parentage/);}break;
    case "PLAN-S31-07":
      for(const v of [e,group]){assert.equal(has(ev(v),"N17"),false);if(neg){
        assert.ok(has(ev({...v,review:{...v.review,id:"different-controlled-review"}}),"N17","authorization stale or revoked"));
        assert.ok(has(ev({...v,review:{...v.review,head:snapshot.base}}),"N12","different head"));}}break;
    case "PLAN-S31-08":{
      assert.equal((await resolveDomainContext(domainResolver(snapshot))).valid,true);
      if(neg){const bad=domainResolver(snapshot,"wrong-event");await assert.rejects(()=>resolveDomainContext(bad),/not a merge_group event/);assert.deepEqual(bad.counts,{base:0,ref:0,entry:0});}break;}
    case "PLAN-S31-ATOM-A18":
      goodGroup();if(neg){badGroup(x=>x.entry.pullRequest.number=679,/entry does not belong/);badGroup(x=>x.event.repository.full_name="contaos999999/develop",/repository not authenticated/);}break;
    case "PLAN-S31-ATOM-A19":{
      const good=domainResolver(snapshot);assert.equal((await resolveDomainContext(good)).valid,true);assert.deepEqual(good.counts,{base:2,ref:2,entry:2});
      if(neg)await assert.rejects(()=>resolveDomainContext(domainResolver(snapshot,"moved-pr")),/entry removed, changed or PR moved/);break;}
    case "PLAN-S31-ATOM-A20":
      goodGroup();if(neg){await assert.rejects(()=>resolveDomainContext(domainResolver(snapshot,"missing-ref")),/404 queue ref removed/);await assert.rejects(()=>resolveDomainContext(domainResolver(snapshot,"inactive")),/entry missing\/inactive/);}break;
    case "PLAN-S8-01":
      assert.equal(has(ev(e),"N12"),false);if(neg)assert.ok(has(ev({...e,review:{...e.review,head:S3_01_BOOTSTRAP}}),"N12","different head"));break;
    case "PLAN-S9-01":
      goodGroup();if(neg)badGroup(x=>x.liveBase=snapshot.head,/group base differs from live protected main/);break;
    case "EMENDA-02":{
      const m=manifest();assert.equal(m.pr_number,690);assert.equal(m.approved,true);assert.deepEqual(scope([S4_NORM],m).errors,[]);
      if(neg)assert.match(scope([S4_NORM],{...m,pr_number:691}).errors.join(" "),/manifesto full_diff protegido/);break;}
    case "EMENDA-04":
      assert.equal(assertImmutableP0Governance([S4_NORM],"pull_request"),true);assert.deepEqual(scope([S4_NORM]).errors,[]);
      if(neg)assert.match(scope([S4_NORM,IMMUTABLE_P0_690_MANIFEST]).errors.join(" "),/manifesto protegido #690 imutável/);break;
    case "EMENDA-06":{
      const payload={repository:{full_name:S3_01_REPO},pull_request:{number:690,base:{ref:"main",sha:snapshot.base},head:{sha:snapshot.head}}};
      const verify=payload=>resolvePrContext("pull_request",snapshot.base,snapshot.head,[S4_NORM],"fixture-only",snapshot.base,{payload,gitFn:s3Git,apiGet:async()=>{throw Error("unexpected API");}});
      assert.equal((await verify(payload)).manifestBase,snapshot.base);
      if(neg){const x=structuredClone(payload);x.pull_request.base.sha=snapshot.head;await assert.rejects(()=>verify(x),/evento não comprovados/);}break;}
    case "EMENDA-09":
      goodGroup();if(neg){badGroup(x=>x.expectedTree=snapshot.head,/group tree differs/);badGroup(x=>x.checkoutTree=snapshot.head,/checkout tree/);}break;
    case "EMENDA-11":{
      const from="scripts/auditoria/mission-supervisor.py",to="scripts/auditoria/test_mission_supervisor.py";
      const rename=old=>parseFullDiffNameStatus(["R100",old,to,""].join("\0"));
      assert.deepEqual(rename(from),[from,to]);assert.deepEqual(scope(rename(from)).errors,[]);
      if(neg){const bad=rename("src/unauthorized.ts");assert.ok(bad.includes("src/unauthorized.ts"));assert.match(scope(bad).errors.join(" "),/fora da allowlist full_diff: src\/unauthorized.ts/);}break;}
    case "EMENDA-12":
      assert.equal((await fakeEvent("push",[S4_NORM],690)).number,690);
      if(neg){await assert.rejects(()=>fakeEvent("push",[S4_NORM],690,{gitFn:(...a)=>a[0]==="rev-list"?EVT_HEAD+" "+EVT_BASE:fakeGit(...a)}),/merge da #690 não comprovado/);
        await assert.rejects(()=>fakeEvent("push",[S4_NORM],690,{apiGet:async path=>path.endsWith("/pulls")?[{number:690}]:{number:690,merged_at:"2026-11-21T00:00:00Z",base:{ref:"main"},merge_commit_sha:PR_HEAD,head:{sha:PR_HEAD}}}),/associação PR\/commit de integração/);}break;
    case "EMENDA-13":{
      const reads=[],x=await fakeEvent("push",[S4_NORM],690,{gitFn:(...a)=>{if(a[0]==="show")reads.push(a[1]);return fakeGit(...a);}});
      assert.equal(x.manifestBase,EVT_BASE);assert.deepEqual(reads,[EVT_BASE+":"+IMMUTABLE_P0_690_MANIFEST]);
      if(neg)await assert.rejects(()=>fakeEvent("push",[S3_01_CONTRACT],701,{gitFn:(...a)=>{if(a[0]==="show")throw Error("missing protected manifest");return fakeGit(...a);}}),/documento central sem manifesto protegido/);break;}
    case "EMENDA-14":{
      const apiGet=async()=>[{number:690},{number:701}];assert.equal((await fakeEvent("push",["docs/frontend/planos/DOC_COMUM.md"],701,{apiGet})).ordinaryDocument,true);
      if(neg)await assert.rejects(()=>fakeEvent("push",[S4_NORM],690,{apiGet}),/PR ambígua/);break;}
    case "EMENDA-18":
      assert.equal(has(ev(e),"N17"),false);
      if(neg)for(const auth of [{...e.owner_authorization,revoked:true},{...e.owner_authorization,base:snapshot.head}]){assert.equal(e.review.state,"APPROVED");assert.ok(has(ev({...e,owner_authorization:auth}),"N17","authorization stale or revoked"));}break;
    default:throw Error("undefined material domain");
  }
  return domainOutcome(d,p);
}
if(["POSITIVE","NEGATIVE"].includes(process.env.CONTAOS_MATERIAL_S3_01)){
  const polarity=process.env.CONTAOS_MATERIAL_S3_01;
  let promise;
  for(const [i,d] of DOMAIN_CASES.entries())test(domainName(d,polarity),async()=>{
    promise??=(async()=>{const ctx=await s3BatchProducerContext(polarity);return {...ctx,claims:domainClaims(ctx.snapshot)};})();
    const ctx=await promise,{snapshot,origin,claims,...receipt}=ctx;
    const claim=claims[i];assert.equal(claim.id,d.id);
    const expected=domainOutcome(d,polarity),observed=await domainExecute(d,polarity,ctx);
    assert.equal(observed,expected);if(i===DOMAIN_CASES.length-1)assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_SEMANTIC_CLAIM_V1 "+JSON.stringify(claim));
    console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({schema:"contaos.semantic-witness.v1",record_id:claim.id,claim_sha256:semanticClaimSha256(claim),polarity,...receipt,release_stage:"PRE_PROD",test_name:domainName(d,polarity),expected,observed}));
  });
}

// Single authenticator for the cumulative material catalog. The existing
// provider is authoritative; indexed logs avoid a scan/download per claim.
// Diagnostic records remain partial, not a full semantic ledger or verdict.
async function materialAuthenticateCumulative(){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request_review");
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  const origin=await s3ProtectedContract(base,head);
  const groups=[
    {marker:"CONTAOS_SEMANTIC_PILOT_AUTHENTICATED_V1",claims:[s3Claim(snapshot,origin)]},
    {marker:"CONTAOS_SEMANTIC_BATCH_AUTHENTICATED_V1",claims:S3_BATCH_2.map(d=>s3BatchClaim(d,snapshot,origin))},
    {marker:"CONTAOS_SEMANTIC_BATCH3_AUTHENTICATED_V1",claims:S5_BATCH_3.map(d=>s5Claim(d,snapshot,origin))},
    {marker:"CONTAOS_SEMANTIC_BATCH4_AUTHENTICATED_V1",claims:s5PairClaims(snapshot,origin)},
    {marker:"CONTAOS_SEMANTIC_BATCH5_AUTHENTICATED_V1",claims:s5StatePairClaims(snapshot,origin)},
    {marker:"CONTAOS_SEMANTIC_BATCH6_AUTHENTICATED_V1",claims:s4ScopeClaims(snapshot,origin)},
    {marker:"CONTAOS_SEMANTIC_BATCH7_AUTHENTICATED_V1",claims:domainClaims(snapshot)}
  ];
  const claims=groups.flatMap(g=>g.claims);
  const byId=new Map(claims.map(c=>[c.id,c]));
  assert.equal(claims.length,195);assert.equal(byId.size,claims.length);
  const receipts=new Map(claims.map(c=>[c.id,{}]));
  const listing=await s3Api("/actions/runs?event=pull_request&head_sha="+head+"&per_page=100");
  assert.equal(listing.total_count,listing.workflow_runs.length);
  const provider=await createSemanticGithubEvidenceProvider({head,base,
    api:p=>s3Api(p.replace("/repos/"+S3_01_REPO,"")),
    readLog:id=>s3Api("/actions/jobs/"+id+"/logs",true)});
  for(const polarity of ["POSITIVE","NEGATIVE"]){
    const producer=S3_01_PRODUCERS[polarity];
    const candidates=listing.workflow_runs.filter(r=>r.event==="pull_request"&&r.head_sha===head&&r.status==="completed"&&r.conclusion==="success"&&
      r.path===producer.workflow&&r.pull_requests.some(p=>p.number===690&&p.head.sha===head&&p.base.sha===base)).sort((a,b)=>b.id-a.id);
    for(const run of candidates){
      const jobs=await s3Api("/actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
      assert.equal(jobs.total_count,jobs.jobs.length);
      for(const job of jobs.jobs.filter(j=>j.name===producer.job&&j.conclusion==="success"&&j.steps.some(s=>s.name===producer.step&&s.conclusion==="success"))){
        const raw=await s3Api("/actions/jobs/"+job.id+"/logs",true);
        const log_sha256=createHash("sha256").update(raw).digest("hex");
        const indexed=new Map();
        for(const line of raw.split(/\r?\n/)){
          const normalized=line.replace(/^\d{4}-\d{2}-\d{2}T[^\s]+Z /,"").replace(/\x1b\[[0-9;]*m/g,"").trim().replace(/^# /,"");
          const marker="CONTAOS_SEMANTIC_WITNESS_V1 ";
          if(!normalized.startsWith(marker))continue;
          const row=JSON.parse(normalized.slice(marker.length));
          if(row.polarity!==polarity)continue;
          assert.ok(byId.has(row.record_id),"unexpected record "+row.record_id);
          assert.ok(!indexed.has(row.record_id),"duplicate receipt "+row.record_id);
          indexed.set(row.record_id,row);
        }
        for(const [id,marker] of indexed){
          if(receipts.get(id)[polarity])continue;
          const w={...marker,run_url:"https://github.com/"+S3_01_REPO+"/actions/runs/"+run.id,log_sha256};
          if(await provider.authenticateWitness(w,head,id,polarity,{base,release_stage:"PRE_PROD",modality:"ASSISTED_PRE_PROD",claim_sha256:semanticClaimSha256(byId.get(id))}))
            receipts.get(id)[polarity]=w;
        }
      }
      if(claims.every(c=>receipts.get(c.id)[polarity]))break;
    }
    assert.ok(claims.every(c=>receipts.get(c.id)[polarity]),"incomplete authenticated "+polarity+" catalog");
  }
  const rows=new Map(claims.map(claim=>{
    const {POSITIVE:witness,NEGATIVE:negative_witness}=receipts.get(claim.id);
    assert.ok(witness&&negative_witness,"missing authenticated witness "+claim.id);
    assert.notEqual(witness.run_id,negative_witness.run_id);
    return [claim.id,{...claim,witness,negative_witness}];
  }));
  assert.equal(await provider.readback(),true);
  assert.deepEqual(await s3Snapshot(),snapshot);
  for(const group of groups)for(const claim of group.claims){
    const row=rows.get(claim.id);
    console.log(group.marker+" "+JSON.stringify({...row,scope:"PARTIAL_BUILD_DIAGNOSTIC",semantic_completeness:"INCONCLUSIVE",release:"NO_GO"}));
  }
  console.log("CONTAOS_MATERIAL_CUMULATIVE_AUTH "+JSON.stringify({head,base,records:rows.size,witnesses:2*rows.size,scope:"PARTIAL_BUILD_DIAGNOSTIC",semantic_completeness:"INCONCLUSIVE"}));
}
if(process.env.CONTAOS_MATERIAL_S3_01==="AUTHENTICATE"){
  test("P0 MATERIAL CUMULATIVE authenticate catalog",materialAuthenticateCumulative);
}


// RCA: the coexistence-only producer excludes N01 (CERTIFIED) and N10
// (CANCELLED_BY_OWNER). Those states have different evaluator control flow.
test("P0 MATERIAL TRIAGE: section 5 state-transition pair coverage is exhaustive",()=>{
  const produced=new Set([...S5_PAIRS_4,...S5_STATE_PAIRS].map(p=>p.id));
  assert.equal(produced.size,136);
  const ids=S5_BATCH_3.map(s5Id);
  const missing=ids.flatMap((left,i)=>ids.slice(i+1).map(right=>left+"|"+right))
    .filter(id=>!produced.has(id));
  assert.deepEqual(missing,[],"missing state-specific pair producers: "+missing.join(","));
});


// Operational material queue: a scheduling index, NOT another semantic
// certification path. Every work item carries its protected source references
// and dependencies. A partial diagnostic never changes a rule's final status.
function materialRuleFamily(id){
  if(/^PLAN-S3-\d/.test(id))return "01-MISSION-LIFECYCLE";
  if(/^PLAN-S31-/.test(id))return "02-NATIVE-ADMISSION-QUEUE";
  if(/^PLAN-S4-/.test(id))return "03-SCOPE-AND-PLAN";
  if(/^PLAN-S5-/.test(id))return "04-CAUSAL-NEGATIVES";
  if(/^PLAN-S6-/.test(id))return "05-RECOVERY-BOUNDARIES";
  if(/^PLAN-S7-/.test(id))return "06-ACTOR-HANDOFF";
  if(/^PLAN-S8-/.test(id))return "07-VISUAL-AND-ECONOMY";
  if(/^PLAN-S(9|10)-/.test(id))return "08-FRESHNESS-AND-REVIEW";
  if(/^EMENDA-N17-/.test(id))return "09-REVOCATION-NATIVE";
  if(/^EMENDA-\d/.test(id))return "10-QUEUE-AMENDMENT";
  throw Error("Unmapped protected rule family "+id);
}
const materialStableHash=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
function materialBuildWorkCatalog(base,head){
  const {inventory,worklist}=materialInventory(base);
  const sentences=inventorySemanticSentenceCandidates(inventory);
  assert.equal(sentences.partition_verified,true);
  const ruleById=new Map(worklist.normative_rules.map(r=>[r.rule_id,r]));
  const proposals=new Map(MATERIAL_RULE_PROPOSALS.map(x=>[x.id,x]));
  assert.equal(proposals.size,137);assert.equal(ruleById.size,137);
  assert.ok([...ruleById.keys()].every(id=>proposals.has(id)));
  for(const field of ['interpretation','counterexample'])assert.equal(new Set(MATERIAL_RULE_PROPOSALS.map(p=>p[field].trim())).size,137);
  const sourceById=new Map(inventory.lines.map(s=>[s.id,s]));
  const related=new Map(inventory.lines.map(s=>[s.id,[]]));
  for(const r of worklist.normative_rules){
    assert.ok(r.source_links.length>0);
    for(const id of r.source_links){
      assert.ok(related.has(id));
      related.get(id).push(r.rule_id);
    }
  }
  const sourceAnchor=id=>{
    const s=sourceById.get(id);assert.ok(s);
    return {source_id:id,path:s.path,line:s.line,blob:s.blob,text_sha256:s.text_sha256};
  };
  const candidateTests=new Map([
    ["PLAN-S3-01",["P0 MATERIAL PLAN-S3-01 POSITIVE protected contract diagnostic","P0 MATERIAL PLAN-S3-01 NEGATIVE protected contract diagnostic"]],
    ...S3_BATCH_2.map(d=>[s3BatchId(d),[s3BatchTestName(d,"POSITIVE"),s3BatchTestName(d,"NEGATIVE")]]),
    ...S5_BATCH_3.map(d=>[s5Id(d),[s5TestName(d,"POSITIVE"),s5TestName(d,"NEGATIVE")]]),
    ...S5_PAIRS_4.map(p=>[p.id,[s5PairTestName(p,"POSITIVE"),s5PairTestName(p,"NEGATIVE")]]),
    ...S5_STATE_PAIRS.map(p=>[p.id,[s5StateTestName(p,"POSITIVE"),s5StateTestName(p,"NEGATIVE")]]),
    ...S4_SCOPE_CASES.map(d=>[d.id,[s4Name(d,"POSITIVE"),s4Name(d,"NEGATIVE")]]),
    ...DOMAIN_CASES.map(d=>[d.id,[domainName(d,"POSITIVE"),domainName(d,"NEGATIVE")]])
  ]);
  assert.equal(candidateTests.size,195);
  const items=[];
  const add=(kind,id,family,sourceIds,dependencies,details)=>{
    assert.ok(sourceIds.length);
    const tests=candidateTests.get(id)||null;
    items.push({kind,id,family,anchors:[...new Set(sourceIds)].map(sourceAnchor),
      dependencies:[...new Set(dependencies)],...details,
      candidate_test_names:tests,definition_status:tests?"PARTIAL_DIAGNOSTIC_DEFINED":"MATERIAL_DEFINITION_REQUIRED",
      final_semantic_status:"UNADJUDICATED",positive_witness:null,negative_witness:null,
      witness_slots_required:2});
  };
  for(const r of worklist.normative_rules){
    const atom=r.source_atom;
    const source=sourceById.get(r.source_links[0]);
    const exact=atom?source.text.slice(atom.start,atom.end):source.text;
    add("RULE",r.rule_id,materialRuleFamily(r.rule_id),r.source_links,[],
      {exact_text:exact,atom:atom??null,axes_required:7,material_proposal:proposals.get(r.rule_id)});
  }
  for(const s of sentences.candidates){
    const source=sourceById.get(s.source_id);assert.ok(source);
    const deps=related.get(s.source_id);
    const exact=source.text.slice(s.start,s.end);
    assert.equal(createHash("sha256").update(exact).digest("hex"),s.text_sha256);
    // Dependencies are scheduling hints (the related rules must be reviewed
    // first); they do not imply that those rules entail the whole sentence.
    add("SENTENCE",s.id,"11-SENTENCE-ADJUDICATION",[s.source_id],deps,
      {start:s.start,end:s.end,exact_text:exact,text_sha256:s.text_sha256,classification:null});
  }
  for(const s of inventory.lines)
    add("SOURCE",s.id,"12-REVERSE-SOURCE-COVERAGE",[s.id],
      [...related.get(s.id),...sentences.candidates.filter(a=>a.source_id===s.id).map(a=>a.id)],
      {exact_text:s.text,text_sha256:s.text_sha256,source_coverage_decision:null});
  const rules=worklist.normative_rules;
  for(let i=0;i<rules.length;i++)for(let j=i+1;j<rules.length;j++){
    const left=rules[i],right=rules[j],id=left.rule_id+"|"+right.rule_id;
    const families=[materialRuleFamily(left.rule_id),materialRuleFamily(right.rule_id)].sort();
    add("PAIR",id,"13-PAIR/"+families.join("+"),[...left.source_links,...right.source_links],
      [left.rule_id,right.rule_id],{left_rule_id:left.rule_id,right_rule_id:right.rule_id,decision:null,
        required_adjudication:["INTERACTS","NONINTERACTING","CONFLICT"]});
  }
  const canonicalIds=new Set([...ruleById.keys(),...sentences.candidates.map(s=>s.id),
    ...sourceById.keys(),...rules.flatMap((a,i)=>rules.slice(i+1).map(b=>a.rule_id+"|"+b.rule_id))]);
  assert.equal(canonicalIds.size,9952);
  const buckets=new Map();
  for(const row of items){
    if(!buckets.has(row.family))buckets.set(row.family,[]);
    buckets.get(row.family).push(row);
  }
  const shards=[];
  for(const [family,rows] of [...buckets].sort(([a],[b])=>a.localeCompare(b))){
    for(let i=0;i<rows.length;i+=256){
      const records=rows.slice(i,i+256);
      shards.push({shard_id:"SHARD-"+String(shards.length+1).padStart(3,"0"),
        family,records,sha256:materialStableHash(records)});
    }
  }
  const catalog={schema:"contaos.material-execution-work-queue.v1",head,base,
    source_blobs:inventory.source_blobs,
    counts:{rules:137,sentences:381,sources:118,pairs:9316,records:9952,witness_slots:19904},
    shard_limit:256,shards,
    semantic_completeness:"INCONCLUSIVE",release:"NO_GO"};
  materialValidateWorkCatalog(catalog,canonicalIds);
  return {catalog,canonicalIds};
}
function materialValidateWorkCatalog(catalog,canonicalIds){
  assert.ok(s3Sha(catalog.head)&&s3Sha(catalog.base));
  assert.equal(catalog.semantic_completeness,"INCONCLUSIVE");assert.equal(catalog.release,"NO_GO");
  assert.equal(catalog.shard_limit,256);
  const seen=new Set(),kindCounts={RULE:0,SENTENCE:0,SOURCE:0,PAIR:0};
  let candidates=0,witnessSlots=0;
  for(const [i,shard] of catalog.shards.entries()){
    assert.equal(shard.shard_id,"SHARD-"+String(i+1).padStart(3,"0"));
    assert.ok(shard.records.length>0&&shard.records.length<=catalog.shard_limit);
    assert.equal(shard.sha256,materialStableHash(shard.records));
    for(const r of shard.records){
      assert.equal(r.family,shard.family);
      assert.ok(canonicalIds.has(r.id)&&!seen.has(r.id),"duplicate or unknown work item "+r.id);
      seen.add(r.id);
      assert.ok(Object.hasOwn(kindCounts,r.kind));kindCounts[r.kind]++;
      assert.ok(r.anchors.length&&r.anchors.every(a=>s3Sha(a.blob)&&/^[a-f0-9]{64}$/.test(a.text_sha256)&&a.line>0));
      assert.ok(r.dependencies.every(id=>canonicalIds.has(id)&&id!==r.id));
      assert.equal(r.final_semantic_status,"UNADJUDICATED");
      assert.equal(r.positive_witness,null);assert.equal(r.negative_witness,null);
      assert.equal(r.witness_slots_required,2);witnessSlots+=r.witness_slots_required;
      assert.equal(r.definition_status,r.candidate_test_names?"PARTIAL_DIAGNOSTIC_DEFINED":"MATERIAL_DEFINITION_REQUIRED");
      if(r.candidate_test_names){assert.equal(r.candidate_test_names.length,2);candidates++;}
      if(r.kind==="RULE"){
        const p=r.material_proposal;
        assert.equal(p.id,r.id);assert.equal(p.review_status,"PROPOSED_NOT_ADJUDICATED");
        assert.ok(p.route.length&&p.route.every(x=>["GIT","BUILD","NATIVE","OWNER","REVIEW","MERGE","CONTEXT"].includes(x)));
        assert.ok(p.interpretation.length>=35&&p.counterexample.length>=25);
      }
      if(r.kind==="PAIR"){assert.equal(r.id,r.left_rule_id+"|"+r.right_rule_id);assert.equal(r.decision,null);}
    }
  }
  assert.equal(seen.size,canonicalIds.size);assert.equal(seen.size,9952);
  assert.deepEqual(kindCounts,{RULE:137,SENTENCE:381,SOURCE:118,PAIR:9316});
  assert.equal(witnessSlots,19904);assert.equal(candidates,195);
  assert.deepEqual(catalog.counts,{rules:137,sentences:381,sources:118,pairs:9316,records:9952,witness_slots:19904});
  return {kindCounts,candidates,pending_definitions:seen.size-candidates,records:seen.size,witnessSlots,shards:catalog.shards.length};
}
function materialExportWorkCatalog(catalog,directory){
  const root=resolve(process.cwd()),target=resolve(directory);
  assert.ok(target!==root&&!target.startsWith(root+"/"),"catalog export must be outside checkout");
  mkdirSync(target,{recursive:true});
  const files=[];
  for(const shard of catalog.shards){
    const name=shard.shard_id+".jsonl";
    const bytes=shard.records.map(r=>JSON.stringify(r)).join("\n")+"\n";
    writeFileSync(join(target,name),bytes,"utf8");
    const readback=readFileSync(join(target,name));
    assert.equal(readback.toString("utf8"),bytes);
    files.push({name,family:shard.family,rows:shard.records.length,sha256:createHash("sha256").update(readback).digest("hex"),bytes:readback.length,
      partial_diagnostic_definitions:shard.records.filter(r=>r.candidate_test_names).length});
  }
  const {shards,...metadata}=catalog;
  const manifest={...metadata,files,manifest_kind:"WORK_QUEUE_NOT_EVIDENCE",authenticated_witnesses:0,
    full_semantic_adjudications:0};
  writeFileSync(join(target,"manifest.json"),JSON.stringify(manifest,null,2)+"\n","utf8");
  assert.equal(files.reduce((n,f)=>n+f.rows,0),9952);
  return manifest;
}

// Individually drafted rule-level material obligations; proposals are not receipts or adjudications.
const MATERIAL_RULE_PROPOSALS=Object.freeze([
  [
    "PLAN-S3-01",
    "GIT+BUILD",
    "Selecionar contrato e critérios somente da base protegida autenticada, com identidade, escopo e dependências imutáveis.",
    "Candidato muda objetivo ou aceite conservando JSON válido; origem candidata não satisfaz o contrato."
  ],
  [
    "PLAN-S3-02",
    "BUILD+NATIVE",
    "Gate P0-ABS-001 exige negativos e enforcement nativo antes da retomada funcional; avaliador candidato nunca acessa autoridade de publicação.",
    "CI local verde ou autoavaliação privilegiada é oferecido como prova do bloqueio real."
  ],
  [
    "PLAN-S3-03",
    "BUILD+OWNER",
    "Distinguir ACTIVE, BLOCKED_EXTERNAL, CANCELLED_BY_OWNER e CERTIFIED; apenas dependências expressas são elegíveis para diagnóstico e titular autoriza cancelamento.",
    "Interrupção de runner, PR não autorizada ou JSON autodeclarado encerra indevidamente missão."
  ],
  [
    "PLAN-S3-04",
    "BUILD+NATIVE",
    "Vincular PR/repo/objetivo ao contrato; bloqueio requerido e lease atômico de execução impedem missão incompatível e escrita concorrente.",
    "Dois runners gravam estado conflitante ou uma PR estranha passa por lock ausente."
  ],
  [
    "PLAN-S3-05",
    "BUILD+GIT+REVIEW",
    "Auditor reutiliza perfil read-only; alteração do mecanismo segue PLAN/PR e identidade revisora distinta conforme etapa.",
    "Auditor altera aplicativo ou aprova sozinho alteração do seu próprio avaliador."
  ],
  [
    "PLAN-S3-06",
    "BUILD+REVIEW+MERGE",
    "Certificação exige prova técnica e prova administrativa cumulativas, na modalidade vigente da etapa, com integração e readback/checkpoint.",
    "Relatório DONE ou review sem merge e checkpoint tenta emitir CERTIFIED."
  ],
  [
    "PLAN-S3-07",
    "BUILD+NATIVE+OWNER",
    "Watchdog observa falta de progresso, deriva e falhas sem poder de merge; próxima ação depende de sessão autorizada e serviço persistente exige PLAN próprio.",
    "Schedule ou heartbeat é tratado como garantia de sessão viva, retomada autônoma ou certificado."
  ],
  [
    "PLAN-S3-08",
    "BUILD+GIT",
    "Duas tentativas sem delta causal exigem RCA ampliada; preservar evidência vigente do mesmo SHA sem contar commits ou tokens como progresso.",
    "Repetir tentativa idêntica pela terceira vez, ou declarar avanço pela mera criação de commits."
  ],
  [
    "PLAN-S3-09",
    "REVIEW+NATIVE+OWNER",
    "Parecer técnico não substitui autorização específica do titular nem configuração/negativo real do required check por autoridade elegível.",
    "Review verde apresentada como prova de ruleset eficaz ou poder administrativo do auditor."
  ],
  [
    "PLAN-S3-10",
    "BUILD+GIT",
    "BLOCKED_EXTERNAL exige impeditivo verificável, HEAD, checkpoint e próxima ação; não afirmar mecanismo de continuidade inexistente.",
    "Relatório omite dependência autorizada ou inventa capacidade de manter sessão viva."
  ],
  [
    "PLAN-S31-01",
    "NATIVE+OWNER+GIT",
    "Vincular Mission Lock no ruleset ao integration_id do App dedicado; instalar e comprovar permissões mínimas, fonte protegida e autorização própria.",
    "Check homônimo de Actions ou App não instalado é aceito como publicador; candidato tem credencial."
  ],
  [
    "PLAN-S31-02",
    "NATIVE+OWNER",
    "Exigir merge_queue ALLGREEN, grupo único, um build concorrente, MERGE, preservação dos checks e ausência de bypass.",
    "Modo estrito sem fila aceita status antigo em HEAD cuja base avançada já é ancestral."
  ],
  [
    "PLAN-S31-03",
    "BUILD+NATIVE",
    "Exigir commit status do App, com estados válidos e duas decisões separadas; Check Runs não são recibos do publicador.",
    "Check Run neutral/skipped ou status de origem estranha habilita decisão."
  ],
  [
    "PLAN-S31-04",
    "BUILD+NATIVE",
    "Admissão confirma SHA efetivo, pais do merge de teste se aplicável, base e HEAD atuais; decisão precede fila e não inclui PR nela.",
    "Publicação em SHA ambíguo/obsoleto ou só depois do evento de grupo cria admissão inválida."
  ],
  [
    "PLAN-S31-05",
    "BUILD+NATIVE",
    "Autorização de merge exige novo success no SHA efêmero do grupo ativo após reavaliação integral.",
    "Copiar success de admissão para o grupo ou dar ao App permissão de merge."
  ],
  [
    "PLAN-S31-06",
    "BUILD+NATIVE",
    "Autenticar evento e PR única, ref/SHA/base e contrato do grupo; reconsultar antes de publicar e consumir e invalidar deriva.",
    "Grupo removido, substituído, multi-PR, base diferente ou publicação atrasada passa com evidência antiga."
  ],
  [
    "PLAN-S31-07",
    "BUILD+REVIEW+OWNER+NATIVE",
    "Consultar review e autorização expressa vigente nos dois pontos, com HEAD, identidade e modalidade de auditoria aplicável; revogação exige veto nativo.",
    "Checks verdes ou APPROVED com autorização revogada, dispensada ou HEAD diferente liberam o grupo."
  ],
  [
    "PLAN-S31-08",
    "BUILD+NATIVE",
    "Ensaiar matriz PR/push/fila em ambiente isolado; checks reais no SHA de grupo; emenda prévia e sem conversão de evento nem credencial candidata.",
    "Workflow salta check aplicável, trata merge_group como push ou acessa credencial com árvore candidata."
  ],
  [
    "PLAN-S31-09",
    "NATIVE+MERGE+OWNER",
    "Integrar BUILD revisado sob proteção vigente, provar produtor isolado e ativação autorizada com API e negativos; certificado/checkpoint protegido antes da retomada.",
    "Ativar regra sem prova de fila ou usar a PR #679 como ensaio e liberá-la prematuramente."
  ],
  [
    "PLAN-S4-01",
    "GIT+REVIEW+MERGE",
    "PLAN documental integra primeiro sob rito aplicável; BUILD separado só com PLAN integrado na base.",
    "PLAN altera executáveis, regras ou checkpoint ou BUILD antecede readback."
  ],
  [
    "PLAN-S4-02",
    "GIT+CONTEXT",
    "A lista é candidata, condicionada à validação após integração; a autoridade efetiva é o manifesto protegido.",
    "Tratar cabeçalho da lista como permissão operacional irrestrita."
  ],
  [
    "PLAN-S4-03",
    "GIT",
    "Referência breve em AGENTS.md só quando autorizada, sem duplicar normas.",
    "Copiar protocolo inteiro ou alterar AGENTS sem caminho autorizado pelo manifesto."
  ],
  [
    "PLAN-S4-04",
    "GIT",
    "Protocolo de orquestração só pode ser alterado por rito e escopo protegido.",
    "PR candidata reescreve norma de revisão ou segurança para se aprovar."
  ],
  [
    "PLAN-S4-05",
    "GIT",
    "Nova norma fiscal exige caminho exato no manifesto e compatibilidade com protocolo vigente.",
    "Norma do candidato altera critérios de certificação sem emenda protegida."
  ],
  [
    "PLAN-S4-06",
    "GIT+BUILD",
    "Contrato ativo da missão inicial #679 deve vir da fonte protegida, não do BUILD avaliado.",
    "JSON introduzido ou alterado unilateralmente pelo HEAD é aceito como contrato."
  ],
  [
    "PLAN-S4-07",
    "GIT+BUILD",
    "Scripts PowerShell do auditor só mudam se testes comprovarem necessidade e manifesto autorizar.",
    "Alteração de script não autorizada, sem RED causal ou fora da lista."
  ],
  [
    "PLAN-S4-08",
    "GIT+BUILD",
    "Supervisor Python é módulo interno e seus testes, não outro agente nem ampliação do escopo.",
    "Adicionar agente, executável ou dependência não autorizados."
  ],
  [
    "PLAN-S4-09",
    "GIT+BUILD+NATIVE",
    "Workflows do controlador e watchdog são escopo fechado e observação read-only; check requerido tem prova própria.",
    "Workflow usa token de escrita ou declara gate obrigatório apenas por existir."
  ],
  [
    "PLAN-S4-10",
    "GIT+MERGE",
    "Checkpoint deve ser apensado ao registro oficial, preservando histórico e integração protegida.",
    "Sobrescrever etapa ou marcar checkpoint concluído sem readback."
  ],
  [
    "PLAN-S4-11",
    "GIT+BUILD",
    "Ledger NR-001 só recebe ocorrência causal real comprovada.",
    "Registrar ocorrência inventada ou teste hipotético como recorrência real."
  ],
  [
    "PLAN-S4-12",
    "GIT+REVIEW",
    "PLANO_ATIVO segue ADR-DEV-002 antes do BUILD e só muda com rito validado.",
    "Atualizar plano ativo no candidato para autorizar retrospectivamente código."
  ],
  [
    "PLAN-S4-13",
    "GIT+BUILD+NATIVE",
    "Emenda integrada deve mapear os consumidores e negativos de merge_group antes de adaptar gates; ativação só após prova de compatibilidade.",
    "Adaptar um workflow e deixar consumidor de DIFF_BASE usar fallback silencioso."
  ],
  [
    "PLAN-S4-14",
    "GIT+BUILD",
    "Proibir src/public, dependências, rotas, tipos, backend, Supabase, PROD, credenciais e alterações diretas na main neste escopo.",
    "Um arquivo de produto ou script alheio entra por diff documental ou allowlist candidata."
  ],
  [
    "PLAN-S5-01",
    "BUILD+GIT",
    "RED isolado antecede BUILD e comprova lacuna causal; não modifica produção.",
    "Implementar primeiro ou usar falha sem relação com o predicado como RED."
  ],
  [
    "PLAN-S5-02",
    "BUILD+MERGE",
    "DONE sem merge e checkpoint não conclui missão; ambas provas são obrigatórias.",
    "Recibo offline incompleto promove ACTIVE para CERTIFIED."
  ],
  [
    "PLAN-S5-03",
    "BUILD+GIT",
    "PR divergente falha, exceto dependência explicitamente protegida.",
    "Mesmo repo e branch mascaram PR fora do contrato."
  ],
  [
    "PLAN-S5-04",
    "BUILD+GIT",
    "Contrato adulterado na PR não pode determinar gate.",
    "Origem candidata e blob divergente são tratados como protegidos."
  ],
  [
    "PLAN-S5-05",
    "BUILD+NATIVE",
    "Checks do SHA atual, não vazios e concluídos success; skipped/neutral/simulação e status inválido não certificam nem tornam grupo elegível.",
    "Sucesso antigo, zero seleção ou origem falsa passam com outros checks verdes."
  ],
  [
    "PLAN-S5-06",
    "BUILD+NATIVE",
    "HEAD/base viva invalidam parecer e recibo; cobrir avanço fora do HEAD e avanço ancestral com status antigo visível.",
    "Grupo novo aceita status do grupo anterior ou merge fora da fila."
  ],
  [
    "PLAN-S5-07",
    "BUILD+REVIEW",
    "Auditor que altera o mecanismo não pode autocertificar; modalidade conforme emenda vigente da etapa.",
    "Autoria coincidente, parecer ausente ou modalidade incompatível aprova o próprio mecanismo."
  ],
  [
    "PLAN-S5-08",
    "BUILD",
    "Interrupção/cancelamento de runner preserva estado, não gera PASS.",
    "Sessão interrompida é registrada como conclusão."
  ],
  [
    "PLAN-S5-09",
    "BUILD+GIT",
    "Contador de duas tentativas sem delta exige RCA ampliada e veda retry idêntico.",
    "Contador inválido ou repetição sem alteração causal passa."
  ],
  [
    "PLAN-S5-10",
    "BUILD+NATIVE",
    "Lease real impede gravações concorrentes conflitantes; diagnóstico de conflito não substitui enforcement.",
    "Dois runners adquirem lock e escrevem simultaneamente."
  ],
  [
    "PLAN-S5-11",
    "BUILD+OWNER",
    "Cancelamento exige decisão expressa do titular e preserva histórico.",
    "Recibo JSON autodeclarado ou término de sessão cancela missão."
  ],
  [
    "PLAN-S5-12",
    "BUILD+NATIVE",
    "Falha de acesso/API ou payload malformado é NO-GO; não inferir PASS de ausência de dados.",
    "403, erro HTTP, JSON inválido ou publisher nulo vira resultado verde."
  ],
  [
    "PLAN-S5-13",
    "BUILD+REVIEW",
    "Review e evidências vinculam branch/commit exatos; troca invalida recibo afetado.",
    "APPROVED de HEAD anterior é reutilizado."
  ],
  [
    "PLAN-S5-14",
    "BUILD+NATIVE",
    "Exigir contexto e origem reais, PR única e alvo, status no grupo e integration_id autorizado.",
    "Check homônimo, status só no HEAD ou outra PR com mesmo HEAD habilita merge."
  ],
  [
    "PLAN-S5-15",
    "BUILD+GIT",
    "Exceção de governança não amplia autorização a PR incompatível.",
    "Nova PR governança fora da lista recebe exceção automática."
  ],
  [
    "PLAN-S5-16",
    "BUILD+NATIVE+OWNER",
    "Indisponibilidade do publicador bloqueia grupo; recuperação autorizada exige execução nova e proteção preservada.",
    "Remover regra ou reutilizar sucesso antigo durante restauração."
  ],
  [
    "PLAN-S5-17",
    "BUILD+NATIVE",
    "Status pré-fila no SHA efetivo é necessário, seguido de decisão separada no grupo.",
    "Status alternativo ou ausência de segundo success permite fila/merge."
  ],
  [
    "PLAN-S5-18",
    "BUILD+REVIEW+OWNER+NATIVE",
    "Review elegível e autorização verificável continuam vigentes desde admissão até grupo e antes do merge; novo ciclo exige nova avaliação.",
    "Checks verdes com review/autorização ausente, revogada, antiga ou inelegível liberam tentativa."
  ],
  [
    "PLAN-S6-01",
    "GIT+BUILD",
    "Impacto restrito a governança, preservando aplicativo, BRAND-01, HML/RLS, rotas, tipos e F1/F2; controles de identidade, origem e privilégio reduzem risco.",
    "Mudança de produto ou escalonamento de privilégio disfarçada de governança."
  ],
  [
    "PLAN-S6-02",
    "NATIVE+OWNER",
    "Registrar responsável, ruleset, revisão/hash confiável, rota protegida e autorização; ensaiar restauração fora da fila isolada.",
    "Recuperação depende da PR bloqueada pelo publicador indisponível."
  ],
  [
    "PLAN-S6-03",
    "BUILD+NATIVE",
    "Indisponibilidade deixa fila bloqueada, registra diagnóstico com identidade, erro e ação e invalida tentativa preservando evidência.",
    "Reusar conclusão prévia ou perder diff/recibos ao retirar entrada."
  ],
  [
    "PLAN-S6-04",
    "NATIVE+OWNER",
    "Reexecutar versão autorizada protegida pelo SHA/hash, mantendo regras e integration_id e lendo base viva.",
    "Restaurar por código candidato, desativar ruleset ou alterar origem sem autorização."
  ],
  [
    "PLAN-S6-05",
    "NATIVE+OWNER",
    "Contingência exige App previamente aprovado, mesmos escopo/contrato, ensaio isolado e alteração única de integration_id com readback de todas proteções.",
    "Trocar para origem livre, remover check ou ampliar credencial sem autorização."
  ],
  [
    "PLAN-S6-06",
    "NATIVE+MERGE+OWNER",
    "Reentrada exige novo grupo/status, autorização e recibos; correção por PR protegida após restabelecimento; recuperação não certifica missão.",
    "Status anterior, rollback direto ou simples restauração libera #679."
  ],
  [
    "PLAN-S7-01",
    "BUILD+OWNER+REVIEW",
    "Auditor diagnostica, orquestrador implementa, GitHub protege e titular autoriza/cancela; papéis não intercambiáveis.",
    "Auditor implementa e autoriza a própria operação ou executor altera contrato."
  ],
  [
    "PLAN-S7-02",
    "GIT+BUILD+NATIVE+MERGE+REVIEW",
    "Ordem PLAN integrado, BUILD, prova nativa, watchdog read-only, checkpoint protegido e certificado, só depois retomada #679.",
    "Retomar missão antes de prova técnica e administrativa ou ativação comprovada."
  ],
  [
    "PLAN-S7-03",
    "GIT+CONTEXT",
    "PLAN documental não prova instalação do auditor, Mission Lock, watchdog persistente ou #679 certificada.",
    "Converter aprovação documental em recibo de instalação ou certificação."
  ],
  [
    "PLAN-S8-01",
    "GIT+CONTEXT",
    "Parecer histórico citado é evidência de uma revisão específica em HEAD/base/run/hash passados, não review atual.",
    "Usar SHA do parecer anterior como autorização do HEAD vigente."
  ],
  [
    "PLAN-S8-02",
    "BUILD+NATIVE",
    "NR-009 exige ref viva, identidade e negativos de base avançada, origem homônima e reuso; mudança administrativa deve ser avaliada.",
    "Tratar base gravada ou sucesso anterior como prova de contexto novo."
  ],
  [
    "PLAN-S8-03",
    "GIT+BUILD",
    "Bloco obrigatório de §11.3 e justificativa visual/economia precisam de conferência com fonte canônica.",
    "PLAN omite bloco ou declara N/A sem escopo comprovado."
  ],
  [
    "PLAN-S8-04",
    "BUILD+GIT",
    "Watchdog read-only distinto de retomada local persistente; N07 preserva estado na interrupção.",
    "Schedule de observação recebe poderes de escrita/retomada ou falso PASS."
  ],
  [
    "PLAN-S8-05",
    "GIT+BUILD+NATIVE",
    "BRAND-01 rege qualquer mudança visual, com baseline, ativos/tokens, matriz 1440/1280/768/390 em dois temas e Teste C separado; N/A exige diff não visual.",
    "Alterar UI com rótulo documental N/A ou pular largura, tema e estado aplicáveis."
  ],
  [
    "PLAN-S8-06",
    "BUILD+GIT+REVIEW",
    "Consolidar alterações, checar turno/commit, reutilizar evidência válida; economia não dispensa TDD, revisão, segurança e gates.",
    "Economizar créditos pulando teste, duplicando build sem delta ou dispensando aprovação."
  ],
  [
    "PLAN-S8-07",
    "BUILD+GIT",
    "Classificações visuais, economia e Zero-Drift devem corresponder a evidências e escopo; sem prova não há PASS.",
    "Rotular NÃO VERIFICADO como PASS ou omitir justificativa."
  ],
  [
    "PLAN-S9-01",
    "BUILD+NATIVE",
    "NR-009 final exige PR única, grupo e base viva; N04/N05/N13 distinguem identidade, concorrência e reuso.",
    "Ancestralidade/HEAD verde substitui a tentativa ativa de merge."
  ],
  [
    "PLAN-S9-02",
    "BUILD+NATIVE+OWNER",
    "Recuperação do publicador deve operar fora da fila bloqueada, com proteção preservada e autorização de troca específica.",
    "Rollback depende do mesmo check quebrado ou altera identidade sem recibo."
  ],
  [
    "PLAN-S10-01",
    "BUILD+NATIVE",
    "Produtor de admissão obrigatório antes da fila, com seleção do SHA; decisão de grupo posterior é distinta.",
    "Dependência circular esperando merge_group para publicar a admissão."
  ],
  [
    "PLAN-S10-02",
    "BUILD+NATIVE+REVIEW+OWNER",
    "Revalidar revisão/autorização na admissão e grupo, com identidade, HEAD/base e vigência; perda invalida.",
    "Checks verdes com revisão revogada são aceitos por regra nativa insuficiente."
  ],
  [
    "EMENDA-01",
    "GIT+OWNER",
    "Emenda só autoriza adaptação expressa após merge, ativação condicionada a prova isolada e main.",
    "Usar autorização documental #691 para habilitar App/fila sem novo recibo."
  ],
  [
    "EMENDA-02",
    "GIT+BUILD",
    "Manifesto integrado e lido de origin/main autenticado antes de BUILD; testar allowlist, PR errada, extra e ausência.",
    "Escrever código #690 antes do readback do manifesto."
  ],
  [
    "EMENDA-03",
    "BUILD+NATIVE+OWNER",
    "Software com publicação desativada por padrão; ativação exige barreira nativa e origem exclusiva.",
    "Status verde após revogação permite merge ou manifesto libera credencial."
  ],
  [
    "EMENDA-04",
    "GIT+BUILD",
    "full_diff antes de filtro documental; manifesto protegido, API paginada, escopo fechado e activation false.",
    "Documento extra ou approved do JSON candidato é aceito como autorização."
  ],
  [
    "EMENDA-05",
    "BUILD+NATIVE",
    "merge_group distinto de PR/push; todos contextos requeridos e Teste C devem executar no grupo.",
    "Fila sem inscrição de Zero-Drift/P0-NR ou Teste C chamado trava ou perde check."
  ],
  [
    "EMENDA-06",
    "BUILD+GIT",
    "Consumidores de DIFF_BASE recebem base e SHA autenticados, PR única resolve manifesto; sem fallback HEAD^.",
    "Variável sem proveniência ou fallback silencioso verifica outro diff."
  ],
  [
    "EMENDA-07",
    "NATIVE+OWNER",
    "Evento de revogação e consumo de status podem se reordenar; polling não prova veto.",
    "Review revogada após success sem bloqueio nativo antes de merge."
  ],
  [
    "EMENDA-08",
    "BUILD+NATIVE",
    "Zero-Drift/P0-NR assinam evento checks_requested, nomes e permissões preservados; contexto inválido falha antes do consumidor.",
    "Evento/grupo/base/ref falsos passam ou Teste C recebe base distinta."
  ],
  [
    "EMENDA-09",
    "BUILD+NATIVE",
    "Resolver PR única e SHA/ref/base/pais via evento/API GraphQL e árvore real, com negativos de deriva e grupo removido.",
    "Prefixo ou número da ref é tratado isoladamente como associação."
  ],
  [
    "EMENDA-10",
    "BUILD+GIT",
    "Teste C usa base validada, rejeita ausência em fila e preserva critérios visuais; revalidar diff acumulado.",
    "Fallback documental ou execução visual reduzida por evento de grupo."
  ],
  [
    "EMENDA-11",
    "BUILD+GIT",
    "RCA resolve manifesto da PR única na base protegida; compara ambos lados de renomeação e todo diff antes de N/A, preservando PR documental legítima.",
    "Manifesto de outra PR, caminho extra ou ausência de origem passa por retorno N/A."
  ],
  [
    "EMENDA-12",
    "BUILD+GIT+MERGE",
    "Push #690 prova before/after, API merged/merge_commit_sha, associação e pais do merge; mensagem não é autoridade.",
    "Commit squash, pais invertidos, intervalo ambíguo ou número na mensagem autoriza diff."
  ],
  [
    "EMENDA-13",
    "BUILD+GIT",
    "Congelar primeiro pai pré-diff, ler manifesto protegido desse SHA e comparar API paginada e árvore; falhar antes de N/A.",
    "Manifesto introduzido no HEAD integrado ou documento extra autorizado por filtro."
  ],
  [
    "EMENDA-14",
    "BUILD+GIT",
    "Contrato cobre integração #690 e metadados/diff relacionados; falha de identidade não recebe dispensa, preservando PR documental comum.",
    "Push relacionado sem associação recebe N/A ou PR documental comum é bloqueada indevidamente."
  ],
  [
    "EMENDA-15",
    "BUILD+GIT",
    "RED positivo e negativos específicos para push/pull_request/merge_group precedem GREEN e preservam guards.",
    "Apenas teste feliz ou falha não causal é apresentada como matriz completa."
  ],
  [
    "EMENDA-16",
    "BUILD+NATIVE",
    "Matriz eventos e contextos requeridos no grupo; N04/N05/N13/N16/N17 com recibos e veto real.",
    "Testes offline substituem execução real ou revogação após status verde."
  ],
  [
    "EMENDA-17",
    "GIT+NATIVE+OWNER",
    "App dedicado sem merge; avaliador e contrato da ref protegida, credencial não acessa comandos do candidato; administração separada.",
    "Workflow candidato recebe token publicador ou artefato candidato vira comando."
  ],
  [
    "EMENDA-18",
    "BUILD+OWNER+NATIVE",
    "Autorização específica é distinta da review; vínculo repo/PR/HEAD/base/review/titular/revisor/geração; revogação invalida geração.",
    "Segunda APPROVED substitui autorização revogada ou cache sem origem libera success."
  ],
  [
    "EMENDA-19",
    "NATIVE+OWNER",
    "Revogação precisa invalidar entrada ativa antes do merge, mesmo status verde; recibos e timeline autenticados.",
    "Só polling, webhook, retirada de uma review ou contagem de aprovações deixa janela aberta."
  ],
  [
    "EMENDA-20",
    "NATIVE+OWNER",
    "Ativação continua false se veto nativo antes do merge não for demonstrado em qualquer instante.",
    "Declarar atomicidade não demonstrada entre revogação externa e merge."
  ],
  [
    "EMENDA-21",
    "NATIVE+OWNER+REVIEW",
    "N17(a–f) requer seis casos distintos e positivo com nova autorização/review/grupo; preservar checks e ausência de bypass.",
    "Substituir uma revogação exclusiva por dismiss de review ou aceitar merge indevido."
  ],
  [
    "EMENDA-22",
    "NATIVE+OWNER+REVIEW",
    "N17(c) exige autoria terceira e duas revisoras elegíveis distintas em fila isolada autorizada; sem topologia é bloqueio externo de ativação.",
    "Usar #690/#691/#679 ou N17(b) como substituto, ou criar credenciais sem autorização."
  ],
  [
    "EMENDA-23",
    "NATIVE+OWNER+REVIEW",
    "Separar N17(a) perda de review de N17(b/c) autorização exclusiva, manter APPROVED e provar bloqueio nativo; equipe restrita e novo push invalida.",
    "Invalidar review para simular b/c, aceitar aprovação fora da equipe ou consultar review sem veto."
  ],
  [
    "EMENDA-24",
    "NATIVE+OWNER",
    "Preservar checks, exigência PR, regra, bypass vazio e snapshots; exigir alternativa nativa ou manter bloqueio.",
    "Remover proteção para obter aprovação ou tratar consulta do App como enforcement."
  ],
  [
    "EMENDA-25",
    "GIT+BUILD+NATIVE+MERGE",
    "PLAN/manifesto antes do diff, RED/GREEN, prova isolada, recuperação protegida, certificado com readback e testes.",
    "Ativação prematura, reuso de status em novo grupo ou alteração #679."
  ],
  [
    "EMENDA-26",
    "GIT+BUILD",
    "BRAND-01, componentes/tokens/estados, matriz de larguras/temas e Teste C sem alterações; N/A justificado.",
    "Redesign ou alteração de UI mascarada de governança, sem prova visual."
  ],
  [
    "EMENDA-27",
    "GIT+BUILD+REVIEW",
    "Economia Lovable por consolidação e evidência válida, sem pular revisão, TDD ou testes.",
    "Duplicar builds sem delta ou dispensar controles para economizar."
  ],
  [
    "EMENDA-28",
    "BUILD+GIT",
    "Classificar identidade visual/economia/Zero-Drift conforme evidências; não declarar PASS sem prova.",
    "Assumir PASS apenas por descrição do autor."
  ],
  [
    "EMENDA-29",
    "GIT+BUILD",
    "N/A da emenda vale só governança; Teste C integral para diff de produto; usar GitHub/CLI.",
    "Aplicar N/A à mudança real de produto ou omitir execução aplicável."
  ],
  [
    "PLAN-S31-ATOM-A01",
    "NATIVE+OWNER",
    "Vincular contexto Mission Lock no ruleset 26495643 ao integration_id do App dedicado.",
    "Check de mesmo nome sem integration_id autorizado satisfaz a regra."
  ],
  [
    "PLAN-S31-ATOM-A02",
    "NATIVE+OWNER",
    "Comprovar instalação, ID e permissões mínimas de publicação antes da ativação.",
    "App não instalado ou com privilégio de merge é considerado pronto."
  ],
  [
    "PLAN-S31-ATOM-A03",
    "GIT+NATIVE",
    "Somente avaliador confiável da ref protegida acessa publicador.",
    "Avaliador candidato recebe acesso ao App."
  ],
  [
    "PLAN-S31-ATOM-A04",
    "GIT+NATIVE",
    "Código avaliado não recebe nem executa com credencial publicadora.",
    "Token disponível em subprocesso do candidato."
  ],
  [
    "PLAN-S31-ATOM-A05",
    "NATIVE+OWNER",
    "Sem integração autorizada verificável, ativação BLOCKED_EXTERNAL e certificado pendente.",
    "Aprovação documental produz ativação sem prova de App."
  ],
  [
    "PLAN-S31-ATOM-A06",
    "NATIVE+OWNER",
    "ALLGREEN, grupo de um elemento, um build concorrente, método MERGE.",
    "Fila aceita múltiplos elementos ou método distinto do contrato."
  ],
  [
    "PLAN-S31-ATOM-A07",
    "NATIVE+OWNER",
    "Preservar três checks, PR, ruleset ativo, proteção de deleção/force push e bypass vazio.",
    "Trocar integração removendo um check ou adicionando bypass."
  ],
  [
    "PLAN-S31-ATOM-A08",
    "BUILD+NATIVE",
    "Modo estrito e status do HEAD não provam frescor quando a base nova é ancestral.",
    "Sucesso antigo permanece elegível apesar da nova base."
  ],
  [
    "PLAN-S31-ATOM-A09",
    "BUILD+NATIVE",
    "App publica apenas pela API commit statuses neste contexto.",
    "Check Run emitido como recibo do App."
  ],
  [
    "PLAN-S31-ATOM-A10",
    "BUILD+NATIVE",
    "Check Run neutral/skipped ou qualquer Check Run não substitui status.",
    "Conclusão neutral de check homônimo habilita missão."
  ],
  [
    "PLAN-S31-ATOM-A11",
    "BUILD+NATIVE",
    "Duas decisões independentes e cumulativas, admissão e grupo.",
    "Um único success reutilizado em ambas etapas."
  ],
  [
    "PLAN-S31-ATOM-A12",
    "BUILD+NATIVE",
    "Confirmar identidade PR, repo/base/HEAD e SHA efetivo de admissão.",
    "Selecionar HEAD por convenção, sem comprovar SHA avaliado."
  ],
  [
    "PLAN-S31-ATOM-A13",
    "BUILD+NATIVE",
    "No merge de teste, validar pais base e HEAD atuais e publicar no SHA correspondente.",
    "Commit de teste com pais antigos recebe success."
  ],
  [
    "PLAN-S31-ATOM-A14",
    "BUILD+NATIVE",
    "Ambiguidade, SHA obsoleto ou divergência deixam status sem sucesso.",
    "Escolher arbitrariamente um SHA em contexto ambíguo."
  ],
  [
    "PLAN-S31-ATOM-A15",
    "BUILD+NATIVE",
    "PR elegível recebe status antes de evento de fila.",
    "Esperar evento de grupo para publicar pré-fila."
  ],
  [
    "PLAN-S31-ATOM-A16",
    "BUILD+NATIVE",
    "Novo success do grupo ativo somente após reavaliar PR/gates/revisões/base.",
    "Grupo recebe success sem verificar revisão e base viva."
  ],
  [
    "PLAN-S31-ATOM-A17",
    "BUILD+NATIVE",
    "Admissão não é copiada para decisão de grupo.",
    "Transferir status pré-fila para novo SHA de grupo."
  ],
  [
    "PLAN-S31-ATOM-A18",
    "BUILD+NATIVE",
    "Vincular repo, PR única, alvo, HEAD, ref/SHA/base de grupo, main, blob, identidade e execução.",
    "Mesmo HEAD de outra PR ou grupo multi-PR satisfaz vínculo parcial."
  ],
  [
    "PLAN-S31-ATOM-A19",
    "BUILD+NATIVE",
    "Reconsultar grupo/HEAD/base viva imediatamente antes de publicar e consumir.",
    "Usar snapshot coletado antes de alteração de grupo."
  ],
  [
    "PLAN-S31-ATOM-A20",
    "BUILD+NATIVE",
    "Divergência, remoção, substituição, ausência de prova, falha ou base diferente invalidam resultado.",
    "Grupo removido mantém status autorizador em novo grupo."
  ],
  [
    "PLAN-S31-ATOM-A21",
    "BUILD+REVIEW+OWNER+NATIVE",
    "Nos dois pontos, review autenticada APPROVED vigente, HEAD exato, revisor elegível distinto, modalidade aplicável e autorização expressa.",
    "APPROVED antiga, autorrrevisão ou autorização ausente recebe success."
  ],
  [
    "PLAN-S31-ATOM-A22",
    "BUILD+OWNER+NATIVE",
    "Sem autorização verificável ou review vigente, status sem sucesso mesmo com checks verdes.",
    "CI verde mascara revogação ou review ausente."
  ],
  [
    "PLAN-S31-ATOM-A23",
    "NATIVE",
    "Antes da ativação main, provar todos checks reais no SHA do grupo merge_group.",
    "Matriz offline ou PR/push substitui check real da fila."
  ],
  [
    "PLAN-S31-ATOM-A24",
    "NATIVE+MERGE",
    "Nova execução verdadeira em grupo elegível e eficácia da fila antes de certificado.",
    "Apenas admissão ou ensaio de contexto é tratado como certificado."
  ],
  [
    "PLAN-S6-RECOVERY-R01",
    "NATIVE+OWNER",
    "Antes da ativação, registrar responsável, ruleset, SHA/hash do publicador, reexecução protegida e autorização.",
    "Recuperação sem snapshot nem autoridade identificada."
  ],
  [
    "PLAN-S6-RECOVERY-R02",
    "NATIVE+OWNER",
    "Ensaiar indisponibilidade/restauração fora do merge em fila isolada, independente de PR bloqueada.",
    "Restauração exige merge que o próprio App indisponível bloquearia."
  ],
  [
    "PLAN-S6-RECOVERY-R03",
    "BUILD+NATIVE",
    "Outage bloqueia fila e registra BLOCKED_EXTERNAL com grupo/PR/HEAD/ref/erro/responsável/ação.",
    "Diagnóstico omite grupo ou promove conclusão antiga."
  ],
  [
    "PLAN-S6-RECOVERY-R04",
    "NATIVE+OWNER",
    "Invalidar/retirar tentativa afetada preservando diff e evidências.",
    "Retirada apaga evidências ou deixa grupo elegível."
  ],
  [
    "PLAN-S6-RECOVERY-R05",
    "NATIVE+OWNER",
    "Pessoa autorizada reexecuta versão confiável pelo SHA/hash em ambiente protegido.",
    "Executar versão candidata ou sem autorização."
  ],
  [
    "PLAN-S6-RECOVERY-R06",
    "NATIVE+OWNER",
    "Contingência única é App aprovado, com autorização administrativa, mesmo contrato/escopo/prova.",
    "Substituir publicador por integração livre ou credencial não aprovada."
  ],
  [
    "PLAN-S6-RECOVERY-R07",
    "NATIVE+OWNER",
    "Recolocar PR elegível na fila e exigir novo status no SHA do novo grupo.",
    "Reutilizar success da tentativa afetada."
  ],
  [
    "EMENDA-N17-A",
    "NATIVE+REVIEW",
    "N17(a): retirar única aprovação elegível após status verde, provar que tentativa não mesclou.",
    "Aprovação retirada mas grupo mantém elegibilidade por status antigo."
  ],
  [
    "EMENDA-N17-B",
    "NATIVE+OWNER+REVIEW",
    "N17(b): revogar exclusivamente autorização específica mantendo review APPROVED; provar invalidação nativa antes de merge.",
    "Retirar review em vez de revogar autorização, ou só esperar polling."
  ],
  [
    "EMENDA-N17-C",
    "NATIVE+OWNER+REVIEW",
    "N17(c): revogar autorização de uma review mantendo outra aprovação suficiente, autoria terceira e duas revisoras distintas; prova isolada autorizada.",
    "Duas contas com autorrrevisão, N17(b) substituto ou revogação que também remove review."
  ],
  [
    "EMENDA-N17-D",
    "NATIVE+OWNER",
    "N17(d): revogar após success do grupo e antes do merge, com atraso/reordenação; provar veto anterior ao merge.",
    "Webhook chega depois de merge ou grupo segue elegível enquanto revogação é solicitada."
  ],
  [
    "EMENDA-N17-E",
    "NATIVE+OWNER",
    "N17(e): tentar reusar recibo/status antigo, outra PR ou mesmo HEAD com base nova; nenhum habilita tentativa.",
    "Cache de autorização ou status antigo é aceito em identidade diferente."
  ],
  [
    "EMENDA-N17-F",
    "NATIVE+OWNER",
    "N17(f): restauração exige autorização nova válida; recibo revogado não recupera elegibilidade.",
    "Reativar com geração antiga ou segunda review sem nova autorização."
  ]
].map(([id,route,interpretation,counterexample])=>Object.freeze({id,route:route.split('+'),interpretation,counterexample,review_status:'PROPOSED_NOT_ADJUDICATED'})));

test("P0 MATERIAL BULK CATALOG partitions exact 9952 protected work items with no synthetic receipts",()=>{
  const base=process.env.CONTAOS_MATERIAL_CATALOG_BASE||protectedSourceBase();
  const head=process.env.CONTAOS_MATERIAL_CATALOG_HEAD||s3Git("rev-parse","HEAD");
  const {catalog,canonicalIds}=materialBuildWorkCatalog(base,head);
  const stats=materialValidateWorkCatalog(catalog,canonicalIds);
  // Mutation tests are on the scheduler structure only, not a semantic proof.
  const mutate=(change)=>{
    const bad=structuredClone(catalog);change(bad);
    assert.throws(()=>materialValidateWorkCatalog(bad,canonicalIds));
  };
  mutate(b=>{b.shards.pop();});
  mutate(b=>{const s=b.shards[0];s.records[0].positive_witness={fabricated:true};s.sha256=materialStableHash(s.records);});
  mutate(b=>{const s=b.shards[0];s.records.push(s.records[0]);s.sha256=materialStableHash(s.records);});
  mutate(b=>{b.semantic_completeness="PASS";});
  if(process.env.CONTAOS_MATERIAL_CATALOG_DIRECTORY){
    assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request");
    const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
    assert.equal(event.pull_request.number,690);assert.equal(event.pull_request.head.sha,head);assert.equal(event.pull_request.base.sha,base);
    assert.equal(s3Git("rev-parse","HEAD^{tree}"),s3Git("rev-parse",head+"^{tree}"));
    materialExportWorkCatalog(catalog,process.env.CONTAOS_MATERIAL_CATALOG_DIRECTORY);
  }
  console.log("CONTAOS_MATERIAL_WORK_QUEUE "+JSON.stringify({head,base,...stats,
    status:"SCHEDULING_ONLY",authenticated_witnesses:0,full_semantic_adjudications:0}));
});
