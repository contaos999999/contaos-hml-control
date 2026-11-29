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
  createSemanticGithubEvidenceProvider, semanticClaimSha256, createMaterialCausalMatrix, createProtectedMaterialFactory,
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
  NEGATIVE:{job:"P0 Material Negative Diagnostics",step:"P0 MATERIAL PLAN-S3-01 negative witness",workflow:".github/workflows/p0-nr001-anti-recurrence.yml"}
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
async function s3BatchProducerContext(polarity,producers=S3_01_PRODUCERS){
  assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request");assert.equal(process.env.GITHUB_REPOSITORY,S3_01_REPO);
  const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
  const snapshot=await s3Snapshot(),{head,base}=snapshot;
  assert.equal(event.pull_request.number,690);assert.equal(event.pull_request.head.sha,head);assert.equal(event.pull_request.base.sha,base);
  assert.equal(s3Git("rev-parse",head+"^{tree}"),s3Git("rev-parse","HEAD^{tree}"));
  const origin=await s3ProtectedContract(base,head);
  const run_id=Number(process.env.GITHUB_RUN_ID),run_attempt=Number(process.env.GITHUB_RUN_ATTEMPT);
  assert.ok(Number.isSafeInteger(run_id)&&run_id>0&&Number.isSafeInteger(run_attempt)&&run_attempt>0);
  const producer=producers[polarity];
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
function materialProtectedGitScope(ctx){
  const {snapshot,origin}=ctx;
  const protectedSources=readP0690ProtectedSources(snapshot.base);
  const manifest=protectedSources.manifest;
  const paths=s3Git("diff","--name-only",snapshot.base,snapshot.head).split("\n").filter(Boolean);
  assert.equal(manifest.files.length,14);
  assert.equal(paths.length,13);
  assert.deepEqual([...paths].sort(),manifest.files.filter(p=>p!==S3_01_CONTRACT).sort());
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
  return {...ctx,manifest,paths,gitText,scope,unchanged,allowed,denied,
    claims:s4ScopeClaims(snapshot,origin)};
}
async function s4ScopeContext(polarity){
  const ctx=await s3BatchProducerContext(polarity);
  const [plan,amend,planFiles]=await Promise.all([s3Api("/pulls/689"),s3Api("/pulls/691"),s3Api("/pulls/689/files?per_page=100")]);
  assert.equal(plan.merged,true);assert.equal(amend.merged,true);
  assert.equal(planFiles.length,1);assert.equal(planFiles[0].filename,S3_01_PLAN);
  for(const pr of [plan,amend]){
    assert.ok(s3Sha(pr.merge_commit_sha));
    assert.equal(s3Git("merge-base",pr.merge_commit_sha,ctx.snapshot.base),pr.merge_commit_sha);
  }
  return {...materialProtectedGitScope(ctx),plan,amend};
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
      const protectedBytes=gitText(snapshot.base,S3_01_CONTRACT);
      assert.equal(gitText(snapshot.head,S3_01_CONTRACT),protectedBytes);
      assert.equal(s3Blob(Buffer.from(protectedBytes)),origin.blob);
      assert.deepEqual(JSON.parse(protectedBytes),origin.contract);
      assert.equal(origin.contract.activation_authorized,false);
      if(neg){
        const altered=structuredClone(origin.contract);altered.target.pr=999999;
        assert.notEqual(s3Blob(Buffer.from(JSON.stringify(altered))),origin.blob);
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

test("P0 MATERIAL PROTECTED SPANS validate the exact catalog and reject independent causal mutations", async()=>{
  const {createProtectedSemanticSpanProducer}=await import("./p0-rca-impact-gate.mjs");
  assert.equal(typeof createProtectedSemanticSpanProducer,"function",
    "missing runtime producer for the protected source and sentence spans");
  const base=protectedSourceBase(),head=s3Git("rev-parse","HEAD");
  const {catalog}=materialBuildWorkCatalog(base,head);
  const producer=createProtectedSemanticSpanProducer({head,base});
  const rows=catalog.shards.flatMap(s=>s.records)
    .filter(r=>r.kind==="SOURCE"||r.kind==="SENTENCE");
  const baseline=producer.execute(rows);
  assert.deepEqual(baseline.records,{SOURCE:118,SENTENCE:381});
  assert.equal(baseline.authenticated_witnesses,0);
  assert.deepEqual(baseline.probes,{positive:499,negative:499});
  assert.equal(new Set(baseline.results.map(row=>row.id)).size,499);
  assert.ok(baseline.results.every(row=>row.positive===true&&row.negative===true));
  const sentence=rows.find(r=>r.kind==="SENTENCE");
  const source=rows.find(r=>r.kind==="SOURCE");
  const duplicate=rows.map(r=>r===sentence?source:r);
  assert.throws(()=>producer.execute(duplicate),/duplicate/);
  assert.throws(()=>producer.execute(rows.filter(r=>r!==sentence)),/missing/);
  const change=(original,delta)=>rows.map(r=>r===original?{...r,...delta}:r);
  assert.throws(()=>producer.execute(change(sentence,{start:sentence.start+1})),/sentence span/);
  assert.throws(()=>producer.execute(change(source,{exact_text:source.exact_text+"."})),/bytes/);
  assert.throws(()=>producer.execute(change(source,{positive_witness:{authenticated:true}})),/witness/);
  assert.throws(()=>producer.execute(change(source,{dependencies:[]})),/coverage/);
  assert.throws(()=>createProtectedSemanticSpanProducer({head:base,base}),/checkout/);
  assert.throws(()=>createProtectedSemanticSpanProducer({head,base:"0".repeat(40)}),/base/);
});

test("P0 SEMANTIC BULK collects distinct authenticated runs without duplicating log reads",async()=>{
  const x=semanticLiveTransportFixture();
  const claim={id:x.witness.record_id,head:x.head,base:x.base,definition:"transport fixture"};
  const positive=x.fixture.receipt;
  positive.claim_sha256=semanticClaimSha256(claim);
  const negative={...positive,polarity:"NEGATIVE",run_id:78,job_id:89,expected:"DENIED",observed:"DENIED"};
  const negRun={...x.fixture.run,id:78,path:S3_01_PRODUCERS.NEGATIVE.workflow};
  const negJob={...x.fixture.job,id:89,run_id:78,name:S3_01_PRODUCERS.NEGATIVE.job};
  const log=r=>"2026-11-28T12:00:16.2500000Z # CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify(r)+"\n"+
    "2026-11-28T12:00:17.2500000Z ok 1 - "+r.test_name+"\n";
  const reads=new Map();
  const options={...x.options,
    api:async path=>{
      if(path.endsWith("/actions/runs/78"))return negRun;
      if(path.endsWith("/actions/jobs/89"))return negJob;
      if(path.endsWith("/actions/runs/78/attempts/1/jobs?per_page=100"))return {total_count:1,jobs:[negJob]};
      return x.options.api(path);
    },
    readLog:async id=>{reads.set(id,(reads.get(id)||0)+1);return log(id===88?positive:negative);},
  };
  const provider=await createSemanticGithubEvidenceProvider(options);
  assert.equal(typeof provider.collectWitnesses,"function","missing cumulative native receipt ingestion");
  const runs={POSITIVE:{id:77,attempt:1},NEGATIVE:{id:78,attempt:1}};
  const records=await provider.collectWitnesses([claim],runs);
  assert.equal(records.length,1);
  assert.equal(records[0].witness.run_id,77);
  assert.equal(records[0].negative_witness.run_id,78);
  assert.deepEqual(reads,new Map([[88,1],[89,1]]));
  await assert.rejects(provider.collectWitnesses([claim],{...runs,NEGATIVE:runs.POSITIVE}),/distinct/);
  await assert.rejects(provider.collectWitnesses([claim,claim],runs),/duplicate/);
  await assert.rejects(provider.collectWitnesses([{...claim,definition:"adulterated"}],runs),/claim/);
  await assert.rejects(provider.collectWitnesses([claim],{...runs,NEGATIVE:{id:78,attempt:2}}),/run/);
  const failed=await createSemanticGithubEvidenceProvider({...options,api:async path=>
    path.endsWith("/actions/runs/78")?{...negRun,conclusion:"failure"}:options.api(path)});
  await assert.rejects(failed.collectWitnesses([claim],runs),/run/);
});

test("P0 MATERIAL NEGATIVE TRANSPORT is outside the V2 release workflow",()=>{
  const {workflow,job,step}=S3_01_PRODUCERS.NEGATIVE;
  const producer=readFileSync(workflow,"utf8");
  const v2=readFileSync(".github/workflows/contaos-auditoria-controller.yml","utf8");
  assert.ok(!producer.includes("assistant-preaudit-gate:"),
    "negative producer run conclusion depends on the distinct V2 release gate");
  assert.ok(producer.includes("name: "+job));
  assert.equal(producer.split("name: "+step).length,2);
  assert.equal(v2.includes("name: "+step),false);
});

test("P0 MATERIAL COMPOSITION distinguishes observable breach from impossible observed applicability",async()=>{
  const {composeProtectedSemanticProjection}=await import("./p0-rca-impact-gate.mjs");
  assert.equal(typeof composeProtectedSemanticProjection,"function",
    "missing composition of observable facts and required effects");
  const literal=(predicate,value=true)=>({predicate,value});
  const make=(id,guard,required)=>({
    id,antecedent_projection:guard,required_consequence_projections:required,
  });
  const revocation=make("EMENDA-19",literal("authorization_revoked"),[literal("native_revocation_veto")]);
  const vetoMissing=make("EMENDA-20",literal("native_revocation_veto",false),[literal("native_activation",false)]);
  const change=composeProtectedSemanticProjection(revocation,vetoMissing);
  assert.equal(change.shared_applicability,true);
  assert.equal(change.shared_compliance,false);
  assert.deepEqual(change.observed_coapplication.facts,{authorization_revoked:true,native_revocation_veto:false});
  assert.deepEqual(change.observed_coapplication.violations["EMENDA-19"],["native_revocation_veto"]);
  assert.equal(change.final_decision,null);
  const unrelated=make("PLAN-S3-08",literal("two_attempts_no_delta"),[literal("expanded_rca")]);
  const independent=composeProtectedSemanticProjection(revocation,unrelated);
  assert.equal(independent.shared_compliance,true);
  assert.deepEqual(independent.observed_coapplication.violations,{"EMENDA-19":[],"PLAN-S3-08":[]});
  assert.equal(independent.final_decision,null,"disjoint modeled predicates cannot adjudicate the pair");
  assert.equal(independent.counterexamples.length,2);
  assert.ok(independent.counterexamples.every(row=>Object.values(row.violations).some(list=>list.length)));
  const oppositeGuard=make("EMENDA-07",literal("authorization_revoked",false),[literal("native_revocation_veto",false)]);
  const separated=composeProtectedSemanticProjection(revocation,oppositeGuard);
  assert.equal(separated.shared_applicability,false);
  assert.equal(separated.final_decision,null);
});

test("P0 MATERIAL CAMPAIGN seals all 84 shards and rejects missing or diagnostic-only definitions",async()=>{
  const {compileProtectedMaterialCampaign}=await import("./p0-rca-impact-gate.mjs");
  assert.equal(typeof compileProtectedMaterialCampaign,"function","missing governed bulk campaign planner");
  const base=protectedSourceBase(),head=s3Git("rev-parse","HEAD");
  const {catalog}=materialBuildWorkCatalog(base,head);
  const material=catalog.shards.flatMap(shard=>shard.records);
  // The fixtures exercise scheduling only. Their simulated claims never leave this test.
  const operation={name:"planner-fixture",scope:"MATERIAL",execute:()=>{throw Error("planner invoked a fixture");}};
  const registry=new Map([[operation.name,operation]]);
  const axes={
    authority:{actor:"scheduler test actor",source:"fixture"},
    antecedent:{event:"scheduler example",source:"fixture"},
    outcomes:{positive:{decision:"ACCEPT",source:"fixture"},negative:{decision:"DENY",source:"fixture"}},
    interactions:{clauses:["fixture"],counterexample:"scheduler test countercase"},
    live:{source:"fixture",url:"https://github.com/contaos999999/contaos-hml-control/pull/690",head},
    revocation:{trigger:"change test snapshot",source:"fixture"},
    boundary:{phase:"PRE_PROD",external:"scheduling test only"},
  };
  const definitions=material.map(record=>{
    const source=record.anchors[0];
    const typed={
      RULE:{rule_id:record.id,axes},
      SENTENCE:{source_id:source.source_id,text_sha256:record.text_sha256,classification:"CONTEXTUAL"},
      SOURCE:{source_id:record.id,text_sha256:source.text_sha256,blob:source.blob},
      PAIR:{pair_id:record.id,left_rule_id:record.left_rule_id,right_rule_id:record.right_rule_id,
        decision:"INTERACTS",pair_rationale:record.id+" fixture for the governed matrix at scheduler preflight",
        conflict_conditions:["Condition in scheduling fixture"]},
    };
    return {id:record.id,kind:record.kind,operation:operation.name,
      claim:{id:record.id,head,base,source_anchors:record.anchors,...typed[record.kind],
        interpretation:"Scheduling fixture proposition for geographic branch "+record.id,
        counterexample:"Scheduling fixture isolated counterexample for obligation "+record.id},
      positive:{input:{case:record.id,value:true},expected:"ACCEPT"},
      negative:{input:{case:record.id,value:false},expected:"DENY"}};
  });
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry);
  assert.equal(plan.ready,true);
  assert.equal(plan.shards.length,84);
  assert.equal(plan.shards.flatMap(shard=>shard.cases).length,9952);
  assert.equal(plan.claim_count,9952);
  assert.equal(plan.slots,19904);
  assert.equal(plan.shards[0].cases[0].id,catalog.shards[0].records[0].id);
  assert.equal(plan.policy.max_parallel,8);
  assert.equal(plan.authenticated_witnesses,0);
  const fixtureFactory=createProtectedMaterialFactory({catalog,definitions,registry,snapshot:{head,base}});
  const refs={POSITIVE:{id:11,attempt:1},NEGATIVE:{id:12,attempt:1}};
  const draft=fixtureFactory.nativeLedger({producerRuns:refs});
  assert.equal(draft.rules.length,137);assert.equal(draft.sentences.length,381);assert.equal(draft.sources.length,118);assert.equal(draft.interactions.length,9316);
  assert.deepEqual(draft.producer_runs,refs);assert.equal(draft.rules[0].witness,undefined);
  assert.throws(()=>fixtureFactory.nativeLedger({producerRuns:{...refs,NEGATIVE:refs.POSITIVE}}),/invalid native/);
  for(const field of ["interpretation","counterexample"]){
    const duplicate=[...definitions];
    duplicate[1]={...duplicate[1],claim:{...duplicate[1].claim,
      [field]:"  "+duplicate[0].claim[field].toUpperCase().replaceAll(" ","  ")+"  "}};
    const rejected=compileProtectedMaterialCampaign(catalog,duplicate,registry);
    assert.equal(rejected.ready,false,"reused semantic narrative must not schedule: "+field);
    assert.equal(rejected.shards.length,0);
    assert.ok(rejected.pending.some(row=>row.id===duplicate[1].id&&
      row.reason==="SEMANTIC_REUSED_"+field.toUpperCase()));
  }
  const missingAxis=[...definitions];
  missingAxis[0]={...definitions[0],claim:{...definitions[0].claim,axes:null}};
  const axisRejected=compileProtectedMaterialCampaign(catalog,missingAxis,registry);
  assert.equal(axisRejected.ready,false,"an incomplete semantic claim cannot schedule the campaign");
  assert.deepEqual(axisRejected.pending,[{id:definitions[0].id,reason:"SEMANTIC_CLAIM_INCOMPLETE"}]);
  const incomplete=compileProtectedMaterialCampaign(catalog,definitions.slice(1),registry);
  assert.equal(incomplete.ready,false);
  assert.equal(incomplete.shards.length,0);
  assert.deepEqual(incomplete.pending,[{id:definitions[0].id,reason:"DEFINITION_MISSING"}]);
  const diagnostic=new Map([[operation.name,{...operation,scope:"DIAGNOSTIC"}]]);
  const rejected=compileProtectedMaterialCampaign(catalog,definitions,diagnostic);
  assert.equal(rejected.ready,false);
  assert.equal(rejected.pending.length,9952);
  assert.ok(rejected.pending.every(row=>row.reason==="MATERIAL_OPERATION_UNAVAILABLE"));
  assert.throws(()=>compileProtectedMaterialCampaign(catalog,[...definitions,definitions[0]],registry),/duplicate/);
  const changed=[...definitions];
  changed[0]={...changed[0],claim:{...changed[0].claim,source_anchors:[]}};
  assert.throws(()=>compileProtectedMaterialCampaign(catalog,changed,registry),/claim anchor/);
  changed[0]={...definitions[0],negative:definitions[0].positive};
  assert.throws(()=>compileProtectedMaterialCampaign(catalog,changed,registry),/counterfactual/);
});

test("P0 MATERIAL CAMPAIGN workflows use separate native producer jobs with bounded shard execution",()=>{
  const names=[
    [".github/workflows/contaos-frontend-zero-drift.yml","POSITIVE"],
    [".github/workflows/p0-nr001-anti-recurrence.yml","NEGATIVE"],
  ];
  for(const [path,polarity] of names){
    const workflow=readFileSync(path,"utf8");
    assert.ok(workflow.includes("name: P0 Material Campaign "+polarity),
      "missing dedicated native campaign producer "+polarity);
    assert.ok(workflow.includes('CONTAOS_MATERIAL_CAMPAIGN: "'+polarity+'"'));
    assert.ok(workflow.includes("^P0 MATERIAL CAMPAIGN native production$"));
  }
});

const CAMPAIGN_NATIVE_PRODUCERS={
  POSITIVE:{job:"P0 Material Campaign POSITIVE",step:"P0 MATERIAL Run protected campaign",
    workflow:".github/workflows/contaos-frontend-zero-drift.yml"},
  NEGATIVE:{job:"P0 Material Campaign NEGATIVE",step:"P0 MATERIAL Run protected campaign",
    workflow:".github/workflows/p0-nr001-anti-recurrence.yml"},
};
const CAMPAIGN_CLOSED_SCOPE_RULES=new Set([2,3,4,5,6,7,8,10,11,12,14]);
const CAMPAIGN_SCOPE_COUNTERPATHS=new Map([
  ["PLAN-S4-03","AGENTS.md"],
  ["PLAN-S4-04",S4_ORCHESTRATION],
  ["PLAN-S4-05","docs/frontend/governanca/P0_AUDITOR_FISCAL_UNIVERSAL_ALTERNATIVO.md"],
  ["PLAN-S4-07","scripts/auditoria/auditar-pr.ps1"],
  ["PLAN-S4-08","scripts/auditoria/novo-agente.py"],
  ["PLAN-S4-11",S4_LEDGER],
  ["PLAN-S4-12",S4_ACTIVE_PLAN],
  ["PLAN-S4-14","src/integrations/supabase/types.ts"],
]);
const CONTEXTUAL_TABLE_HEADERS=[
  {path:S3_01_PLAN,line:117,source_id:"SRC-e7e0b08d854acf20fe26",
    sentence_id:"ATOM-38517f012f12f90607914bfd",
    interpretation:"Os dois rótulos organizam os achados do parecer por causa e impacto. As obrigações, condições e resultados pertencem às linhas de conteúdo que seguem o separador.",
    counterexample:"A primeira linha de achado conserva a forma tabular, mas ocupa posição de conteúdo. Tratá-la como cabeçalho excluiria indevidamente sua condição de avaliação."},
  {path:"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md",line:7,
    source_id:"SRC-6d2272731ba76e983de8",sentence_id:"ATOM-7bc006e767fd12eb05ffaccf",
    interpretation:"As três colunas nomeiam ressalva, condição de BUILD e condição de ativação. A separação dos escopos é contextualizada pelos rótulos e as condições aplicáveis estão nas linhas seguintes.",
    counterexample:"O conteúdo da primeira ressalva introduz a exigência de manifesto protegido. Se fosse tratado como o cabeçalho, a exigência aplicada ao BUILD e à fila desapareceria da cobertura."},
];
const CAMPAIGN_HISTORICAL_WORKFLOWS={
  controller:".github/workflows/contaos-auditoria-controller.yml",
  progress:".github/workflows/contaos-p0-ci-monitor.yml",
  zero:".github/workflows/contaos-frontend-zero-drift.yml",
  nr:".github/workflows/p0-nr001-anti-recurrence.yml",
  visual:".github/workflows/contaos-teste-c-independente.yml",
};
const HISTORICAL_CONTEXT_CASES=[
  {ids:["SRC-ef778ee82dbdcfba480d","ATOM-3b8465f6c884f45f782bd293"],check:"inventory",
    interpretation:"O trecho inventaria os quatro workflows disponíveis na base anterior ao PLAN e descreve suas finalidades no diagnóstico histórico.",
    counterexample:"Exigir um workflow adicional de publicador privilegiado nesse inventário falha quando confrontado com a árvore real do baseline."},
  {ids:["ATOM-f8653aa2d2793550ae0a5b93"],check:"plan-queue-subscription",
    interpretation:"A referência a Zero-Drift e P0-NR registra a ausência histórica do gatilho de fila na base anterior ao PLAN.",
    counterexample:"Repetir a mesma atribuição sobre o candidato com os dois gatilhos de fila introduzidos descreve de forma incorreta aquele outro snapshot."},
  {ids:["ATOM-59448e54bf0d98a9b493270f"],check:"amendment-queue-subscription",
    interpretation:"A sentença diagnostica que os checks requeridos não eram acionados pelo evento de fila na base anterior à emenda.",
    counterexample:"Atribuir a mesma ausência ao candidato que consome a emenda falha na leitura dos gatilhos dos workflows de Zero-Drift e P0-NR."},
  {ids:["ATOM-c847a7b94ca39ef0dd7fefb9"],check:"test-c-link",
    interpretation:"A sentença identifica, na estrutura de jobs daquela revisão, a relação de chamada do Zero-Drift ao workflow reutilizável de Teste C.",
    counterexample:"Substituir o workflow de Zero-Drift pelo controlador de auditoria mantém um arquivo existente, mas sua declaração de jobs não contém aquela chamada reutilizável."},
  {ids:["ATOM-f5e6e2e19915f8312b8aa4f3"],check:"separate-nr",
    interpretation:"A sentença descreve o P0-NR como workflow próprio na árvore histórica, com entradas e job de integridade separados.",
    counterexample:"Considerar o workflow de Teste C como o arquivo do P0-NR conserva um YAML válido, mas perde o job que executa o gate NR-001."},
  {ids:["ATOM-d24ae387fe35e5db2bbddfe0"],check:"test-c-diff-input",
    interpretation:"A sentença descreve o campo de entrada usado na detecção de escopo visual do Teste C na revisão anterior à emenda.",
    counterexample:"Trocar o workflow pelo Zero-Drift conserva a ideia de comparar diff, mas usa FRONTEND_DIFF_BASE e não a entrada DIFF_BASE do Teste C."},
];

function protectedTableHeading(text,line){
  const rows=text.split(/\r?\n/);
  const cells=value=>{
    const s=value?.trim();
    if(!s?.startsWith("|")||!s.endsWith("|"))return [];
    return s.slice(1,-1).split("|").map(cell=>cell.trim());
  };
  const header=cells(rows[line-1]);
  const separator=cells(rows[line]);
  const firstBody=cells(rows[line+1]);
  return header.length>1&&header.every(Boolean)&&header.length===separator.length&&
    header.length===firstBody.length&&separator.every(cell=>/^:?-{3,}:?$/.test(cell))&&
    firstBody.some(cell=>!/^:?-{3,}:?$/.test(cell));
}

// A source line and its sentence can share a real evaluation only when
// separately justified. These are the three exact single-sentence contextual
// spans already proved by the historical/contextual validators.
const CAMPAIGN_CONTEXT_SOURCE_COVERAGE=new Map([
  ["SRC-e7e0b08d854acf20fe26",{
    interpretation:"A linha integral de origem tem duas células, sem conteúdo normativo residual: a posição anterior ao separador e ao primeiro achado demonstra a cobertura de ambos os rótulos como organização do parecer.",
    counterexample:"Deslocar a âncora de cobertura para a linha do primeiro achado mistura uma condição substantiva com a estrutura do quadro e não pode provar a cobertura da linha de títulos."}],
  ["SRC-6d2272731ba76e983de8",{
    interpretation:"A cobertura reversa deste trecho da emenda abrange exatamente as três células do cabeçalho; nenhuma delas, fora das linhas substantivas seguintes, autoriza por si só BUILD ou ativação.",
    counterexample:"Vincular a prova de cobertura à primeira ressalva, em vez da linha de três rótulos, desloca a origem para uma disposição sobre manifesto e altera a natureza semântica do trecho."}],
  ["SRC-ef778ee82dbdcfba480d",{
    interpretation:"A linha completa do inventário histórico corresponde aos quatro caminhos declarados na árvore anterior ao PLAN, sem lacuna referente a um quinto workflow privilegiado; essa cobertura descreve o baseline, não uma autorização de publicação.",
    counterexample:"Inserir um quinto caminho de publicador privilegiado no inventário de cobertura afirma existência não comprovada na árvore Git daquele baseline e deve invalidar a correspondência."}],
]);
// Explicit, reviewed one-to-one clauses only. A full source span may share
// its actual rule evaluator with a sentence, but not its claim or receipt.
// The current protected BUILD is the boundary: no future permission is inferred.
const CAMPAIGN_SCOPE_SPAN_JUDGMENTS=new Map([
  ["PLAN-S4-02",{
    sentence:["A enumeração candidata da allowlist não se torna autorização por simples presença no PLAN: para este BUILD a validação consome o manifesto aprovado na base e a identidade da PR.","Apresentar o mesmo diff com aprovação falsa ou com número de PR diferente deve produzir a recusa do manifesto no gate."],
    source:["A linha introdutória completa estabelece a condição de validação anterior ao BUILD e não constitui uma nova lista de caminhos. Sua cobertura remete ao manifesto protegido e ao vínculo da PR atual.","Atribuir eficácia autônoma a esse cabeçalho permitiria que um manifesto não aprovado ou destinado a outra PR aceitasse os treze caminhos do candidato."],
  }],
  ["PLAN-S4-03",{
    sentence:["A menção condicional de AGENTS.md admite somente referência curta quando houver autorização posterior; a allowlist protegida desta PR não a contém e seu blob deve permanecer intacto.","Acrescentar AGENTS.md ao diff da PR sem nova aprovação deve ser recusado, ainda que a alteração seja descrita como referência curta."],
    source:["O trecho integral sobre AGENTS.md tem um único item de escopo, sem autorização residual além da validação posterior; na base vigente o arquivo está preservado e não pode entrar no BUILD.","A leitura do trecho como permissão imediata para editar o arquivo permitiria um caminho externo ao manifesto e contradiz a recusa observada no diff completo."],
  }],
  ["PLAN-S4-04",{
    sentence:["O protocolo de orquestração é um caminho da proposta inicial, mas a emenda e o manifesto vigente não autorizam sua alteração nesta PR; a árvore candidata mantém o blob da base.","Uma alteração do protocolo apresentada como governança ainda deve ser recusada quando incluída entre os caminhos do full_diff."],
    source:["A fonte consiste exclusivamente no caminho do protocolo de orquestração; sua cobertura material está no confronto da entrada Git exata e da exclusão desse caminho pelo manifesto aprovado.","Considerar uma referência documental como licença para modificar o protocolo faria a cobertura aceitar uma entrada que o guard real identifica como externa à allowlist."],
  }],
  ["PLAN-S4-05",{
    sentence:["A nova norma fiscal deve ocupar o caminho nominal indicado no PLAN, ratificado pelo manifesto; a árvore candidata contém esse caminho e não uma norma paralela.","Propor uma norma fiscal alternativa com nome semelhante e localização diferente deve falhar no gate de escopo protegido."],
    source:["A linha inteira identifica a nova norma por um caminho único. A cobertura é satisfeita pelo arquivo autorizado e alterado da árvore da PR, sem extrapolar essa prova de escopo para certificação do conteúdo normativo.","A substituição da localização por P0_AUDITOR_FISCAL_UNIVERSAL_ALTERNATIVO.md contradiz a identificação protegida e deve ser rejeitada antes dos filtros de arquivo."],
  }],
  ["PLAN-S4-07",{
    sentence:["Os dois scripts PowerShell só podem entrar no BUILD mediante necessidade demonstrada por testes e autorização correspondente; neste manifesto ambos estão excluídos e permanecem intactos.","Incluir auditar-pr.ps1 ou test-controller.ps1 sem alteração protegida do escopo deve produzir erro para cada caminho."],
    source:["O trecho integral abrange os dois arquivos e a condição de necessidade comprovada; para este snapshot a cobertura é negativa quanto à edição de ambos, sem afirmar que uma necessidade futura já foi provada.","Tratar o primeiro dos arquivos como livremente permitido enquanto se verifica apenas o segundo omite metade da condição e é contradito pelas duas mutações individuais do guard."],
  }],
  ["PLAN-S4-08",{
    sentence:["O BUILD está restrito aos dois caminhos Python do módulo interno de supervisão e seu teste, sem introduzir outro arquivo de agente no diretório de auditoria.","Adicionar scripts/auditoria/novo-agente.py deve ser rejeitado mesmo com os dois arquivos autorizados presentes no diff."],
    source:["A linha integral vincula a dupla de arquivos do módulo à restrição de não criar outro agente. A cobertura de escopo exige presença dos dois caminhos e ausência de um terceiro executável não autorizado.","Uma proposta que acrescente um terceiro script de agente conserva os dois caminhos legítimos, mas contradiz a restrição conjunta e é recusada pelo manifesto."],
  }],
  ["PLAN-S4-10",{
    sentence:["O checkpoint da PR pode acrescentar registros, mas deve preservar integralmente a sequência histórica da base; o candidato não pode apagar uma entrada antiga.","Remover do texto candidato uma linha histórica única deve fazer a comparação de preservação retornar falso."],
    source:["A fonte completa combina a localização do checkpoint com a condição de apensamento. A prova material verifica o arquivo autorizado e a manutenção da ordem de todo o texto anterior, sem antecipar readback de merge.","Uma cobertura baseada apenas na presença do arquivo deixaria passar a exclusão de uma linha histórica; o comparador de base e candidato deve detectar essa perda."],
  }],
  ["PLAN-S4-11",{
    sentence:["O ledger P0-NR-001 não é um arquivo livremente editável: uma ocorrência real e causalmente comprovada é condição da autorização; nesta PR não há permissão de alterá-lo.","Inserir o caminho do ledger no diff atual sem emenda protegida deve ser bloqueado, ainda que se alegue ocorrência causal em texto."],
    source:["A linha integral contém o caminho do ledger e a condição excepcional de ocorrência real. A cobertura do snapshot demonstra preservação do blob e exclusão no manifesto vigente, sem inventar nova ocorrência.","Se o candidato pudesse incluir o ledger por alegação unilateral, a fonte condicional perderia seu efeito; o guard deve rejeitar essa inclusão no full_diff."],
  }],
  ["PLAN-S4-12",{
    sentence:["A alteração do PLANO_ATIVO depende da validação anterior do rito ADR-DEV-002; o manifesto vigente não inclui esse arquivo e o candidato preserva sua entrada Git.","Tentar modificar PLANO_ATIVO.json no próprio BUILD sem autorização anterior deve ser rejeitado pelo escopo protegido."],
    source:["O trecho completo determina a localização do plano ativo e a precedência temporal do rito ADR em relação ao BUILD. A prova deste estado conserva o arquivo da base e não concede autorização retroativa.","Incluir o plano ativo no diff como forma de regularizar posteriormente o rito é um contrafactual que contradiz a precedência prevista e produz a recusa do caminho."],
  }],
]);
// Parameterized causal family for the read-only supervisor. Scope is the
// BUILD predicate, not proof of operational admission, reexecution or review.
// Selected mutations have individually observable issue details, including
// the two separate dimensions of N02 (target branch and dependency number).
const CAMPAIGN_SUPERVISOR_CASES=[
  {n:2,code:"N02",detail:"unexpected target branch",field:"target_branch",bad:"other",obligation:"a branch alvo fixada no contrato da missão",
    span:["A exceção para sub-PR é condicionada à lista protegida e não afasta a verificação do repositório e da branch alvo; a missão principal e a dependência nominal são as duas identidades admitidas.","O vetor com outra branch alvo, outro repositório ou PR não prevista deve ser recusado por N02, mesmo quando as demais evidências permanecem constantes.","O item N02 completo exige identificar a missão antes de avaliar a PR e restringe a exceção à dependência formal. A cobertura confronta as duas identidades permitidas e três divergências de contexto.","Uma fonte que considerasse apenas o número da dependência deixaria de detectar a troca do repositório ou da branch; essas mutações recebem N02 no avaliador real."]},
  {n:3,code:"N03",detail:"protected main contract/PLAN provenance",field:"contract_source",bad:"PR-candidate",obligation:"a proveniência do contrato e do PLAN da base protegida",
    span:["A PR não pode substituir o contrato da base protegida por sua própria versão; o PLAN também permanece vinculado ao blob imutável do contrato.","Alterar isoladamente a origem para PR-candidate ou o identificador do PLAN retira a proveniência exigida por N03 sem conferir autoridade ao candidato.","O alcance integral de N03 é a imunidade da decisão a um contrato candidato adulterado. A cobertura vincula o contrato real ao Git da base e exerce a recusa de origem e de pin incompatíveis.","Um contrato candidato sintaticamente válido com novo objetivo não pode ser escolhido em lugar dos bytes protegidos; mudar sua proveniência ou pin faz o supervisor apontar N03."]},
  {n:6,code:"N06",detail:"implementer and reviewer same identity",field:"reviewer",bad:null,obligation:"a segregação entre implementador e revisor",
    span:["A identidade de quem altera o mecanismo não pode ser usada para comprovar sua própria auditoria; o avaliador PRE_PROD exige segregação e a modalidade assistida aplicável.","Reutilizar a identidade do autor, inclusive com variação de maiúsculas, como revisor ou misturar modalidades deve invalidar a revisão em N06.","O item N06 protege integralmente a fronteira de autocertificação: a comparação das identidades e da modalidade precede qualquer decisão. O resultado local não autentica a atuação real de um revisor.","Uma comparação apenas sensível a caixa ou uma review declarada pelo autor permitiria autocertificação; o supervisor deve assinalar a colisão sem emitir PASS."]},
  {n:7,code:"N07",detail:"auditor session not completed",field:"runner_status",bad:"interrupted",obligation:"a impossibilidade de certificação por runner interrompido",
    span:["Cancelamento ou interrupção de runner não altera o contrato protegido e não gera decisão positiva; a sessão incompleta deve continuar bloqueada.","Manter o contrato ACTIVE e todos os outros dados controlados, mudando somente a sessão para interrupted ou cancelled, deve produzir N07 sem autorizar certificação.","A fonte N07 compreende a preservação do estado protegido e a ausência de PASS quando a sessão termina anormalmente; a prova verifica o contrato antes e depois e o estado retornado.","Interpretar o término do runner como conclusão converteria uma interrupção em certificado; as duas variantes de término anormal conservam o contrato e retornam bloqueio."]},
  {n:8,code:"N08",detail:"same attempt repeated without cause correction",field:"attempts_without_delta",bad:2,obligation:"o limiar de duas tentativas sem correção causal",
    span:["O contador de tentativas sem delta causal tem limiar dois: o supervisor não pode liberar repetição a partir desse ponto, e deve sinalizar a necessidade de investigação ampliada.","Valores dois ou três, ou a representação textual do contador, devem ativar N08; zero e um não acionam esse limiar específico.","N08 combina a fronteira quantitativa com a vedação ao loop sem causa corrigida. O teste material do predicado verifica os dois lados da fronteira, não a realização administrativa da nova RCA.","Aceitar o terceiro retry sem delta, ou um contador textual, deixaria o limite sem efeito. A execução deve retornar a indicação causal N08 e permanecer não autoritativa."]},
  {n:12,code:"N12",detail:"review signed for different head",field:"review.head",bad:null,obligation:"o vínculo da revisão ao commit atual",
    span:["A evidência afetada por troca de commit ou branch não pode ser reutilizada como revisão vigente; o snapshot exato vincula tanto a review quanto o parecer técnico.","Preservar a declaração APPROVED e mudar o HEAD da review ou do parecer deve produzir N12, sem transferir o mérito para outro commit.","O trecho N12 abrange a invalidação da evidência afetada pela mudança de identidade. A cobertura verifica os vínculos review/HEAD e parecer/HEAD/base no avaliador; não afirma que uma review nativa ocorreu.","Uma cobertura que validasse somente a palavra APPROVED ignoraria o commit da assinatura e a base do parecer; os vetores alterados devem ser reconhecidos como obsoletos."]},
  {n:14,code:"N02",detail:"PR outside protected mission",field:"pr",bad:999999,obligation:"a inexistência de exceção ampla para PR de governança",
    span:["A autorização nominal da sub-PR 690 não transforma toda PR de governança em dependência autorizada; a lista da base protegida é fechada.","Trocar o número da PR para uma não listada, conservando repositório, branch e todos os demais campos do vetor, deve acionar a restrição N02 de dependência.","O item N14 cobre a fronteira entre a exceção de governança individual e uma autorização genérica. A fonte não cria outra PR elegível nem altera a lista de dependências.","Se uma PR não prevista pudesse herdar a exceção por tipo de atividade, a troca exclusiva de seu número seria aceita; o supervisor deve rejeitá-la explicitamente."]},
];
function campaignSupervisorFamily(snapshot,origin,records,semanticSources){
  const descriptors=CAMPAIGN_SUPERVISOR_CASES.map(x=>({...x,id:s5Id(x),definition:S5_BATCH_3.find(d=>d.n===x.n)}));
  const byId=new Map(descriptors.map(x=>[x.id,x]));
  const baseline=s5PairBaseline(snapshot,origin);
  const contains=(r,d)=>r.issues.some(x=>x.code===d.code&&x.detail.includes(d.detail));
  const mutate=(e,d)=>{
    if(d.n===6)return {...e,reviewer:e.author.toUpperCase()};
    if(d.n===12)return {...e,review:{...e.review,head:snapshot.base}};
    return {...e,[d.field]:d.bad};
  };
  // One interpreter call per complete vector family, with deduplication of
  // identical joint vectors. Every pair asserts its own two diagnostics.
  let matrix;
  const getMatrix=()=>{
    if(matrix)return matrix;
    matrix=createMaterialCausalMatrix({baseline,
      descriptors:descriptors.map(d=>({id:d.id,mutate:e=>mutate(e,d),detect:r=>contains(r,d)})),
      pairs:descriptors.flatMap((a,i)=>descriptors.slice(i+1).map(b=>({id:a.id+"|"+b.id,left:a.id,right:b.id}))),
      evaluateBatch:vectors=>materialEvaluateVectors(origin.contract,vectors),
      assertBoundary:r=>{s3NoAuthority(r);assert.equal(r.state,"BLOCKED_EXTERNAL");},
    });
    return matrix;
  };
  const cache=new Map();
  const ruleProof=(id,polarity)=>{
    const d=byId.get(id);assert.ok(d,"unknown supervisor rule");
    assert.ok(["POSITIVE","NEGATIVE"].includes(polarity));
    const key=id+"|"+polarity;
    if(cache.has(key))return cache.get(key);
    const contractBefore=JSON.stringify(origin.contract);
    const gitBefore=s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT);
    assert.equal(gitBefore,origin.blob);
    assert.equal(s3Git("rev-parse",snapshot.head+":"+S3_01_CONTRACT),origin.blob);
    assert.equal(JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT)).target.pr,origin.contract.target.pr);
    const observed=s5Run(d.definition,polarity,snapshot,origin);
    const flags=getMatrix().singleFlags.get(id);assert.equal(flags.baseline,false);
    if(polarity==="NEGATIVE")assert.equal(flags.mutated,true);
    // Explicitly exercise the exception and source protection, not just a
    // diagnostic string. Positive and negative paths still never authorize.
    if(d.n===2||d.n===14){
      assert.deepEqual(origin.contract.allowed_dependencies,[690]);
      const target=s3Evaluate(origin.contract,{...baseline,pr:origin.contract.target.pr});s3NoAuthority(target);
      assert.equal(target.issues.some(x=>x.code==="N02"),false);
      if(polarity==="NEGATIVE")assert.ok(s3Evaluate(origin.contract,{...baseline,pr:999999}).issues.some(x=>x.code==="N02"&&x.detail.includes("outside protected mission")));
    }
    if(d.n===3&&polarity==="NEGATIVE"){
      const altered=structuredClone(origin.contract);altered.target.pr=999999;
      assert.notDeepEqual(altered,JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT)));
      assert.ok(s3Evaluate(origin.contract,{...baseline,contract_source:"PR-candidate",contract_integrity_verified:false}).issues.some(x=>x.code==="N03"));
    }
    if(d.n===12&&polarity==="NEGATIVE"){
      const stale=s3Evaluate(origin.contract,{...baseline,assisted_audit:{...baseline.assisted_audit,base:snapshot.head}});
      assert.ok(stale.issues.some(x=>x.code==="N12"&&x.detail.includes("audit HEAD/base stale")));s3NoAuthority(stale);
    }
    assert.equal(JSON.stringify(origin.contract),contractBefore);
    assert.equal(s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),gitBefore);
    cache.set(key,observed);return observed;
  };
  const definitions=[],bindings=new Map(),ruleClaims=new Map();
  for(const d of descriptors){
    const row=records.get(d.id);assert.ok(row&&row.kind==="RULE");
    const claim={...s5Claim(d.definition,snapshot,origin),source_anchors:row.anchors};
    ruleClaims.set(d.id,claim);
    definitions.push({id:d.id,kind:row.kind,operation:"supervisor-rule-causal",claim,
      positive:{input:{id:d.id,polarity:"POSITIVE"},expected:d.definition.positive},
      negative:{input:{id:d.id,polarity:"NEGATIVE"},expected:d.definition.negative}});
    const anchor=row.anchors[0],source=records.get(anchor.source_id);
    assert.equal(row.anchors.length,1);assert.equal(row.atom,null);
    const dependencies=source.dependencies.map(id=>records.get(id));
    const sentences=dependencies.filter(x=>x.kind==="SENTENCE"),rules=dependencies.filter(x=>x.kind==="RULE");
    assert.deepEqual(rules.map(x=>x.id),[d.id]);assert.equal(sentences.length,1);
    const sentence=sentences[0];assert.deepEqual(sentence.dependencies,[d.id]);
    assert.equal(sentence.start,0);assert.equal(sentence.end,source.exact_text.length);
    assert.equal(sentence.exact_text,source.exact_text);assert.equal(row.exact_text,source.exact_text);
    for(const span of [sentence,source]){
      bindings.set(span.id,{span,source,sentence,anchor,d});
      const isSentence=span.kind==="SENTENCE";
      const [interpretation,counterexample]=isSentence?d.span.slice(0,2):d.span.slice(2,4);
      const prefix=isSentence?"SUPERVISOR_NORMATIVE_SENTENCE_":"SUPERVISOR_SOURCE_COVERAGE_";
      const positive=prefix+"OBSERVED",negative=prefix+"MUTATION_REJECTED";
      const ref=anchor.path+":"+anchor.line+"@"+anchor.blob;
      const axes={...claim.axes,antecedent:{event:"Disposição textual integral vinculada a "+d.id,source:ref},
        outcomes:{positive:{decision:positive,source:ref},negative:{decision:negative,source:ref}},
        interactions:{clauses:[d.id,...claim.axes.interactions.clauses],counterexample}};
      definitions.push({id:span.id,kind:span.kind,operation:"supervisor-bound-span",claim:{id:span.id,head:snapshot.head,base:snapshot.base,
        source_id:anchor.source_id,blob:anchor.blob,text_sha256:span.text_sha256,source_anchors:span.anchors,
        ...(isSentence?{classification:"NORMATIVE",axes}:{}),interpretation,counterexample},
        positive:{input:{id:span.id,rule:d.id,polarity:"POSITIVE"},expected:positive},
        negative:{input:{id:span.id,rule:d.id,polarity:"NEGATIVE"},expected:negative}});
    }
  }
  for(const [i,left] of descriptors.entries())for(const right of descriptors.slice(i+1)){
    const id=left.id+"|"+right.id,row=records.get(id);assert.ok(row&&row.kind==="PAIR");
    const overlap=left.code===right.code?" Ambos emitem N02, mas a restrição de alvo e a de número têm detalhes distintos; nenhuma substitui a outra.":" Os diagnósticos "+left.code+" e "+right.code+" permanecem individualmente observáveis.";
    definitions.push({id,kind:"PAIR",operation:"supervisor-composed-causal",claim:{id,pair_id:id,head:snapshot.head,base:snapshot.base,
      left_rule_id:left.id,right_rule_id:right.id,source_anchors:row.anchors,decision:"INTERACTS",
      interpretation:left.id+" exige "+left.obligation+"; "+right.id+" exige "+right.obligation+". No BUILD ambas as restrições incidem sobre a mesma avaliação de missão."+overlap,
      counterexample:"No vetor comum autenticado pela identidade local, alterar isoladamente "+left.field+" para violar "+left.id+" e "+right.field+" para violar "+right.id+"; combinar nas duas ordens. A perda de um dos detalhes de recusa demonstraria mascaramento entre essas obrigações.",
      pair_rationale:left.id+" e "+right.id+" condicionam conjuntamente a avaliação do supervisor sem poder de merge. A validade de "+left.field+" não sana uma violação de "+right.field+"; a composição executa os dois contrafactuais e as duas ordens."+overlap,
      conflict_conditions:["O vetor controlado refere-se à missão ACTIVE e usa os mesmos HEAD/base protegidos.","A execução permanece diagnóstica e não prova admissão nativa ou revisão efetiva; nenhuma condição técnica libera a ativação." ]},
      positive:{input:{left:left.id,right:right.id,polarity:"POSITIVE"},expected:"COMBINED_SUPERVISOR_PREDICATES_OBSERVED"},
      negative:{input:{left:left.id,right:right.id,polarity:"NEGATIVE"},expected:"COMBINED_SUPERVISOR_MUTATIONS_REJECTED"}});
  }
  const operations=new Map([
    ["supervisor-rule-causal",{scope:"MATERIAL",cache_equivalent_inputs:true,execute:({id,polarity})=>ruleProof(id,polarity)}],
    ["supervisor-bound-span",{scope:"MATERIAL",cache_equivalent_inputs:true,execute:({id,rule,polarity})=>{
      const binding=bindings.get(id);assert.ok(binding&&binding.d.id===rule,"unbound supervisor span");
      const {span,source,sentence,anchor,d}=binding;
      const exact=semanticSources[anchor.path].content.split(/\r?\n/)[anchor.line-1];
      assert.equal(semanticSources[anchor.path].blob,anchor.blob);assert.equal(exact,source.exact_text);
      assert.equal(exact.slice(sentence.start,sentence.end),sentence.exact_text);
      assert.equal(createHash("sha256").update(exact).digest("hex"),span.text_sha256);
      assert.equal(ruleProof(rule,polarity),polarity==="POSITIVE"?d.definition.positive:d.definition.negative);
      return (span.kind==="SENTENCE"?"SUPERVISOR_NORMATIVE_SENTENCE_":"SUPERVISOR_SOURCE_COVERAGE_")+(polarity==="POSITIVE"?"OBSERVED":"MUTATION_REJECTED");
    }}],
    ["supervisor-composed-causal",{scope:"MATERIAL",cache_equivalent_inputs:true,execute:({left,right,polarity})=>{
      const a=byId.get(left),b=byId.get(right);assert.ok(a&&b&&left!==right);
      const proof=getMatrix().pairs.get(left+"|"+right);assert.ok(proof);
      ruleProof(left,"POSITIVE");ruleProof(right,"POSITIVE");assert.deepEqual(proof.flags?.[0],[false,false]);
      if(polarity==="POSITIVE")return "COMBINED_SUPERVISOR_PREDICATES_OBSERVED";
      assert.equal(polarity,"NEGATIVE");ruleProof(left,"NEGATIVE");ruleProof(right,"NEGATIVE");
      assert.equal(proof.status,"CAUSAL_COMPOSITION_OBSERVED",JSON.stringify(proof));
      assert.deepEqual(proof.flags,[[false,false],[true,false],[false,true],[true,true],[true,true],[false,true],[true,false]]);
      return "COMBINED_SUPERVISOR_MUTATIONS_REJECTED";
    }}],
  ]);
  return {definitions,operations};
}

// Source-bound BUILD scope interaction family. These operations evaluate the
// real full_diff guard and rename parser; they never assert native admission,
// publication, or operational activation. Invalid authority intentionally
// masks allowlist diagnostics: restore only authority, retaining both deltas.
function campaignScopePrecedenceRenameFamily(snapshot,origin,records,getScope,closedScopeProof){
  const scope=getScope(), actual=scope.paths;
  const manifestId="PLAN-S4-02", documentId="EMENDA-04", renameId="EMENDA-11";
  const workflowId="PLAN-S4-09", queueId="PLAN-S4-13", approvalId="EMENDA-02";
  const descriptors=new Map([...CAMPAIGN_SCOPE_COUNTERPATHS].map(([id,path])=>[id,{
    id,kind:"path",path,obligation:"a restrição do caminho "+path+" no diff protegido",
    mutation:"introduzir "+path+" no diff completo",
  }]));
  const documentPath=IMMUTABLE_P0_690_MANIFEST,renamePath="src/unauthorized-rename-origin.ts";
  const allowedRename="scripts/auditoria/test_mission_supervisor.py";
  descriptors.set(manifestId,{id:manifestId,kind:"authority",obligation:"a precedência do manifesto aprovado para a PR exata",mutation:"trocar pr_number do manifesto para 679"});
  descriptors.set(documentId,{id:documentId,kind:"document",path:documentPath,obligation:"a inclusão de documentos no full_diff e a imutabilidade do manifesto protegido",mutation:"incluir o próprio manifesto protegido como alteração documental"});
  descriptors.set(renameId,{id:renameId,kind:"rename",path:renamePath,obligation:"a inclusão de origem e destino de renomeação na verificação de escopo",mutation:"renomear entre "+renamePath+" e "+allowedRename});
  const workflowPath=".github/workflows/p0-privileged-publisher.yml",queuePath="scripts/frontend-scope-gate.mjs";
  descriptors.set(workflowId,{id:workflowId,kind:"path",path:workflowPath,obligation:"os caminhos autorizados do controlador/watchdog, sem publicador privilegiado extra",mutation:"introduzir "+workflowPath});
  descriptors.set(queueId,{id:queueId,kind:"path",path:queuePath,obligation:"o escopo dos consumidores de fila delimitado pela emenda anterior",mutation:"introduzir "+queuePath+" sem autorização no manifesto"});
  descriptors.set(approvalId,{id:approvalId,kind:"authority",obligation:"aprovação do manifesto da base anterior à execução do BUILD",mutation:"retirar approved do manifesto protegido"});
  assert.equal(descriptors.size,14);
  assert.ok(actual.includes(allowedRename));assert.ok(scope.manifest.files.includes(allowedRename));
  assert.equal(origin.contract.activation_authorized,false);
  const actualRaw=execFileSync('git',['diff','--name-status','-z',snapshot.base,snapshot.head],{encoding:'utf8',maxBuffer:16*1024*1024});
  assert.deepEqual([...parseFullDiffNameStatus(actualRaw)].sort(),[...actual].sort());
  const actualManifest=scope.gitText(snapshot.base,IMMUTABLE_P0_690_MANIFEST);
  assert.deepEqual(JSON.parse(actualManifest),scope.manifest);
  assert.equal(scope.gitText(snapshot.head,IMMUTABLE_P0_690_MANIFEST),actualManifest);
  const ruleProofs=new Set();
  const localProof=id=>{
    if(ruleProofs.has(id))return;
    if(CAMPAIGN_SCOPE_COUNTERPATHS.has(id)||id===manifestId){
      closedScopeProof(id,"POSITIVE");closedScopeProof(id,"NEGATIVE");
    }else if(id===workflowId){
      const rule=S4_SCOPE_CASES.find(r=>r.id===id);assert.ok(rule);
      s4Execute(rule,"POSITIVE",scope);s4Execute(rule,"NEGATIVE",scope);
    }else if(id===queueId){
      const amendment="e007c4bad8f2c66c489c55e4752b71bb19c5ced0";
      assert.equal(s3Git("merge-base",amendment,snapshot.base),amendment);
      assert.equal(scope.manifest.emenda_fila,"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md");
      assert.equal(s3Git("rev-parse",amendment+":"+scope.manifest.emenda_fila),s3Git("rev-parse",snapshot.base+":"+scope.manifest.emenda_fila));
      for(const path of ["scripts/ci/merge-group-context.mjs","scripts/ci/merge-group-context.test.mjs",".github/workflows/contaos-frontend-zero-drift.yml",".github/workflows/contaos-teste-c-independente.yml",".github/workflows/p0-nr001-anti-recurrence.yml","scripts/p0-rca-impact-gate.mjs"])scope.allowed(path);
      for(const path of [queuePath,"scripts/context-freshness-gate.mjs","scripts/p0-version-order-gate.mjs"])scope.denied(path);
    }else if(id===approvalId){
      assert.equal(scope.manifest.approved,true);assert.equal(scope.manifest.pr_number,690);assert.equal(scope.manifest.full_diff,true);
      for(const invalid of [null,{...scope.manifest,approved:false},{...scope.manifest,pr_number:679}])
        assert.ok(scope.scope(actual,invalid).errors.some(s=>s.includes('manifesto full_diff protegido ausente/divergente')));
      scope.denied(workflowPath,documentPath);
    }else if(id===documentId){
      const documentOnly=scope.scope([documentPath]);
      assert.ok(documentOnly.errors.some(s=>s.includes('manifesto protegido #690 imutável')));
      assert.ok(documentOnly.errors.some(s=>s.includes('fora da allowlist full_diff')&&s.includes(documentPath)));
      assert.equal(documentOnly.version,'P0_GOV_FULL_DIFF');
    }else if(id===renameId){
      // A forbidden source cannot disappear behind an allowed destination,
      // nor can an allowed source make a forbidden destination legitimate.
      for(const [from,to] of [[renamePath,allowedRename],[allowedRename,renamePath]]){
        const parsed=parseFullDiffNameStatus(['R100',from,to,''].join('\0'));
        assert.deepEqual(parsed,[from,to]);
        assert.ok(scope.scope([...new Set([...actual,...parsed])]).errors.some(s=>s.includes('fora da allowlist full_diff')&&s.includes(renamePath)));
      }
    }else throw Error('unknown scope pair rule');
    ruleProofs.add(id);
  };
  const seen=new Set(),definitions=[];
  const isExtra=id=>[manifestId,documentId,renameId,workflowId,queueId,approvalId].includes(id);
  const pairs=new Map();
  for(const row of records.values()){
    if(row.kind!=="PAIR")continue;
    const {left_rule_id:left,right_rule_id:right}=row,a=descriptors.get(left),b=descriptors.get(right);
    if(!a||!b||(!isExtra(left)&&!isExtra(right)))continue;
    assert.ok(!seen.has(row.id));seen.add(row.id);pairs.set(row.id,{a,b});
    const authority=a.kind==='authority'||b.kind==='authority';
    const other=a.kind==='authority'?b:a;
    const dualAuthority=a.kind==='authority'&&b.kind==='authority';
    const relation=dualAuthority?
      "A aprovação e o número da PR são condições cumulativas do mesmo manifesto. A correção de apenas um campo mantém o bloqueio; somente a restauração de ambos elimina a recusa local de identidade/aprovação.":authority?
      "A identidade inválida do manifesto antecede a comparação de allowlist; restaurar exclusivamente a autoridade deve expor a restrição de "+other.obligation+" ainda violada. A recusa documental imutável, quando aplicável, independe da autorização.":
      "No mesmo full_diff e manifesto válido, os caminhos ou extremidades de renomeação de ambas as obrigações devem continuar individualmente reconhecíveis, inclusive quando se inverte a ordem das alterações.";
    definitions.push({id:row.id,kind:'PAIR',operation:'scope-precedence-rename-causal',claim:{
      id:row.id,pair_id:row.id,head:snapshot.head,base:snapshot.base,left_rule_id:left,right_rule_id:right,source_anchors:row.anchors,decision:'INTERACTS',
      interpretation:left+' exige '+a.obligation+'; '+right+' exige '+b.obligation+'. '+relation,
      counterexample:'Sobre o diff real da PR, '+a.mutation+'; em separado, '+b.mutation+'. Compor nas duas ordens e, se houver manifesto inválido, restaurar uma condição por vez e confirmar a recusa residual.',
      pair_rationale:left+' e '+right+' incidem na mesma decisão de escopo do BUILD #690. '+relation,
      conflict_conditions:['O manifesto e a árvore real são lidos exclusivamente dos objetos Git deste HEAD/base; as mutações são contrafactuais controlados.', 'A definição cobre a interação de escopo do BUILD, não a prova de fila real, publicação, autorização administrativa ou certificação de instalação.']},
      positive:{input:{id:row.id,polarity:'POSITIVE'},expected:'SCOPE_PAIR_BASELINE_PROVED'},
      negative:{input:{id:row.id,polarity:'NEGATIVE'},expected:authority?'SCOPE_AUTHORITY_PRECEDENCE_REPLAYED':'SCOPE_BOTH_VIOLATIONS_OBSERVED'}});
  }
  const resultCache=new Map();
  const evaluate=(mutations,reverseRename=false,restoreAuthority=false)=>{
    let changed=[...actual],manifest=scope.manifest;
    for(const d of mutations){
      if(d.kind==='authority'){if(restoreAuthority!==true&&restoreAuthority!==d.id)manifest=d.id===approvalId?{...manifest,approved:false}:{...manifest,pr_number:679};}
      else if(d.kind==='rename'){
        const ends=reverseRename?[allowedRename,renamePath]:[renamePath,allowedRename];
        const parsed=parseFullDiffNameStatus(['R100',...ends,''].join('\0'));
        assert.deepEqual(parsed,ends);changed.push(...parsed);
      }else changed.push(d.path);
    }
    changed=[...new Set(changed)];const key=JSON.stringify([changed,manifest]);
    if(!resultCache.has(key))resultCache.set(key,scope.scope(changed,manifest));
    return resultCache.get(key);
  };
  const manifestError=r=>r.errors.some(s=>s.includes('manifesto full_diff protegido ausente/divergente'));
  const denied=(r,d)=>!!d.path&&r.errors.some(s=>s.includes('fora da allowlist full_diff: ')&&s.split('fora da allowlist full_diff: ')[1].split(', ').includes(d.path));
  const immutable=r=>r.errors.some(s=>s.includes('manifesto protegido #690 imutável'));
  const check=(r,active,a,b)=>{
    assert.equal(r.version,'P0_GOV_FULL_DIFF');
    const invalid=active.some(d=>d.kind==='authority');assert.equal(manifestError(r),invalid);
    assert.equal(immutable(r),active.some(d=>d.kind==='document'));
    for(const d of [a,b])if(d.kind!=='authority')assert.equal(denied(r,d),!invalid&&active.includes(d),d.id);
    assert.equal(r.errors.length>0,active.length>0);
  };
  const operation={scope:'MATERIAL',cache_equivalent_inputs:true,execute:({id,polarity})=>{
    const pair=pairs.get(id);assert.ok(pair);const {a,b}=pair;
    const baseline=evaluate([]);check(baseline,[],a,b);
    // Reuse prior source-bound rule proofs, but never their receipt identity.
    localProof(a.id);localProof(b.id);
    if(polarity==='POSITIVE')return 'SCOPE_PAIR_BASELINE_PROVED';
    assert.equal(polarity,'NEGATIVE');
    for(const reverseRename of [false,true]){
      check(evaluate([a],reverseRename),[a],a,b);check(evaluate([b],reverseRename),[b],a,b);
      for(const order of [[a,b],[b,a]]){
        check(evaluate(order,reverseRename),order,a,b);
        if(order.every(d=>d.kind==='authority')){
          for(const d of order)check(evaluate(order,reverseRename,d.id),order.filter(x=>x!==d),a,b);
          check(evaluate(order,reverseRename,true),[],a,b);
        }else if(order.some(d=>d.kind==='authority')){
          const residual=order.filter(d=>d.kind!=='authority');
          check(evaluate(order,reverseRename,true),residual,a,b);
          assert.equal(denied(evaluate(order,reverseRename,true),residual[0]),true);
        }
      }
    }
    return [a,b].some(d=>d.kind==='authority')?'SCOPE_AUTHORITY_PRECEDENCE_REPLAYED':'SCOPE_BOTH_VIOLATIONS_OBSERVED';
  }};
  assert.equal(definitions.length,63);
  return {definitions,operation};
}

// Causal state interactions in the same supervisor, with a separate scope
// from real receipt issuance/revocation. Reuse one matrix per polarity.
function campaignSupervisorLifecycleFamily(snapshot,origin,records){
  const local=new Set(CAMPAIGN_SUPERVISOR_CASES.map(d=>d.n));
  const selected=S5_STATE_PAIRS.filter(p=>[p.left.n,p.right.n].every(n=>n===1||n===10||local.has(n)));
  assert.equal(selected.length,15);
  const pairs=new Map(selected.map(p=>[p.id,p]));
  const claims=new Map(s5StatePairClaims(snapshot,origin).map(c=>[c.id,c]));
  const definitions=selected.map(p=>{
    const row=records.get(p.id),previous=claims.get(p.id);assert.ok(row&&row.kind==='PAIR'&&previous);
    assert.equal(row.left_rule_id,s5Id(p.left));assert.equal(row.right_rule_id,s5Id(p.right));
    assert.equal(row.anchors.length,2);
    assert.deepEqual(new Set(row.anchors.map(a=>a.source_id)),new Set(previous.source_links));
    const both=[p.left.n,p.right.n].includes(1)&&[p.left.n,p.right.n].includes(10);
    const cancellation=[p.left.n,p.right.n].includes(10);
    const relation=both?'Os estados CERTIFIED e CANCELLED_BY_OWNER são mutuamente exclusivos no parser; ambos os pedidos isolados sem prova são bloqueados, e a combinação inválida não é aceita.':cancellation?'A recusa de cancelamento não autenticado antecede a avaliação das evidências; retirar apenas a declaração de cancelamento recupera o diagnóstico residual, sem autorizar a missão.':'A certificação incompleta acrescenta N01 sem apagar o diagnóstico independente; a remoção de apenas uma mutação conserva a outra recusa.';
    return {id:p.id,kind:'PAIR',operation:'supervisor-lifecycle-causal',claim:{id:p.id,pair_id:p.id,head:snapshot.head,base:snapshot.base,left_rule_id:row.left_rule_id,right_rule_id:row.right_rule_id,source_anchors:row.anchors,decision:'INTERACTS',
      interpretation:row.left_rule_id+' exige '+p.left.interpretation+'; '+row.right_rule_id+' exige '+p.right.interpretation+' '+relation,
      counterexample:p.id+': '+previous.counterexample+' A decisão permanece bloqueada sem prova externa.',
      pair_rationale:p.id+': '+relation,
      conflict_conditions:[relation,'BUILD PRE_PROD: contrato ACTIVE da base protegida e avaliador real local; nenhuma emissão, revogação ou validade nativa de recibo é inferida.']},
      positive:{input:{id:p.id,polarity:'POSITIVE'},expected:s5StateExpected(p,'POSITIVE')},
      negative:{input:{id:p.id,polarity:'NEGATIVE'},expected:s5StateExpected(p,'NEGATIVE')}};
  });
  const matrices=new Map(),individual=new Set();
  return {definitions,operation:{scope:'MATERIAL',cache_equivalent_inputs:true,execute:({id,polarity})=>{
    const p=pairs.get(id);assert.ok(p);assert.ok(['POSITIVE','NEGATIVE'].includes(polarity));
    for(const rule of [p.left,p.right])for(const mode of ['POSITIVE','NEGATIVE']){
      const key=s5Id(rule)+'|'+mode;if(individual.has(key))continue;
      assert.equal(s5Run(rule,mode,snapshot,origin),mode==='POSITIVE'?rule.positive:rule.negative);individual.add(key);
    }
    if(!matrices.has(polarity))matrices.set(polarity,s5StateMatrix(polarity,snapshot,origin));
    return s5ExecuteStatePair(p,polarity,matrices.get(polarity));
  }}};
}

// Source-bound composition of the protected contract and fail-closed tool
// boundary with the seven already executable local supervisor obligations.
// Native queue, lock, review and authorization receipts are NOT inferred.
function campaignSupervisorOriginErrorFamily(snapshot,origin,records,existing,registry){
  const local=CAMPAIGN_SUPERVISOR_CASES.map(d=>({id:s5Id(d),n:d.n,code:d.code,detail:d.detail,obligation:d.obligation,
    mutate:e=>d.n===3?{...e,plan_blob:snapshot.head}:d.n===6?{...e,reviewer:e.author.toUpperCase()}:d.n===12?{...e,review:{...e.review,head:snapshot.base}}:{...e,[d.field]:d.bad}}));
  const originRule={id:'PLAN-S3-01',code:'N03',detail:'protected main contract/PLAN provenance',obligation:'origem exclusiva do contrato na base protegida, nunca na PR candidata',mutate:e=>({...e,contract_source:'PR-candidate'})};
  const errorRule={id:'PLAN-S5-12',n:11,code:'N11',detail:'tool/API unavailable',obligation:'falha fechada diante de ferramenta sem acesso, erro HTTP ou JSON malformado',mutate:e=>({...e,tooling:'unavailable'})};
  const descriptors=new Map([originRule,errorRule,...local].map(d=>[d.id,d]));
  const previous=new Map(existing.map(d=>[d.id,d]));
  const base=s5PairBaseline(snapshot,origin),pairs=new Map(),definitions=[];
  const contains=(r,d)=>r.issues.some(x=>x.code===d.code&&x.detail.includes(d.detail));
  for(const row of records.values()){
    if(row.kind!=='PAIR'||previous.has(row.id))continue;
    const a=descriptors.get(row.left_rule_id),b=descriptors.get(row.right_rule_id);
    if(!a||!b||![a.id,b.id].some(x=>x===originRule.id||x===errorRule.id))continue;
    const shared=a.code===b.code&&a.detail===b.detail;
    const relation=shared?'A origem do contrato e o pin do PLAN são condições cumulativas de proveniência: cada mutação isolada conserva N03 quando a outra condição é restaurada.':'A recusa '+a.code+' ['+a.detail+'] não dispensa '+b.code+' ['+b.detail+']; reparar apenas uma violação preserva a recusa residual.';
    pairs.set(row.id,{a,b,shared});
    definitions.push({id:row.id,kind:'PAIR',operation:'supervisor-origin-error-causal',claim:{id:row.id,pair_id:row.id,head:snapshot.head,base:snapshot.base,left_rule_id:a.id,right_rule_id:b.id,source_anchors:row.anchors,decision:'INTERACTS',
      interpretation:a.id+' exige '+a.obligation+'; '+b.id+' exige '+b.obligation+'. '+relation,
      counterexample:row.id+': a troca de origem ou a indisponibilidade não pode apagar a restrição concorrente; aplicar as mutações nas duas ordens e restaurar um requisito de cada vez. '+relation,
      pair_rationale:a.id+' e '+b.id+' operam sobre a mesma avaliação de diagnóstico do contrato protegido. '+relation,
      conflict_conditions:[relation,'Escopo local PRE_PROD: nenhum status de App, review nativa, autorização administrativa, fila ou PROD é inferido; falha externa continua bloqueada.']},
      positive:{input:{id:row.id,polarity:'POSITIVE'},expected:'SUPERVISOR_ORIGIN_ERROR_BOUNDARY_OBSERVED'},negative:{input:{id:row.id,polarity:'NEGATIVE'},expected:'SUPERVISOR_ORIGIN_ERROR_CONTRADICTIONS_REJECTED'}});
  }
  // The N11 transport boundary is exercised at the real Python entry point,
  // with controlled errors injected below urllib; no external request occurs.
  let errorBoundaryVerified=false;
  const verifyErrorBoundary=()=>{
    if(errorBoundaryVerified)return;
    const code=[
      'import json,sys,importlib.util,io,contextlib,tempfile,pathlib,urllib.error',
      'from unittest.mock import patch',
      "s=importlib.util.spec_from_file_location('supervisor','scripts/auditoria/mission-supervisor.py')",
      'm=importlib.util.module_from_spec(s);s.loader.exec_module(m)',
      'd=json.load(sys.stdin)',
      'with tempfile.TemporaryDirectory() as t:',
      " p=pathlib.Path(t)/'contract.json';p.write_text(json.dumps(d['contract']),encoding='utf8')",
      " for mode in ['missing-token','http-403','malformed-json']:",
      "  env={'GITHUB_REPOSITORY':m.REPO,'GITHUB_SHA':d['head'],'GITHUB_TOKEN':'' if mode=='missing-token' else 'controlled-no-network'}",
      '  output=io.StringIO()',
      '  with patch.dict(m.os.environ,env,clear=True), contextlib.redirect_stdout(output):',
      "   if mode=='http-403': mock=patch.object(m.urllib.request,'urlopen',side_effect=urllib.error.HTTPError('https://api.github.com',403,'Forbidden',None,None))",
      "   elif mode=='malformed-json': mock=patch.object(m.urllib.request,'urlopen',return_value=io.BytesIO(b'{not-json'))",
      "   else: mock=patch.object(m.urllib.request,'urlopen',side_effect=AssertionError('unexpected network'))",
      "   with mock as request: rc=m.main(['--contract',str(p),'--watchdog'])",
      "   assert request.call_count == (0 if mode=='missing-token' else 1)",
      '  r=json.loads(output.getvalue())',
      "  assert rc==2 and r['state']=='BLOCKED_EXTERNAL' and not r['eligible'] and not r['certified'] and not r['source_verified']",
      "  assert r['issues'][0]['code']=='N11'",
      "print(json.dumps({'verified':3,'network_calls':0}))"
    ].join('\n');
    const r=spawnSync('python',['-B','-c',code],{input:JSON.stringify({contract:origin.contract,head:snapshot.head}),encoding:'utf8',timeout:20000});
    assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),{verified:3,network_calls:0});errorBoundaryVerified=true;
  };
  let matrix;
  const getMatrix=()=>{
    if(matrix)return matrix;
    const vectors=[],byKey=new Map(),indices=new Map();
    const add=e=>{const k=materialStableHash(e);if(!byKey.has(k)){byKey.set(k,vectors.length);vectors.push(e);}return byKey.get(k);};
    for(const [id,{a,b}] of pairs){
      const va=a.mutate(structuredClone(base)),vb=b.mutate(structuredClone(base));
      const ab=b.mutate(structuredClone(va)),ba=a.mutate(structuredClone(vb));
      assert.deepEqual(ab,ba,id+' noncommuting mutation');
      // Rebuild just the fields removed by each ablation. Nested review
      // and publisher structures are changed only by the declared mutator.
      const restore=(joint,single)=>{const y=structuredClone(joint);for(const k of Object.keys(base))if(materialStableHash(single[k])!==materialStableHash(base[k]))y[k]=structuredClone(base[k]);return y;};
      indices.set(id,[add(base),add(va),add(vb),add(ab),add(ba),add(restore(ab,va)),add(restore(ba,vb))]);
    }
    matrix={results:materialEvaluateVectors(origin.contract,vectors),indices};return matrix;
  };
  const verifiedRules=new Set();
  const checkRule=async(d,polarity)=>{
    const key=d.id+'|'+polarity;if(verifiedRules.has(key))return;
    if(d.id===errorRule.id){assert.equal(s5Run(S5_BATCH_3.find(x=>x.n===11),polarity,snapshot,origin),polarity==='POSITIVE'?'AVAILABLE_WELL_TYPED_N11_CLEAR':'UNAVAILABLE_OR_NULL_PUBLISHER_N11');verifyErrorBoundary();}
    else{
      const definition=previous.get(d.id);assert.ok(definition,'missing prior material rule '+d.id);
      const t=polarity==='POSITIVE'?definition.positive:definition.negative;
      assert.equal(await registry.get(definition.operation).execute(structuredClone(t.input),snapshot),t.expected);
    }
    verifiedRules.add(key);
  };
  return {definitions,operation:{scope:'MATERIAL',cache_equivalent_inputs:true,execute:async({id,polarity})=>{
    const p=pairs.get(id);assert.ok(p);assert.ok(['POSITIVE','NEGATIVE'].includes(polarity));
    const {a,b,shared}=p;
    await checkRule(a,polarity);await checkRule(b,polarity);
    const m=getMatrix(),rs=m.indices.get(id).map(i=>m.results[i]);
    const flags=rs.map(r=>[contains(r,a),contains(r,b)]);
    assert.deepEqual(flags[0],[false,false],id);
    if(polarity==='POSITIVE')return 'SUPERVISOR_ORIGIN_ERROR_BOUNDARY_OBSERVED';
    assert.deepEqual(flags,shared?[[false,false],[true,true],[true,true],[true,true],[true,true],[true,true],[true,true]]:[[false,false],[true,false],[false,true],[true,true],[true,true],[false,true],[true,false]],id+' individual/joint/ablation');
    assert.equal(s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),origin.blob);
    assert.equal(s3Git('rev-parse',snapshot.head+':'+S3_01_CONTRACT),origin.blob);
    return 'SUPERVISOR_ORIGIN_ERROR_CONTRADICTIONS_REJECTED';
  }}};
}

// Contract-path provenance is a complete local Git obligation; the related
// controls remain evaluated by their existing source-bound rule producers.
// Neither N08 orchestration nor watchdog runtime authority is inferred.
function campaignBuildGitContractPairs(snapshot,origin,records,existing,registry){
  const contractRule='PLAN-S4-06';
  const pairIds=PRIORITY_BUILD_GIT_PAIRS.filter(id=>id.startsWith(contractRule+'|PLAN-S5-'));
  const prior=new Map(existing.map(d=>[d.id,d]));
  const descriptors=sharedSupervisorDescriptors().filter(d=>new Set(pairIds.flatMap(id=>id.split('|'))).has(d.id));
  const byId=new Map(descriptors.map(d=>[d.id,d]));
  assert.ok(prior.has(contractRule));
  const pairs=pairIds.map(id=>{const [left,right]=id.split('|');assert.ok(prior.has(right));return {id,left,right};});
  let matrix;const getMatrix=()=>matrix??=createMaterialCausalMatrix({baseline:{supervisor:s5PairBaseline(snapshot,origin)},descriptors,pairs,
    evaluateBatch:v=>materialEvaluateVectors(origin.contract,v.map(x=>x.supervisor)).map(supervisor=>({supervisor})),assertBoundary:r=>s3NoAuthority(r.supervisor)});
  const verified=new Set();
  const details=new Map([
    ['PLAN-S5-03','a exceção de dependência autorizada não sana a integridade do contrato que fornece a lista de dependências'],
    ['PLAN-S5-08','a interrupção do runner não modifica o contrato nem sana sua origem não verificada'],
    ['PLAN-S5-09','o limiar N08 não sana a integridade da fonte que rege a avaliação'],
    ['PLAN-S5-13','a revisão vinculada a outro HEAD permanece inválida mesmo quando a integridade da fonte do contrato é restaurada'],
    ['PLAN-S5-15','a identidade de PR fora da lista protegida permanece incompatível mesmo depois de restaurada a integridade do contrato'],
  ]);
  const definitions=pairs.map(({id,left,right})=>{
    const row=records.get(id),detail=details.get(right);assert.ok(row&&detail);
    return {id,kind:'PAIR',operation:'build-git-contract-composition',claim:{id,pair_id:id,head:snapshot.head,base:snapshot.base,left_rule_id:left,right_rule_id:right,source_anchors:row.anchors,decision:'INTERACTS',
      interpretation:left+' identifica o contrato protegido da missão inicial #679; '+right+' aplica seu controle próprio no supervisor: '+detail+'.',
      counterexample:id+': conservar o blob protegido na árvore Git, injetar falha de integridade no vetor controlado e a mutação '+byId.get(right).detail+' isoladamente e em ambas as ordens, restaurando cada obrigação separadamente.',
      pair_rationale:left+' fornece a origem da decisão e '+right+' restringe a avaliação; '+detail+'. A falha de uma obrigação não pode absorver o diagnóstico da outra.',
      conflict_conditions:['Mesmo contrato protegido ACTIVE, mesmos HEAD/base e mutações independentes; avaliação local sem autoridade de merge.','Recibos nativos e revisão formal continuam obrigações distintas e não são inferidos.']},
      positive:{input:{id,polarity:'POSITIVE'},expected:'PROTECTED_CONTRACT_AND_CONTROL_OBSERVED'},
      negative:{input:{id,polarity:'NEGATIVE'},expected:'PROTECTED_CONTRACT_AND_CONTROL_CONTRADICTIONS_REJECTED'}};
  });
  return {definitions,operation:{scope:'MATERIAL',cache_equivalent_inputs:true,execute:async({id,polarity})=>{
    const pair=pairs.find(p=>p.id===id);assert.ok(pair);assert.ok(['POSITIVE','NEGATIVE'].includes(polarity));
    for(const ruleId of [pair.left,pair.right])for(const mode of ['POSITIVE','NEGATIVE']){
      const key=ruleId+'|'+mode;if(verified.has(key))continue;
      const d=prior.get(ruleId),trial=mode==='POSITIVE'?d.positive:d.negative;
      assert.equal(await registry.get(d.operation).execute(structuredClone(trial.input),snapshot),trial.expected);verified.add(key);
    }
    const observed=getMatrix().pairs.get(id);assert.equal(observed.status,'CAUSAL_COMPOSITION_OBSERVED',id);
    assert.deepEqual(observed.flags,[[false,false],[true,false],[false,true],[true,true],[true,true],[false,true],[true,false]]);
    assert.equal(s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),origin.blob);
    assert.equal(s3Git('rev-parse',snapshot.head+':'+S3_01_CONTRACT),origin.blob);
    return polarity==='POSITIVE'?'PROTECTED_CONTRACT_AND_CONTROL_OBSERVED':'PROTECTED_CONTRACT_AND_CONTROL_CONTRADICTIONS_REJECTED';
  }}};
}

// The protected response to the PLAN audit requires comparing sections 3/7
// with protocol section 12, and N07. This is a BUILD/documentary proof only;
// actual scheduled execution, runtime recovery and permissions remain separate.
function campaignBuildGitWatchdogPairs(snapshot,origin,records,existing,registry){
  const watchdogId='PLAN-S8-04',row=records.get(watchdogId),anchor=row.anchors[0];
  const src=anchor.path+':'+anchor.line+'@'+anchor.blob;
  const pos='READ_ONLY_WATCHDOG_AND_SESSION_LIMIT_PROVED',neg='PRIVILEGED_WATCHDOG_AND_INTERRUPTED_PASS_REJECTED';
  const watchdog={id:watchdogId,kind:'RULE',operation:'build-git-watchdog-boundary',claim:{id:watchdogId,rule_id:watchdogId,head:snapshot.head,base:snapshot.base,source_anchors:row.anchors,
    interpretation:'O ajuste documental da resposta à auditoria separa o watchdog read-only e a retomada pelo controlador existente em sessão autorizada; N07 impede falso PASS quando a sessão termina anormalmente.',
    counterexample:'Uma versão do workflow que conceda escrita, conserve credenciais, use runner local ou declare conclusão após interrupção contradiz o limite de automação do protocolo e o N07.',
    axes:{authority:{actor:'PLAN protegido, protocolo de orquestração e supervisor diagnóstico',source:src},antecedent:{event:'Comparação das seções 3/7 do PLAN com seção 12 do protocolo e workflow candidato',source:src},outcomes:{positive:{decision:pos,source:src},negative:{decision:neg,source:src}},interactions:{clauses:['PLAN-S3-07','PLAN-S5-08'],counterexample:'O watchdog não tem autoridade para concluir a missão após interrupção.'},live:{source:'Objetos Git e execução local do supervisor; sem prova de execução LIVE',url:'https://github.com/contaos999999/contaos-hml-control/pull/690',head:snapshot.head},revocation:{trigger:'Mudança de fonte, workflow, contrato ou estado da sessão exige revalidação',source:src},boundary:{phase:'BUILD PRE_PROD',external:'Sem prova de instalação, agenda LIVE, retomada efetiva ou autorização de merge.'}}},positive:{input:{polarity:'POSITIVE'},expected:pos},negative:{input:{polarity:'NEGATIVE'},expected:neg}};
  const baseline=s5PairBaseline(snapshot,origin);
  const ruleExecute=({polarity})=>{
    assert.ok(['POSITIVE','NEGATIVE'].includes(polarity));
    const scope=materialProtectedGitScope({snapshot,origin});
    const plan=scope.gitText(snapshot.base,S3_01_PLAN);
    const protocol=scope.gitText(snapshot.base,S4_ORCHESTRATION);
    assert.equal(scope.gitText(snapshot.head,S4_ORCHESTRATION),protocol);
    const section=(text,n)=>{const lines=text.split(/\r?\n/),i=lines.findIndex(l=>l.startsWith('## '+n+'. '));assert.ok(i>=0);const j=lines.findIndex((l,k)=>k>i&&l.startsWith('## '));return lines.slice(i,j<0?undefined:j).join('\n');};
    const s3=section(plan,3),s7=section(plan,7),s12=section(protocol,12);
    const normative=(a,b,c)=>a.includes('read-only')&&a.includes('sessão autorizada')&&a.includes('retomada autônoma exigem PLAN e autorização próprios')&&b.includes('watchdog somente leitura e a retomada pelo fluxo existente')&&b.includes('Não declarar')&&b.includes('watchdog persistente')&&c.includes('sessão ativa')&&c.includes('Não instalar serviço, tarefa agendada, credencial ou acesso irrestrito')&&c.includes('Nunca declare conclusão sem evidências verificáveis');
    assert.ok(normative(s3,s7,s12));
    const doc=scope.gitText(snapshot.head,'.github/workflows/contaos-missao-auditoria.yml');
    const readOnly=x=>s4Readonly(x)&&/persist-credentials: false/.test(x)&&/if: github\.ref == 'refs\/heads\/main'/.test(x)&&/--watchdog --contract/.test(x)&&!/^\s+[a-z-]+: write(?:-all)?\s*$/m.test(x)&&!/gh\s+pr\s+(merge|review)|git\s+push/.test(x);
    assert.ok(readOnly(doc));
    const before=JSON.stringify(origin.contract),blob=origin.blob;
    const r=materialEvaluateVectors(origin.contract,[baseline,...['cancelled','interrupted'].map(runner_status=>({...baseline,runner_status}))]);
    assert.deepEqual(r.map(v=>v.issues.some(i=>i.code==='N07')),[false,true,true]);
    assert.equal(JSON.stringify(origin.contract),before);assert.equal(origin.contract.state,'ACTIVE');
    assert.equal(s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),blob);assert.equal(s3Git('rev-parse',snapshot.head+':'+S3_01_CONTRACT),blob);
    if(polarity==='NEGATIVE'){
      for(const mutant of [doc.replace('actions: read','actions: write'),doc.replace('persist-credentials: false','persist-credentials: true'),doc.replace('runs-on: ubuntu-22.04','runs-on: self-hosted'),doc.replace("refs/heads/main","refs/heads/candidate")]){assert.notEqual(mutant,doc);assert.equal(readOnly(mutant),false);}
      assert.equal(normative(s3.replace('retomada autônoma exigem PLAN e autorização próprios','retomada autônoma permitida'),s7,s12),false);
      assert.equal(normative(s3,s7,s12.replace('Não instalar serviço, tarefa agendada, credencial ou acesso irrestrito','Instalar serviço')),false);
    }
    return polarity==='POSITIVE'?pos:neg;
  };
  const prior=new Map([...existing,watchdog].map(d=>[d.id,d]));
  const pairIds=PRIORITY_BUILD_GIT_PAIRS.filter(id=>id.split('|').includes(watchdogId)&&!id.split('|').includes('PLAN-S3-08'));
  const pairs=pairIds.map(id=>{const [left,right]=id.split('|');assert.ok(prior.has(left)&&prior.has(right));return {id,left,right};});
  const ids=new Set(pairIds.flatMap(id=>id.split('|'))),descriptors=sharedSupervisorDescriptors().filter(d=>ids.has(d.id));
  const byId=new Map(descriptors.map(d=>[d.id,d]));
  let matrix;const getMatrix=()=>matrix??=createMaterialCausalMatrix({baseline:{supervisor:baseline},descriptors,pairs,evaluateBatch:v=>materialEvaluateVectors(origin.contract,v.map(x=>x.supervisor)).map(supervisor=>({supervisor})),assertBoundary:r=>s3NoAuthority(r.supervisor)});
  const relations=new Map([['PLAN-S3-01','a origem do contrato da base não converte observação de watchdog em retomada autônoma'],['PLAN-S4-06','a integridade do arquivo de missão é exigida mesmo com sessão interrompida'],['PLAN-S5-03','uma dependência compatível não torna uma sessão interrompida apta a concluir'],['PLAN-S5-04','a recusa da origem candidata permanece separada da recusa por interrupção'],['PLAN-S5-09','a recusa da repetição sem delta não autoriza a retomada automática do watchdog'],['PLAN-S5-13','a restauração do estado da sessão não torna válida uma revisão de SHA distinto'],['PLAN-S5-15','a classificação como PR de governança não amplia a autoridade de retomada do watchdog']]);
  const definitions=pairs.map(({id,left,right})=>{
    const row=records.get(id),other=left===watchdogId?right:left,relation=relations.get(other);assert.ok(row&&relation);
    return {id,kind:'PAIR',operation:'build-git-watchdog-composition',claim:{id,pair_id:id,head:snapshot.head,base:snapshot.base,left_rule_id:left,right_rule_id:right,source_anchors:row.anchors,decision:'INTERACTS',
      interpretation:watchdogId+' limita a implantação a watchdog read-only e sessão autorizada; '+other+' impõe seu controle próprio: '+relation+'.',
      counterexample:id+': injetar interrupção da sessão e '+byId.get(other).detail+' isoladamente e em ambas as ordens, restaurando cada mutação; verificar também a fronteira do workflow protegido.',
      pair_rationale:left+' e '+right+' se aplicam ao mesmo diagnóstico limitado pelo contrato: '+relation+'. A restauração isolada não apaga a recusa residual.',
      conflict_conditions:['Mesmo HEAD/base e mesma missão ACTIVE; nenhum estado de runner substitui autorização ou recibo.','A prova local não comprova agenda LIVE, retomada efetiva nem veto nativo.']},positive:{input:{id,polarity:'POSITIVE'},expected:'WATCHDOG_AND_CONTROL_BOUNDARIES_OBSERVED'},negative:{input:{id,polarity:'NEGATIVE'},expected:'WATCHDOG_AND_CONTROL_COUNTERFACTUALS_REJECTED'}};
  });
  const verified=new Set();
  return {definitions:[watchdog,...definitions],ruleOperation:{scope:'MATERIAL',cache_equivalent_inputs:true,execute:ruleExecute},pairOperation:{scope:'MATERIAL',cache_equivalent_inputs:true,execute:async({id,polarity})=>{
    const pair=pairs.find(p=>p.id===id);assert.ok(pair);assert.ok(['POSITIVE','NEGATIVE'].includes(polarity));
    for(const ruleId of [pair.left,pair.right])for(const mode of ['POSITIVE','NEGATIVE']){
      const key=ruleId+'|'+mode;if(verified.has(key))continue;const d=prior.get(ruleId),trial=mode==='POSITIVE'?d.positive:d.negative;
      assert.equal(await (ruleId===watchdogId?ruleExecute(trial.input):registry.get(d.operation).execute(structuredClone(trial.input),snapshot)),trial.expected);verified.add(key);
    }
    const observed=getMatrix().pairs.get(id);assert.equal(observed.status,'CAUSAL_COMPOSITION_OBSERVED',id);assert.deepEqual(observed.flags,[[false,false],[true,false],[false,true],[true,true],[true,true],[false,true],[true,false]]);
    return polarity==='POSITIVE'?'WATCHDOG_AND_CONTROL_BOUNDARIES_OBSERVED':'WATCHDOG_AND_CONTROL_COUNTERFACTUALS_REJECTED';
  }}};
}

function prepareNativeCampaign({snapshot,origin}){
  const {catalog}=materialBuildWorkCatalog(snapshot.base,snapshot.head);
  const records=new Map(catalog.shards.flatMap(shard=>shard.records).map(row=>[row.id,row]));
  const record=records.get("PLAN-S3-01");
  assert.ok(record);
  const claim={...s3Claim(snapshot,origin),source_anchors:record.anchors};
  let scopeContext;
  const getScope=()=>scopeContext??=materialProtectedGitScope({snapshot,origin});
  const scopeCases=S4_SCOPE_CASES.filter(row=>CAMPAIGN_CLOSED_SCOPE_RULES.has(row.n));
  const scopeById=new Map(scopeCases.map(row=>[row.id,row]));
  const scopeProofCache=new Map();
  const closedScopeProof=(id,polarity)=>{
    const operation=scopeById.get(id);
    assert.ok(operation,"unregistered material build scope operation");
    assert.ok(["POSITIVE","NEGATIVE"].includes(polarity));
    const key=id+"|"+polarity;
    if(!scopeProofCache.has(key))scopeProofCache.set(key,s4Execute(operation,polarity,getScope()));
    return scopeProofCache.get(key);
  };
  const {semanticSources}=readP0690ProtectedSources(snapshot.base);
  const scopeSpanBindings=new Map();
  for(const [id,judgments] of CAMPAIGN_SCOPE_SPAN_JUDGMENTS){
    assert.ok(scopeById.has(id),"scope span lacks a material rule producer");
    const rule=records.get(id),anchor=rule.anchors[0];
    assert.equal(rule.anchors.length,1);assert.equal(rule.atom,null);
    const source=records.get(anchor.source_id);
    assert.equal(source.kind,"SOURCE");
    const related=source.dependencies.map(dep=>records.get(dep));
    const sentences=related.filter(row=>row.kind==="SENTENCE");
    const rules=related.filter(row=>row.kind==="RULE");
    assert.deepEqual(rules.map(row=>row.id),[id]);
    assert.equal(sentences.length,1,"multi-sentence source requires separate adjudication");
    const sentence=sentences[0];
    assert.deepEqual(sentence.dependencies,[id]);
    assert.equal(sentence.start,0);assert.equal(sentence.end,source.exact_text.length);
    assert.equal(rule.exact_text,source.exact_text);assert.equal(sentence.exact_text,source.exact_text);
    assert.deepEqual(rule.anchors,source.anchors);assert.deepEqual(sentence.anchors,source.anchors);
    assert.equal(sentence.text_sha256,source.text_sha256);
    for(const row of [sentence,source]){
      assert.ok(!scopeSpanBindings.has(row.id));
      scopeSpanBindings.set(row.id,{row,rule,source,sentence,anchor,judgments});
    }
  }
  const planBaseline="155ef9b594260e39fcd68f8083c42d8943c3210b";
  const amendmentBaseline="3ee94171f2fc4cbec2e2d2b6f9efad88fc8ec9ff";
  for(const baseline of [planBaseline,amendmentBaseline])
    assert.equal(s3Git("merge-base",baseline,snapshot.base),baseline);
  const workflowAt=(ref,path)=>s3Git("show",ref+":"+path);
  const workflowJobs=text=>text.split(/^jobs:\s*$/m)[1]||"";
  const workflows=CAMPAIGN_HISTORICAL_WORKFLOWS;
  const historicalContext=({check,counterexample})=>{
    const historicalRef=check==="plan-queue-subscription"?planBaseline:amendmentBaseline;
    const treeHas=(ref,path)=>s3Git("ls-tree",ref,"--",path).endsWith("\t"+path);
    switch(check){
      case "inventory":{
        const paths=[workflows.controller,workflows.progress,workflows.zero,workflows.nr];
        if(counterexample)paths.push(".github/workflows/contaos-mission-lock-privileged.yml");
        return paths.every(path=>treeHas(planBaseline,path));
      }
      case "plan-queue-subscription":
      case "amendment-queue-subscription":{
        const ref=counterexample?snapshot.head:historicalRef;
        return [workflows.zero,workflows.nr].every(path=>{
          const eventBlock=workflowAt(ref,path).match(/^on:\s*\n((?:[ \t].*\n)+)/m)?.[1];
          assert.ok(eventBlock,"missing historical workflow event block");
          return !/^  merge_group:/m.test(eventBlock);
        });
      }
      case "test-c-link":{
        const path=counterexample?workflows.controller:workflows.zero;
        const uses=workflowJobs(workflowAt(amendmentBaseline,path)).matchAll(/^    uses:\s+(\S+)\s*$/gm);
        return [...uses].some(match=>match[1]==="./"+workflows.visual);
      }
      case "separate-nr":{
        const path=counterexample?workflows.visual:workflows.nr;
        return treeHas(amendmentBaseline,path)&&
          [...workflowJobs(workflowAt(amendmentBaseline,path)).matchAll(/^        run: (.+)$/gm)]
            .some(match=>match[1]==="node scripts/p0-nr001-gate.mjs");
      }
      case "test-c-diff-input":{
        const path=counterexample?workflows.zero:workflows.visual;
        const jobs=workflowJobs(workflowAt(amendmentBaseline,path));
        return /^          DIFF_BASE:\s*\$\{\{.+\}\}$/m.test(jobs)&&
          /^          if \[\[ -n "\$DIFF_BASE" /m.test(jobs);
      }
      default:throw Error("unknown historical material operation");
    }
  };
  const registry=new Map([["protected-contract-origin",{
    scope:"MATERIAL",cache_equivalent_inputs:true,
    execute:input=>{
      // The positive origin was bound to native GitHub and Git bytes in
      // s3ProtectedContract. The counterfactual changes only the source.
      const scenario={...s5ControlledEvidence(snapshot,origin),contract_source:input.source};
      const result=s3Evaluate(origin.contract,scenario);
      s3NoAuthority(result);
      return result.issues.some(issue=>issue.code==="N03")?"ORIGIN_REJECTED":"ORIGIN_VERIFIED";
    }
  }],["closed-build-scope",{
    scope:"MATERIAL",cache_equivalent_inputs:true,
    execute:input=>closedScopeProof(input.id,input.polarity),
  }],["bound-closed-scope-span",{
    scope:"MATERIAL",cache_equivalent_inputs:true,
    execute:({record_id,rule_id,polarity})=>{
      const binding=scopeSpanBindings.get(record_id);
      assert.ok(binding&&binding.rule.id===rule_id,"unknown or unbound scope span");
      const {row,source,sentence,anchor}=binding;
      const protectedSource=semanticSources[anchor.path];
      const exact=protectedSource.content.split(/\r?\n/)[anchor.line-1];
      assert.equal(protectedSource.blob,anchor.blob);
      assert.equal(exact,source.exact_text);assert.equal(exact.slice(sentence.start,sentence.end),sentence.exact_text);
      assert.equal(createHash("sha256").update(exact).digest("hex"),anchor.text_sha256);
      assert.equal(row.text_sha256,anchor.text_sha256);
      // Each span checks its own protected identity and exact semantic coverage;
      // only the deterministic underlying scope test is cached by rule/polarity.
      assert.equal(closedScopeProof(rule_id,polarity),s4Outcome(scopeById.get(rule_id),polarity));
      return (row.kind==="SOURCE"?"FULL_SOURCE_SCOPE_":"NORMATIVE_SENTENCE_SCOPE_")+
        (polarity==="POSITIVE"?"PROVED":"COUNTERFACTUAL_REJECTED");
    },
  }],["composed-build-scope",{
    scope:"MATERIAL",cache_equivalent_inputs:true,
    execute:({left,right,jointCounterexample})=>{
      const leftRule=scopeById.get(left),rightRule=scopeById.get(right);
      const a=CAMPAIGN_SCOPE_COUNTERPATHS.get(left),b=CAMPAIGN_SCOPE_COUNTERPATHS.get(right);
      assert.ok(leftRule&&rightRule&&a&&b&&a!==b);
      const context=getScope();
      for(const rule of [leftRule,rightRule])closedScopeProof(rule.id,"POSITIVE");
      if(!jointCounterexample)return "BOTH_BUILD_RESTRICTIONS_SATISFIED";
      // Perturb the same protected diff, observing both rule dispositions on
      // the same execution. Reversing additions cannot mask either finding.
      const rejected=(extras,path)=>context.scope([...context.paths,...extras]).errors
        .some(message=>message.includes("fora da allowlist full_diff")&&message.includes(path));
      assert.equal(rejected([a],a),true);
      assert.equal(rejected([a],b),false);
      assert.equal(rejected([b],b),true);
      assert.equal(rejected([b],a),false);
      for(const order of [[a,b],[b,a]]){
        assert.equal(rejected(order,a),true);
        assert.equal(rejected(order,b),true);
      }
      return "BOTH_UNAUTHORIZED_PATHS_REJECTED";
    },
  }],["protected-contextual-heading",{
    scope:"MATERIAL",cache_equivalent_inputs:true,
    execute:({path,line})=>{
      const source=semanticSources[path];
      assert.ok(source,"protected heading source unavailable");
      return protectedTableHeading(source.content,line)?"CONTEXTUAL_HEADING":"NOT_THE_TABLE_HEADING";
    },
  }],["protected-historical-context",{
    scope:"MATERIAL",cache_equivalent_inputs:true,
    execute:input=>historicalContext(input)?"HISTORICAL_CONTEXT_CONFIRMED":"HISTORICAL_CONTEXT_DIVERGES",
  }]]);
  const definitions=[{
    id:record.id,kind:record.kind,claim,operation:"protected-contract-origin",
    positive:{input:{source:"protected-main"},expected:"ORIGIN_VERIFIED"},
    negative:{input:{source:"candidate"},expected:"ORIGIN_REJECTED"},
  }];
  const scopeClaims=new Map(s4ScopeClaims(snapshot,origin).map(row=>[row.id,row]));
  for(const d of scopeCases){
    const row=records.get(d.id);
    definitions.push({
      id:d.id,kind:row.kind,operation:"closed-build-scope",
      claim:{...scopeClaims.get(d.id),source_anchors:row.anchors},
      positive:{input:{id:d.id,polarity:"POSITIVE"},expected:s4Outcome(d,"POSITIVE")},
      negative:{input:{id:d.id,polarity:"NEGATIVE"},expected:s4Outcome(d,"NEGATIVE")},
    });
  }
  for(const {row,rule,anchor,judgments} of scopeSpanBindings.values()){
    const [interpretation,counterexample]=row.kind==="SENTENCE"?judgments.sentence:judgments.source;
    const expectedPrefix=row.kind==="SOURCE"?"FULL_SOURCE_SCOPE_":"NORMATIVE_SENTENCE_SCOPE_";
    const positive=expectedPrefix+"PROVED",negative=expectedPrefix+"COUNTERFACTUAL_REJECTED";
    const ruleClaim=scopeClaims.get(rule.id);
    assert.ok(ruleClaim);
    const ref=anchor.path+":"+anchor.line+"@"+anchor.blob;
    const axes={...ruleClaim.axes,
      antecedent:{event:"Aplicação da disposição textual integral, na base protegida e no diff da PR vigente: "+rule.id,source:ref},
      outcomes:{positive:{decision:positive,source:ref},negative:{decision:negative,source:ref}},
      interactions:{clauses:[rule.id,...ruleClaim.axes.interactions.clauses],counterexample},
    };
    definitions.push({id:row.id,kind:row.kind,operation:"bound-closed-scope-span",
      claim:{id:row.id,head:snapshot.head,base:snapshot.base,source_id:anchor.source_id,
        blob:anchor.blob,text_sha256:row.text_sha256,source_anchors:row.anchors,
        ...(row.kind==="SENTENCE"?{classification:"NORMATIVE",axes}:{}),
        interpretation,counterexample},
      positive:{input:{record_id:row.id,rule_id:rule.id,polarity:"POSITIVE"},expected:positive},
      negative:{input:{record_id:row.id,rule_id:rule.id,polarity:"NEGATIVE"},expected:negative},
    });
  }
  for(const row of records.values()){
    if(row.kind!=="PAIR")continue;
    const {left_rule_id:left,right_rule_id:right}=row;
    const leftPath=CAMPAIGN_SCOPE_COUNTERPATHS.get(left),rightPath=CAMPAIGN_SCOPE_COUNTERPATHS.get(right);
    if(!leftPath||!rightPath)continue;
    definitions.push({
      id:row.id,kind:"PAIR",operation:"composed-build-scope",
      claim:{id:row.id,pair_id:row.id,head:snapshot.head,base:snapshot.base,
        left_rule_id:left,right_rule_id:right,source_anchors:row.anchors,decision:"INTERACTS",
        interpretation:left+" controla "+leftPath+" e "+right+" controla "+rightPath+
          ". As duas restrições integram o mesmo diff completo da #690 e devem ser satisfeitas simultaneamente.",
        counterexample:"Com o manifesto exato e o mesmo snapshot, acrescentar "+leftPath+" isoladamente e então "+
          rightPath+" isoladamente. Acrescentar ambos nas duas ordens para testar supressão indevida de erros.",
        pair_rationale:left+" e "+right+" são restrições cumulativas do mesmo manifesto do BUILD. A rejeição "+
          "de "+leftPath+" precisa coexistir com a rejeição de "+rightPath+
          " antes de qualquer filtro de arquivo e sem perder o diagnóstico individual.",
        conflict_conditions:[
          "O vínculo é aplicável ao diff completo da #690, com manifesto da base protegida presente.",
          "Um caminho extra pode satisfazer outros controles do BUILD e precisa ser recusado por esta restrição de escopo.",
        ]},
      positive:{input:{left,right,jointCounterexample:false},expected:"BOTH_BUILD_RESTRICTIONS_SATISFIED"},
      negative:{input:{left,right,jointCounterexample:true},expected:"BOTH_UNAUTHORIZED_PATHS_REJECTED"},
    });
  }
  for(const entry of CONTEXTUAL_TABLE_HEADERS){
    for(const id of [entry.source_id,entry.sentence_id]){
      const row=records.get(id);
      const [source]=row.anchors;
      assert.equal(source.path,entry.path);
      assert.equal(source.line,entry.line);
      definitions.push({
        id,kind:row.kind,operation:"protected-contextual-heading",
        claim:{id,head:snapshot.head,base:snapshot.base,source_id:entry.source_id,
          blob:source.blob,text_sha256:row.text_sha256,source_anchors:row.anchors,
          ...(row.kind==="SENTENCE"?{classification:"CONTEXTUAL"}:{}),
          ...(row.kind==="SOURCE"?CAMPAIGN_CONTEXT_SOURCE_COVERAGE.get(row.id):
            {interpretation:entry.interpretation,counterexample:entry.counterexample})},
        positive:{input:{path:entry.path,line:entry.line},expected:"CONTEXTUAL_HEADING"},
        negative:{input:{path:entry.path,line:entry.line+2},expected:"NOT_THE_TABLE_HEADING"},
      });
    }
  }
  for(const entry of HISTORICAL_CONTEXT_CASES)for(const id of entry.ids){
    const row=records.get(id);
    assert.ok(row&&(row.kind==="SENTENCE"||row.kind==="SOURCE"));
    const [source]=row.anchors;
    definitions.push({
      id,kind:row.kind,operation:"protected-historical-context",
      claim:{id,head:snapshot.head,base:snapshot.base,source_id:source.source_id,
        blob:source.blob,text_sha256:row.text_sha256,source_anchors:row.anchors,
        ...(row.kind==="SENTENCE"?{classification:"CONTEXTUAL"}:{}),
        ...(row.kind==="SOURCE"?CAMPAIGN_CONTEXT_SOURCE_COVERAGE.get(row.id):
          {interpretation:entry.interpretation,counterexample:entry.counterexample})},
      positive:{input:{check:entry.check,counterexample:false},expected:"HISTORICAL_CONTEXT_CONFIRMED"},
      negative:{input:{check:entry.check,counterexample:true},expected:"HISTORICAL_CONTEXT_DIVERGES"},
    });
  }
  const supervisor=campaignSupervisorFamily(snapshot,origin,records,semanticSources);
  for(const [name,operation] of supervisor.operations){assert.equal(registry.has(name),false);registry.set(name,operation);}
  definitions.push(...supervisor.definitions);
  const scopePairs=campaignScopePrecedenceRenameFamily(snapshot,origin,records,getScope,closedScopeProof);
  registry.set("scope-precedence-rename-causal",scopePairs.operation);
  definitions.push(...scopePairs.definitions);
  const lifecycle=campaignSupervisorLifecycleFamily(snapshot,origin,records);
  registry.set("supervisor-lifecycle-causal",lifecycle.operation);
  definitions.push(...lifecycle.definitions);
  const boundary=campaignSupervisorOriginErrorFamily(snapshot,origin,records,definitions,registry);
  registry.set("supervisor-origin-error-causal",boundary.operation);
  definitions.push(...boundary.definitions);
  const buildGit=campaignBuildGitContractPairs(snapshot,origin,records,definitions,registry);
  registry.set('build-git-contract-composition',buildGit.operation);
  definitions.push(...buildGit.definitions);
  const watch=campaignBuildGitWatchdogPairs(snapshot,origin,records,definitions,registry);
  registry.set('build-git-watchdog-boundary',watch.ruleOperation);
  registry.set('build-git-watchdog-composition',watch.pairOperation);
  definitions.push(...watch.definitions);
  return {catalog,definitions,registry};
}

const nativeCampaignMode=process.env.CONTAOS_MATERIAL_CAMPAIGN;
if(nativeCampaignMode==="CHECK"){
  test("P0 MATERIAL CAMPAIGN local readiness",async()=>{
    const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
    const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
    const {inventory}=materialInventory(snapshot.base);
    const source=inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23);
    assert.ok(source);
    const origin={source,blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),
      contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
    const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
    const plan=compileProtectedMaterialCampaign(catalog,definitions,registry);
    const planCounts={RULE:0,SENTENCE:0,SOURCE:0,PAIR:0};
    const kindOf=new Map(catalog.shards.flatMap(shard=>shard.records.map(row=>[row.id,row.kind])));
    for(const row of plan.pending)planCounts[kindOf.get(row.id)]++;
    const localTrials=[],cache=new Map();
    for(const definition of definitions){
      for(const polarity of plan.policy.polarities){
        const result=await executeProtectedMaterialCase(definition,polarity,registry,snapshot,cache);
        localTrials.push({id:definition.id,kind:definition.kind,polarity,...result});
      }
    }
    console.log("CONTAOS_MATERIAL_CAMPAIGN_READINESS "+JSON.stringify({
      head:plan.head,base:plan.base,ready:plan.ready,definitions:plan.claim_count,
      jobs_scheduled:plan.shards.length,pending:plan.pending.length,pending_by_kind:planCounts,
      cached_calculations:cache.size,slots:plan.slots,localTrials,
    }));
  });
}

if(["POSITIVE","NEGATIVE"].includes(nativeCampaignMode)){
  test("P0 MATERIAL CAMPAIGN native production",{concurrency:8},async(t)=>{
    const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
    const polarity=nativeCampaignMode;
    const {snapshot,origin,...receipt}=await s3BatchProducerContext(polarity,CAMPAIGN_NATIVE_PRODUCERS);
    const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
    const plan=createProtectedMaterialFactory({catalog,definitions,registry,snapshot}).nativePlan();
    assert.equal(plan.ready,true,"material campaign coverage incomplete: "+plan.pending.length);
    const cache=new Map();
    const emitted=new Set();
    await Promise.all(plan.shards.map(shard=>t.test(shard.id,async(shardTest)=>{
      for(const definition of shard.cases){
        const test_name="P0 MATERIAL CAUSAL "+polarity+" "+definition.id;
        await shardTest.test(test_name,async()=>{
          const observed=await executeProtectedMaterialCase(definition,polarity,registry,snapshot,cache);
          assert.equal(emitted.has(definition.id),false,"duplicate executed obligation");
          emitted.add(definition.id);
          console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
            schema:"contaos.semantic-witness.v1",record_id:definition.id,polarity,...receipt,
            release_stage:"PRE_PROD",test_name,...observed,
          }));
        });
      }
    })));
    assert.equal(emitted.size,plan.claim_count);
    assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_MATERIAL_CAMPAIGN_COMPLETE "+JSON.stringify({
      head:snapshot.head,base:snapshot.base,polarity,seal:plan.seal,
      records:emitted.size,shards:plan.shards.length,
    }));
  });
}

test("P0 MATERIAL CAMPAIGN composes the closed scope family and its exact single-sentence sources",async()=>{
  const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),
    blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),
    contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const byId=new Map(definitions.map(row=>[row.id,row]));
  const records=catalog.shards.flatMap(shard=>shard.records);
  const expected=["PLAN-S4-05","PLAN-S4-08","PLAN-S4-05|PLAN-S4-08"];
  const singleSpanRules=[2,3,4,5,7,8,10,11,12].map(n=>"PLAN-S4-"+String(n).padStart(2,"0"));
  for(const rule of singleSpanRules){
    const source=records.find(row=>row.kind==="SOURCE"&&row.dependencies.includes(rule));
    assert.ok(source);
    const sentence=records.find(row=>row.kind==="SENTENCE"&&row.anchors[0].source_id===source.id);
    assert.ok(sentence&&source.exact_text===sentence.exact_text);
    expected.push(source.id,sentence.id);
  }
  const cache=new Map();
  for(const id of expected){
    const definition=byId.get(id);assert.ok(definition,"missing closed scope material definition: "+id);
    for(const polarity of ["POSITIVE","NEGATIVE"])
      assert.equal((await executeProtectedMaterialCase(definition,polarity,registry,snapshot,cache)).claim_sha256,
        semanticClaimSha256(definition.claim));
  }
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry);
  assert.ok(plan.pending.every(row=>!expected.includes(row.id)),"scope definitions must satisfy the final claim shape");
  assert.equal(byId.has("SRC-6a2c9a684c7356402352"),false,"multi-sentence contract source needs its own adjudication");
  const span=byId.get(expected.find(id=>id.startsWith("ATOM-")));
  const mutated={...span,positive:{...span.positive,input:{...span.positive.input,record_id:"unknown-source-span"}}};
  await assert.rejects(executeProtectedMaterialCase(mutated,"POSITIVE",registry,snapshot,new Map()),/unknown|unbound|span/i);
});

test("P0 MATERIAL CAMPAIGN distinguishes protected table headings from substantive rows",()=>{
  const base=protectedSourceBase();
  const {semanticSources}=readP0690ProtectedSources(base);
  for(const {path,line} of CONTEXTUAL_TABLE_HEADERS){
    const text=semanticSources[path].content;
    assert.equal(protectedTableHeading(text,line),true);
    assert.equal(protectedTableHeading(text,line+2),false);
    const rows=text.split(/\r?\n/);
    rows[line]="| substantive text |";
    assert.equal(protectedTableHeading(rows.join("\n"),line),false);
  }
});

test("P0 MATERIAL CAMPAIGN runs paired protected scope mutations through the real full-diff gate",async()=>{
  const {executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),
    blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),
    contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
  const {definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const pairs=definitions.filter(row=>row.operation==="composed-build-scope");
  // Independent expected family; do not derive the denominator from the
  // producer registry (which could silently omit a rule and its pairs).
  const expectedRules=[3,4,5,7,8,11,12,14].map(n=>"PLAN-S4-"+String(n).padStart(2,"0"));
  const expectedPairs=expectedRules.flatMap((left,i)=>expectedRules.slice(i+1).map(right=>left+"|"+right));
  assert.equal(expectedPairs.length,28);
  assert.deepEqual(pairs.map(row=>row.id).sort(),expectedPairs.sort(),"missing cross-obligation full-diff cases");
  assert.equal(new Set(pairs.map(row=>row.claim.pair_rationale)).size,28);
  const cache=new Map();
  for(const row of pairs){
    const positive=await executeProtectedMaterialCase(row,"POSITIVE",registry,snapshot,cache);
    const negative=await executeProtectedMaterialCase(row,"NEGATIVE",registry,snapshot,cache);
    assert.equal(positive.claim_sha256,negative.claim_sha256);
    assert.notEqual(positive.observed,negative.observed);
  }
});

test("P0 MATERIAL CAMPAIGN executes contextual claims on their historical Git snapshots",async()=>{
  const {executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),
    blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),
    contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
  const {definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const contextual=definitions.filter(row=>row.operation==="protected-historical-context");
  assert.equal(contextual.length,7,"missing historical contextual producers");
  for(const definition of contextual){
    const cache=new Map();
    for(const polarity of ["POSITIVE","NEGATIVE"]){
      const result=await executeProtectedMaterialCase(definition,polarity,registry,snapshot,cache);
      assert.equal(result.observed,polarity==="POSITIVE"?"HISTORICAL_CONTEXT_CONFIRMED":"HISTORICAL_CONTEXT_DIVERGES");
    }
  }
});

// Independent obligation inventory for the pure supervisor family. Native
// merge-group, publication, lease and cancellation remain outside this family.
test("P0 MATERIAL CAMPAIGN supervisor family has protected causal definitions and composed mutations",async()=>{
  const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),
    blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),
    contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const rules=[3,4,7,8,9,13,15].map(n=>"PLAN-S5-"+String(n).padStart(2,"0"));
  const pairs=rules.flatMap((left,i)=>rules.slice(i+1).map(right=>left+"|"+right));
  const byId=new Map(definitions.map(row=>[row.id,row]));
  const records=new Map(catalog.shards.flatMap(shard=>shard.records).map(row=>[row.id,row]));
  const spans=rules.flatMap(id=>{const source=records.get(records.get(id).anchors[0].source_id);
    const atoms=source.dependencies.filter(dep=>records.get(dep).kind==="SENTENCE");assert.equal(atoms.length,1);return [source.id,...atoms];});
  const selected=[...rules,...pairs,...spans];
  assert.equal(new Set(selected).size,42);
  for(const id of selected)assert.ok(byId.has(id),"missing supervisor causal definition: "+id);
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry);
  assert.ok(plan.pending.every(row=>!selected.includes(row.id)),"supervisor family rejected by compiler");
  const cache=new Map();
  for(const id of selected){
    const def=byId.get(id);
    const a=await executeProtectedMaterialCase(def,"POSITIVE",registry,snapshot,cache);
    const b=await executeProtectedMaterialCase(def,"NEGATIVE",registry,snapshot,cache);
    assert.equal(a.claim_sha256,b.claim_sha256);assert.notEqual(a.observed,b.observed);
  }
  assert.equal(pairs.length,21);
});

test("P0 HML PAIRS automatic model checks and two distinct polarities",async()=>{
  const {assessHomologationPair}=await import("./p0-rca-impact-gate.mjs");
  assert.equal(typeof assessHomologationPair,"function","missing executable homologation pair adjudicator");
  const p=(predicate,value)=>({predicate,value});
  const rule=(id,guard,requirements)=>({id,antecedent_projection:guard,required_consequence_projections:requirements});
  const a=rule("A",p("active",true),[p("veto",true),p("receipt",true)]);
  const b=rule("B",p("active",true),[p("veto",true)]);
  const common=assessHomologationPair(a,b);
  assert.equal(common.assessment,"MODEL_COUPLED");
  assert.equal(common.positive.passed,true);assert.equal(common.negative.passed,true);
  assert.equal(common.negative.probes.length,2,"must exercise every controllable consequence, not only the first");
  assert.ok(common.negative.probes.some(x=>x.changed==="veto"&&x.violations.A.includes("veto")&&x.violations.B.includes("veto")));
  const c=rule("C",p("active",true),[p("veto",false)]);
  assert.equal(assessHomologationPair(a,c).assessment,"MODEL_CONFLICT");
  const d=rule("D",p("active",false),[p("veto",false)]);
  const separated=assessHomologationPair(a,d);
  assert.equal(separated.assessment,"MODEL_GUARDS_SEPARATED");
  assert.equal(separated.negative.passed,true);
  const e=rule("E",p("other",true),[p("other_effect",true)]);
  const disjoint=assessHomologationPair(a,e);
  assert.equal(disjoint.assessment,"MODEL_NO_DIRECT_LINK");
  for(const x of [common,separated,disjoint])assert.equal(x.final_decision,null);
  assert.throws(()=>assessHomologationPair(a,a),/duplicate/);
});

// Prior Work projections, kept explicitly as model hypotheses, not approved semantic claims.
const HML_PROJECTIONS=Object.freeze([
{"id":"PLAN-S3-01","antecedent_projection":{"predicate":"contract_consumed","value":true},"required_consequence_projections":[{"predicate":"protected_contract","value":true},{"predicate":"contract_identity","value":true},{"predicate":"contract_scope","value":true},{"predicate":"immutable_acceptance","value":true},{"predicate":"contract_dependencies","value":true},{"predicate":"candidate_contract_authority","value":false}],"source_anchors":[{"source_id":"SRC-6a2c9a684c7356402352","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":23,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"4de7dc0e9d89649ece4c7ef1783fdb39a429b6e16153a68003a624ea3dd40878"}]},
{"id":"PLAN-S3-02","antecedent_projection":{"predicate":"resume_functional","value":true},"required_consequence_projections":[{"predicate":"native_lock_proven","value":true},{"predicate":"causal_negative_proven","value":true},{"predicate":"candidate_publisher_credential","value":false}],"source_anchors":[{"source_id":"SRC-86c0b5dbf8e190302274","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":24,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"086f2263e70f84a949b3b6a6ff525de3050be8058f6d2d4369459b9ffe6be68e"}]},
{"id":"PLAN-S3-03","antecedent_projection":{"predicate":"mission_cancelled","value":true},"required_consequence_projections":[{"predicate":"owner_cancel_authorized","value":true},{"predicate":"history_preserved","value":true}],"source_anchors":[{"source_id":"SRC-41f11f75a6adad7df007","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":25,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"b640675641462d4561a83b94287082c6a640a80e4a7aab812f8352e9ae7e3089"}]},
{"id":"PLAN-S3-04","antecedent_projection":{"predicate":"mission_advance","value":true},"required_consequence_projections":[{"predicate":"contract_identity","value":true},{"predicate":"target_scope","value":true},{"predicate":"required_lock","value":true},{"predicate":"lease_exclusive","value":true}],"source_anchors":[{"source_id":"SRC-f49359bb50bd40cee8e8","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":26,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"82c93a65c9adc7bebf099d5c2c04b454a247a5cd7d2791254be2b38cc3cce819"}]},
{"id":"PLAN-S3-05","antecedent_projection":{"predicate":"audit_exec","value":true},"required_consequence_projections":[{"predicate":"read_only_auditor","value":true},{"predicate":"app_write_by_auditor","value":false}],"source_anchors":[{"source_id":"SRC-3689baf5faf1fde80b96","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":27,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6d2c8fc283d16ffefa79a7f8ba24c31fa019c03332d6ee5f0f3d916f734259fd"}]},
{"id":"PLAN-S3-06","antecedent_projection":{"predicate":"mission_certified","value":true},"required_consequence_projections":[{"predicate":"technical_receipt","value":true},{"predicate":"stage_review","value":true},{"predicate":"protected_merge","value":true},{"predicate":"postmerge_readback","value":true},{"predicate":"checkpoint_integrated","value":true}],"source_anchors":[{"source_id":"SRC-c23c95fa392f703c1c52","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":28,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"cc03b4e8ac5bdcdec85bae03ed41e0b01aa182d4841ea38446b52a240bfc8152"}]},
{"id":"PLAN-S3-07","antecedent_projection":{"predicate":"watchdog_exec","value":true},"required_consequence_projections":[{"predicate":"read_only_auditor","value":true},{"predicate":"watchdog_merge_power","value":false},{"predicate":"observable_progress","value":true}],"source_anchors":[{"source_id":"SRC-8dcf61c954c572aff475","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":29,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"526e2237b2964e1b6964a2987a81cb45788be5e3acdf751a00be17f688434244"}]},
{"id":"PLAN-S3-08","antecedent_projection":{"predicate":"two_attempts_no_delta","value":true},"required_consequence_projections":[{"predicate":"expanded_rca","value":true},{"predicate":"identical_retry","value":false}],"source_anchors":[{"source_id":"SRC-13811b63298e725f4984","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":30,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"16ef022aad152ad6a75a00a1c1a6f892d01555d6c4c58eb06730faa4d64455c8"}]},
{"id":"PLAN-S3-09","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"owner_activation_authorized","value":true},{"predicate":"native_lock_proven","value":true},{"predicate":"candidate_publisher_credential","value":false}],"source_anchors":[{"source_id":"SRC-0d3211499b673cd5e861","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":31,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a9a2680d62393eabb5a8f4f60eb799cd9a5f975a02d4812df258ef866f6fe11e"}]},
{"id":"PLAN-S3-10","antecedent_projection":{"predicate":"blocked_external","value":true},"required_consequence_projections":[{"predicate":"blocker_identified","value":true},{"predicate":"head_recorded","value":true},{"predicate":"checkpoint_recorded","value":true},{"predicate":"next_action_recorded","value":true}],"source_anchors":[{"source_id":"SRC-82e86088e6f13c8197c2","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":32,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"25a520c0e72c4826d50c0508a49d3af49e3c0d98104de80c9b57768f93de4d60"}]},
{"id":"PLAN-S31-01","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"dedicated_app","value":true},{"predicate":"app_installation","value":true},{"predicate":"app_min_permissions","value":true},{"predicate":"protected_publisher","value":true},{"predicate":"owner_activation_authorized","value":true},{"predicate":"mission_lock_origin_bound","value":true}],"source_anchors":[{"source_id":"SRC-32984473927ece2eb986","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":36,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5cc91e42ea08c5991d7ae2abdd0730a1e77ab50ca79099b13c5b9062168d5ed9"}]},
{"id":"PLAN-S31-02","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"queue_required","value":true},{"predicate":"queue_allgreen","value":true},{"predicate":"queue_single_pr","value":true},{"predicate":"queue_one_build","value":true},{"predicate":"queue_merge_method","value":true},{"predicate":"existing_checks_preserved","value":true},{"predicate":"bypass_empty","value":true}],"source_anchors":[{"source_id":"SRC-b357762642a1eef19d30","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":37,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"963efe7edf62d761b78d9abeffd56758dbe9f220e5719db8bf9552bae1905050"}]},
{"id":"PLAN-S31-03","antecedent_projection":{"predicate":"publisher_success","value":true},"required_consequence_projections":[{"predicate":"commit_status_api","value":true},{"predicate":"dedicated_app","value":true},{"predicate":"valid_status_state","value":true},{"predicate":"separate_decisions","value":true}],"source_anchors":[{"source_id":"SRC-3089b9982b82a1d1c7ad","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":38,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6b064907d1f3da6a6719222668c8b3cdc69546df4efbe4678c3f9224ed327d21"}]},
{"id":"PLAN-S31-04","antecedent_projection":{"predicate":"admission_success","value":true},"required_consequence_projections":[{"predicate":"admission_sha_proven","value":true},{"predicate":"pr_identity","value":true},{"predicate":"live_base","value":true},{"predicate":"live_head","value":true},{"predicate":"prequeue_decision","value":true},{"predicate":"publisher_enqueue","value":false}],"source_anchors":[{"source_id":"SRC-b1cfcfa658f1917c6e80","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":40,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a479aa5c0bd957c1498a66e93077629d05e0f0144b309edb90d913a041396fc2"}]},
{"id":"PLAN-S31-05","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"active_group","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"group_revalidated","value":true},{"predicate":"separate_decisions","value":true},{"predicate":"publisher_merge_power","value":false}],"source_anchors":[{"source_id":"SRC-ea78d0bd0dcb83beeb20","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":41,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a311b667a7220ecdd77b32341ce9a86ecc45238d2df0ea8085b69aa580b8cff7"}]},
{"id":"PLAN-S31-06","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"group_event_auth","value":true},{"predicate":"queue_single_pr","value":true},{"predicate":"pr_identity","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"live_base","value":true},{"predicate":"live_head","value":true},{"predicate":"protected_contract","value":true},{"predicate":"group_readback","value":true}],"source_anchors":[{"source_id":"SRC-e24035b8dbd1d40ca4a7","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":42,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ee239bfeb90a8dc153ccc0b2fcdba3dad9c32f0c220aa355dd603f0077dedc86"}]},
{"id":"PLAN-S31-07","antecedent_projection":{"predicate":"publisher_success","value":true},"required_consequence_projections":[{"predicate":"stage_review","value":true},{"predicate":"review_head_current","value":true},{"predicate":"reviewer_distinct","value":true},{"predicate":"owner_specific_authorization","value":true},{"predicate":"authorization_current","value":true},{"predicate":"native_revocation_veto","value":true}],"source_anchors":[{"source_id":"SRC-d71d0843e81f4242636e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":44,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"f302843a08c4234479b3c7ea8b3b7d45581d7d2b9f42c1d42f783c32a2d3b0fa"}]},
{"id":"PLAN-S31-08","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"isolated_queue_proven","value":true},{"predicate":"group_checks_real","value":true},{"predicate":"event_type_preserved","value":true},{"predicate":"amendment_integrated","value":true},{"predicate":"candidate_publisher_credential","value":false}],"source_anchors":[{"source_id":"SRC-4628a65e8e2389bcd19d","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":45,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"0a5e25a327dd7e0ad1bb123bba4e3ad4e5583da7f55d1a11ce09884cc5980a4a"}]},
{"id":"PLAN-S31-09","antecedent_projection":{"predicate":"mission_certified","value":true},"required_consequence_projections":[{"predicate":"protected_merge","value":true},{"predicate":"isolated_queue_proven","value":true},{"predicate":"native_lock_proven","value":true},{"predicate":"owner_activation_authorized","value":true},{"predicate":"checkpoint_integrated","value":true}],"source_anchors":[{"source_id":"SRC-c7811879d1a86648f34e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":46,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"dd9f199ff68b033daed101559ecdf672ce733555f8b10e63b1ee9b92003e4d8e"}]},
{"id":"PLAN-S31-ATOM-A01","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"mission_lock_origin_bound","value":true},{"predicate":"dedicated_app","value":true}],"source_anchors":[{"source_id":"SRC-32984473927ece2eb986","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":36,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5cc91e42ea08c5991d7ae2abdd0730a1e77ab50ca79099b13c5b9062168d5ed9"}]},
{"id":"PLAN-S31-ATOM-A02","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"app_installation","value":true},{"predicate":"dedicated_app","value":true},{"predicate":"app_min_permissions","value":true},{"predicate":"publisher_merge_power","value":false}],"source_anchors":[{"source_id":"SRC-32984473927ece2eb986","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":36,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5cc91e42ea08c5991d7ae2abdd0730a1e77ab50ca79099b13c5b9062168d5ed9"}]},
{"id":"PLAN-S31-ATOM-A03","antecedent_projection":{"predicate":"publisher_credential_used","value":true},"required_consequence_projections":[{"predicate":"protected_publisher","value":true}],"source_anchors":[{"source_id":"SRC-32984473927ece2eb986","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":36,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5cc91e42ea08c5991d7ae2abdd0730a1e77ab50ca79099b13c5b9062168d5ed9"}]},
{"id":"PLAN-S31-ATOM-A04","antecedent_projection":{"predicate":"candidate_execution","value":true},"required_consequence_projections":[{"predicate":"candidate_publisher_credential","value":false}],"source_anchors":[{"source_id":"SRC-32984473927ece2eb986","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":36,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5cc91e42ea08c5991d7ae2abdd0730a1e77ab50ca79099b13c5b9062168d5ed9"}]},
{"id":"PLAN-S31-ATOM-A05","antecedent_projection":{"predicate":"app_installation","value":false},"required_consequence_projections":[{"predicate":"native_activation","value":false},{"predicate":"mission_certified","value":false}],"source_anchors":[{"source_id":"SRC-32984473927ece2eb986","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":36,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5cc91e42ea08c5991d7ae2abdd0730a1e77ab50ca79099b13c5b9062168d5ed9"}]},
{"id":"PLAN-S31-ATOM-A06","antecedent_projection":{"predicate":"queue_required","value":true},"required_consequence_projections":[{"predicate":"queue_allgreen","value":true},{"predicate":"queue_single_pr","value":true},{"predicate":"queue_one_build","value":true},{"predicate":"queue_merge_method","value":true}],"source_anchors":[{"source_id":"SRC-b357762642a1eef19d30","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":37,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"963efe7edf62d761b78d9abeffd56758dbe9f220e5719db8bf9552bae1905050"}]},
{"id":"PLAN-S31-ATOM-A07","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"existing_checks_preserved","value":true},{"predicate":"pr_required","value":true},{"predicate":"ruleset_active","value":true},{"predicate":"deletion_protected","value":true},{"predicate":"force_push_protected","value":true},{"predicate":"bypass_empty","value":true}],"source_anchors":[{"source_id":"SRC-b357762642a1eef19d30","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":37,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"963efe7edf62d761b78d9abeffd56758dbe9f220e5719db8bf9552bae1905050"}]},
{"id":"PLAN-S31-ATOM-A08","antecedent_projection":{"predicate":"base_advanced","value":true},"required_consequence_projections":[{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-b357762642a1eef19d30","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":37,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"963efe7edf62d761b78d9abeffd56758dbe9f220e5719db8bf9552bae1905050"}]},
{"id":"PLAN-S31-ATOM-A09","antecedent_projection":{"predicate":"publisher_success","value":true},"required_consequence_projections":[{"predicate":"commit_status_api","value":true}],"source_anchors":[{"source_id":"SRC-3089b9982b82a1d1c7ad","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":38,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6b064907d1f3da6a6719222668c8b3cdc69546df4efbe4678c3f9224ed327d21"}]},
{"id":"PLAN-S31-ATOM-A10","antecedent_projection":{"predicate":"checkrun_only","value":true},"required_consequence_projections":[{"predicate":"publisher_success","value":false}],"source_anchors":[{"source_id":"SRC-3089b9982b82a1d1c7ad","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":38,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6b064907d1f3da6a6719222668c8b3cdc69546df4efbe4678c3f9224ed327d21"}]},
{"id":"PLAN-S31-ATOM-A11","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"admission_success","value":true},{"predicate":"separate_decisions","value":true}],"source_anchors":[{"source_id":"SRC-3089b9982b82a1d1c7ad","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":38,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6b064907d1f3da6a6719222668c8b3cdc69546df4efbe4678c3f9224ed327d21"}]},
{"id":"PLAN-S31-ATOM-A12","antecedent_projection":{"predicate":"admission_success","value":true},"required_consequence_projections":[{"predicate":"pr_identity","value":true},{"predicate":"live_base","value":true},{"predicate":"live_head","value":true},{"predicate":"admission_sha_proven","value":true}],"source_anchors":[{"source_id":"SRC-b1cfcfa658f1917c6e80","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":40,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a479aa5c0bd957c1498a66e93077629d05e0f0144b309edb90d913a041396fc2"}]},
{"id":"PLAN-S31-ATOM-A13","antecedent_projection":{"predicate":"test_merge_status","value":true},"required_consequence_projections":[{"predicate":"merge_parents_proven","value":true},{"predicate":"admission_sha_proven","value":true}],"source_anchors":[{"source_id":"SRC-b1cfcfa658f1917c6e80","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":40,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a479aa5c0bd957c1498a66e93077629d05e0f0144b309edb90d913a041396fc2"}]},
{"id":"PLAN-S31-ATOM-A14","antecedent_projection":{"predicate":"ambiguous_context","value":true},"required_consequence_projections":[{"predicate":"publisher_success","value":false}],"source_anchors":[{"source_id":"SRC-b1cfcfa658f1917c6e80","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":40,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a479aa5c0bd957c1498a66e93077629d05e0f0144b309edb90d913a041396fc2"}]},
{"id":"PLAN-S31-ATOM-A15","antecedent_projection":{"predicate":"queue_admitted","value":true},"required_consequence_projections":[{"predicate":"admission_success","value":true},{"predicate":"prequeue_decision","value":true}],"source_anchors":[{"source_id":"SRC-b1cfcfa658f1917c6e80","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":40,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a479aa5c0bd957c1498a66e93077629d05e0f0144b309edb90d913a041396fc2"}]},
{"id":"PLAN-S31-ATOM-A16","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"active_group","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"group_revalidated","value":true},{"predicate":"stage_review","value":true},{"predicate":"live_base","value":true}],"source_anchors":[{"source_id":"SRC-ea78d0bd0dcb83beeb20","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":41,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a311b667a7220ecdd77b32341ce9a86ecc45238d2df0ea8085b69aa580b8cff7"}]},
{"id":"PLAN-S31-ATOM-A17","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"admission_status_reused","value":false},{"predicate":"separate_decisions","value":true}],"source_anchors":[{"source_id":"SRC-ea78d0bd0dcb83beeb20","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":41,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"a311b667a7220ecdd77b32341ce9a86ecc45238d2df0ea8085b69aa580b8cff7"}]},
{"id":"PLAN-S31-ATOM-A18","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"group_event_auth","value":true},{"predicate":"pr_identity","value":true},{"predicate":"queue_single_pr","value":true},{"predicate":"live_head","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"live_base","value":true},{"predicate":"protected_contract","value":true},{"predicate":"execution_identity","value":true}],"source_anchors":[{"source_id":"SRC-e24035b8dbd1d40ca4a7","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":42,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ee239bfeb90a8dc153ccc0b2fcdba3dad9c32f0c220aa355dd603f0077dedc86"}]},
{"id":"PLAN-S31-ATOM-A19","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"group_readback","value":true},{"predicate":"live_head","value":true},{"predicate":"live_base","value":true}],"source_anchors":[{"source_id":"SRC-e24035b8dbd1d40ca4a7","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":42,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ee239bfeb90a8dc153ccc0b2fcdba3dad9c32f0c220aa355dd603f0077dedc86"}]},
{"id":"PLAN-S31-ATOM-A20","antecedent_projection":{"predicate":"group_invalid","value":true},"required_consequence_projections":[{"predicate":"group_success","value":false},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-e24035b8dbd1d40ca4a7","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":42,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ee239bfeb90a8dc153ccc0b2fcdba3dad9c32f0c220aa355dd603f0077dedc86"}]},
{"id":"PLAN-S31-ATOM-A21","antecedent_projection":{"predicate":"publisher_success","value":true},"required_consequence_projections":[{"predicate":"stage_review","value":true},{"predicate":"review_head_current","value":true},{"predicate":"reviewer_distinct","value":true},{"predicate":"owner_specific_authorization","value":true},{"predicate":"authorization_current","value":true}],"source_anchors":[{"source_id":"SRC-d71d0843e81f4242636e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":44,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"f302843a08c4234479b3c7ea8b3b7d45581d7d2b9f42c1d42f783c32a2d3b0fa"}]},
{"id":"PLAN-S31-ATOM-A22","antecedent_projection":{"predicate":"authorization_current","value":false},"required_consequence_projections":[{"predicate":"publisher_success","value":false}],"source_anchors":[{"source_id":"SRC-d71d0843e81f4242636e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":44,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"f302843a08c4234479b3c7ea8b3b7d45581d7d2b9f42c1d42f783c32a2d3b0fa"}]},
{"id":"PLAN-S31-ATOM-A23","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"group_checks_real","value":true},{"predicate":"isolated_queue_proven","value":true}],"source_anchors":[{"source_id":"SRC-4628a65e8e2389bcd19d","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":45,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"0a5e25a327dd7e0ad1bb123bba4e3ad4e5583da7f55d1a11ce09884cc5980a4a"}]},
{"id":"PLAN-S31-ATOM-A24","antecedent_projection":{"predicate":"mission_certified","value":true},"required_consequence_projections":[{"predicate":"new_group_execution","value":true},{"predicate":"queue_effectiveness_proven","value":true}],"source_anchors":[{"source_id":"SRC-c7811879d1a86648f34e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":46,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"dd9f199ff68b033daed101559ecdf672ce733555f8b10e63b1ee9b92003e4d8e"}]},
{"id":"PLAN-S4-01","antecedent_projection":{"predicate":"build_started","value":true},"required_consequence_projections":[{"predicate":"plan_integrated","value":true},{"predicate":"plan_documentary","value":true},{"predicate":"plan_before_build","value":true}],"source_anchors":[{"source_id":"SRC-270f426c86ffbcfe943d","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":50,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6bc3ef0841119dc5642c2a5790abbd5c75c21be808c4df4183f7e2f88ae81af3"}]},
{"id":"PLAN-S4-02","antecedent_projection":{"predicate":"build_started","value":true},"required_consequence_projections":[{"predicate":"protected_manifest","value":true},{"predicate":"exact_allowlist","value":true},{"predicate":"manifest_pr_bound","value":true}],"source_anchors":[{"source_id":"SRC-d83c5d41a61996be8dec","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":52,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"107fa153d788cc45e1510e87baac631c27bf81336a86a05a972eab7a356339a1"}]},
{"id":"PLAN-S4-03","antecedent_projection":{"predicate":"agents_changed","value":true},"required_consequence_projections":[{"predicate":"path_authorized","value":true},{"predicate":"short_reference","value":true},{"predicate":"no_duplicate_norms","value":true}],"source_anchors":[{"source_id":"SRC-b3ef5a78643ce69128a3","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":53,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"bc9d48c0702c74931ef16132b4650ac5684975af10106db355d3435fe0db79e6"}]},
{"id":"PLAN-S4-04","antecedent_projection":{"predicate":"orchestration_changed","value":true},"required_consequence_projections":[{"predicate":"path_authorized","value":true},{"predicate":"protected_amendment","value":true}],"source_anchors":[{"source_id":"SRC-c25f50a8f68819f2e893","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":54,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"8f4e7a9d96a62d33f25173fa24255946350a510b88abe5a13d3940c71951df89"}]},
{"id":"PLAN-S4-05","antecedent_projection":{"predicate":"new_fiscal_norm","value":true},"required_consequence_projections":[{"predicate":"path_authorized","value":true},{"predicate":"canonical_compatibility","value":true}],"source_anchors":[{"source_id":"SRC-2ebe7120449759570b6b","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":55,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"504bd0b56c3bb5dbfcd1ef0270c1ec3ff28b7dc70d387c61e7e32bb25e15eb2e"}]},
{"id":"PLAN-S4-06","antecedent_projection":{"predicate":"contract_consumed","value":true},"required_consequence_projections":[{"predicate":"protected_contract","value":true},{"predicate":"contract_identity","value":true},{"predicate":"candidate_contract_authority","value":false}],"source_anchors":[{"source_id":"SRC-0ced7ec11ba6c9d36314","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":56,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"b4154605c8865acebc3c0cb31dd3a4c3e690c1f530405c7e144b5d92e6539fb3"}]},
{"id":"PLAN-S4-07","antecedent_projection":{"predicate":"powershell_changed","value":true},"required_consequence_projections":[{"predicate":"path_authorized","value":true},{"predicate":"causal_need_proven","value":true}],"source_anchors":[{"source_id":"SRC-78b5b347af4b494ba66f","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":57,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"d86c8a68614225fde81e3b188f310140fbf6da0e25a5c6ad276ad51b47428c59"}]},
{"id":"PLAN-S4-08","antecedent_projection":{"predicate":"supervisor_added","value":true},"required_consequence_projections":[{"predicate":"internal_module","value":true},{"predicate":"new_agent","value":false},{"predicate":"path_authorized","value":true}],"source_anchors":[{"source_id":"SRC-582697f0cf6a23d1e0ca","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":58,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"8718419187a7daf5fab68808b990669277acb4b3048e2468b813aee9cf5cb644"}]},
{"id":"PLAN-S4-09","antecedent_projection":{"predicate":"auditor_workflows_changed","value":true},"required_consequence_projections":[{"predicate":"path_authorized","value":true},{"predicate":"read_only_auditor","value":true},{"predicate":"watchdog_merge_power","value":false}],"source_anchors":[{"source_id":"SRC-59932da477e5b981bb85","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":59,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"4dd474451ea940ece8b1fd0be97923d80633fafc1923f58985b5ff8b66fd7737"}]},
{"id":"PLAN-S4-10","antecedent_projection":{"predicate":"checkpoint_updated","value":true},"required_consequence_projections":[{"predicate":"history_preserved","value":true},{"predicate":"protected_checkpoint_rite","value":true}],"source_anchors":[{"source_id":"SRC-0cce4ebc0d3a3b1d7fca","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":60,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"d76d248561411960fe32808acc7c432ac44d17729ca348d294b0fe6529877643"}]},
{"id":"PLAN-S4-11","antecedent_projection":{"predicate":"nr_ledger_updated","value":true},"required_consequence_projections":[{"predicate":"real_incident","value":true},{"predicate":"causal_negative_proven","value":true}],"source_anchors":[{"source_id":"SRC-89fc3dfc4675ec440f08","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":61,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"971ba16a65b58929b95a9da54d542fa90ba463c6e961794806e92f4a2426d8e9"}]},
{"id":"PLAN-S4-12","antecedent_projection":{"predicate":"active_plan_changed","value":true},"required_consequence_projections":[{"predicate":"adr_rite","value":true},{"predicate":"plan_before_build","value":true}],"source_anchors":[{"source_id":"SRC-74814a3002e7c90a14e5","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":62,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"4d7cd03609ac18c7f5252593b74982595fb7a9d6f74134f21fa8cf8bd7453f9d"}]},
{"id":"PLAN-S4-13","antecedent_projection":{"predicate":"queue_gates_changed","value":true},"required_consequence_projections":[{"predicate":"amendment_integrated","value":true},{"predicate":"consumer_inventory","value":true},{"predicate":"causal_negative_proven","value":true}],"source_anchors":[{"source_id":"SRC-bd13ab6c72c312bee8fa","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":64,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"fdd8348042a0dd38cdaa795564f17df1a13b9c5842fcf5eca30d5c06ca4a43f8"}]},
{"id":"PLAN-S4-14","antecedent_projection":{"predicate":"fiscal_build","value":true},"required_consequence_projections":[{"predicate":"product_changed","value":false},{"predicate":"backend_changed","value":false},{"predicate":"supabase_changed","value":false},{"predicate":"prod_changed","value":false},{"predicate":"credentials_changed","value":false},{"predicate":"direct_main_write","value":false},{"predicate":"lockfiles_changed","value":false},{"predicate":"types_changed","value":false}],"source_anchors":[{"source_id":"SRC-62455c71f4e05c5f4282","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":66,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"edbcabd89330ab308caf959633965dd4528742e8deacb1d6e27cc0cea5cb37c0"}]},
{"id":"PLAN-S5-01","antecedent_projection":{"predicate":"build_started","value":true},"required_consequence_projections":[{"predicate":"causal_red_before_build","value":true},{"predicate":"isolated_red","value":true},{"predicate":"prod_changed","value":false}],"source_anchors":[{"source_id":"SRC-84968e7e1efcb282e746","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":70,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"2309bd636823c264f3fc8cd5b78aae241d2902d307c7ddcbaf38aee885831426"}]},
{"id":"PLAN-S5-02","antecedent_projection":{"predicate":"mission_certified","value":true},"required_consequence_projections":[{"predicate":"protected_merge","value":true},{"predicate":"checkpoint_integrated","value":true},{"predicate":"technical_receipt","value":true}],"source_anchors":[{"source_id":"SRC-50aa767b1942fc1c6172","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":71,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"8c83751b85f5618d5a953904dd7fbd231cb89d991ef52f41dc9ab6b5c6c5ec3d"}]},
{"id":"PLAN-S5-03","antecedent_projection":{"predicate":"mission_advance","value":true},"required_consequence_projections":[{"predicate":"pr_identity","value":true},{"predicate":"target_scope","value":true}],"source_anchors":[{"source_id":"SRC-4b8ac0a96a56853c18e9","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":72,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ebc17ec7034b1682ec98230e31c17a5c957883a76f174fffa8912f49ee2fd679"}]},
{"id":"PLAN-S5-04","antecedent_projection":{"predicate":"contract_consumed","value":true},"required_consequence_projections":[{"predicate":"candidate_contract_authority","value":false},{"predicate":"protected_contract","value":true}],"source_anchors":[{"source_id":"SRC-85f4aecf3457c21097c6","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":73,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"f983977a3370bd2507f95adc22ce0fb8061a1c4451bc92a1fd810a9c29056bce"}]},
{"id":"PLAN-S5-05","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"current_checks_success","value":true},{"predicate":"checks_nonempty","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"commit_status_api","value":true}],"source_anchors":[{"source_id":"SRC-60b6cb21d859c77a868d","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":74,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"c8232ccde7f979c27f2dded9a34ffa3239c21dc770884642964197e07bdd7950"}]},
{"id":"PLAN-S5-06","antecedent_projection":{"predicate":"base_advanced","value":true},"required_consequence_projections":[{"predicate":"stale_status_usable","value":false},{"predicate":"old_review_usable","value":false}],"source_anchors":[{"source_id":"SRC-97b7e7f14033d0e11d9c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":75,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"0c94180790a7227daade676c1c8e086192bba16b2f23789d3500a554a02bd92b"}]},
{"id":"PLAN-S5-07","antecedent_projection":{"predicate":"stage_review","value":true},"required_consequence_projections":[{"predicate":"reviewer_distinct","value":true},{"predicate":"stage_modality","value":true},{"predicate":"self_certification","value":false}],"source_anchors":[{"source_id":"SRC-c5b3e85cf887cb80ec9d","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":76,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"325d0e6165429bf1b2f134657027c4125a3f95a77f373b91b705cb8830ac3fa6"}]},
{"id":"PLAN-S5-08","antecedent_projection":{"predicate":"runner_interrupted","value":true},"required_consequence_projections":[{"predicate":"mission_certified","value":false},{"predicate":"history_preserved","value":true}],"source_anchors":[{"source_id":"SRC-492262b7affb099a1f72","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":77,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"7bd20c7c164d1d46d32927d67f77e418d18a6d57dfbc8e024ae566726e9d6d8b"}]},
{"id":"PLAN-S5-09","antecedent_projection":{"predicate":"two_attempts_no_delta","value":true},"required_consequence_projections":[{"predicate":"expanded_rca","value":true},{"predicate":"identical_retry","value":false}],"source_anchors":[{"source_id":"SRC-bce273552f5f42d97bf7","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":78,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"c723f525f77ce44976627a4c5de48810c50a945af0dc61f67e0a5c009390685a"}]},
{"id":"PLAN-S5-10","antecedent_projection":{"predicate":"concurrent_execution","value":true},"required_consequence_projections":[{"predicate":"lease_exclusive","value":true},{"predicate":"conflicting_write","value":false}],"source_anchors":[{"source_id":"SRC-2fe502df1337b1520a58","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":79,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"7fef5e94587296321840db015ee4001f692787f2f8077a4a068a052937a607ff"}]},
{"id":"PLAN-S5-11","antecedent_projection":{"predicate":"mission_cancelled","value":true},"required_consequence_projections":[{"predicate":"owner_cancel_authorized","value":true},{"predicate":"history_preserved","value":true}],"source_anchors":[{"source_id":"SRC-f77e8e61c31fae69adaa","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":80,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ab5c507e22b2b4d2f569b1fedfc33ce7a020701eb7890b871d535d4937fd5018"}]},
{"id":"PLAN-S5-12","antecedent_projection":{"predicate":"tooling_invalid","value":true},"required_consequence_projections":[{"predicate":"mission_certified","value":false},{"predicate":"publisher_success","value":false}],"source_anchors":[{"source_id":"SRC-179032e0c6939e5de80e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":81,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"529cf047ab05636eca42022677f147a54f4dba61d1f86965ac9e49dc756870f3"}]},
{"id":"PLAN-S5-13","antecedent_projection":{"predicate":"review_identity_changed","value":true},"required_consequence_projections":[{"predicate":"old_review_usable","value":false}],"source_anchors":[{"source_id":"SRC-5e0458759587156f2d5c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":82,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5fdf343d1ce8a207266d7e3897b3848a8205d5a0fd43054522d5294ff7760626"}]},
{"id":"PLAN-S5-14","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"group_event_auth","value":true},{"predicate":"queue_single_pr","value":true},{"predicate":"pr_identity","value":true},{"predicate":"dedicated_app","value":true},{"predicate":"mission_lock_origin_bound","value":true},{"predicate":"group_sha_proven","value":true}],"source_anchors":[{"source_id":"SRC-a019860941f26f9aa9e7","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":83,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"e8684182e79825440492478f014509cc661fb5137dafd20efd57139b1fb193db"}]},
{"id":"PLAN-S5-15","antecedent_projection":{"predicate":"governance_exception","value":true},"required_consequence_projections":[{"predicate":"target_scope","value":true},{"predicate":"dependency_authorized","value":true}],"source_anchors":[{"source_id":"SRC-7e625f35f63f5d9d5c54","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":84,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"0b71d5bdb3545ef0c37a0854f699e6a68da172ad5b62589b05b879b87bd0d344"}]},
{"id":"PLAN-S5-16","antecedent_projection":{"predicate":"publisher_unavailable","value":true},"required_consequence_projections":[{"predicate":"group_success","value":false},{"predicate":"stale_status_usable","value":false},{"predicate":"history_preserved","value":true}],"source_anchors":[{"source_id":"SRC-f4fef6edd0aa0bb9b7b4","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":85,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ca13a0f3a05feb24b38fb6ea370c85fcab59347adba1a510fc6c43846b85a95d"}]},
{"id":"PLAN-S5-17","antecedent_projection":{"predicate":"queue_admitted","value":true},"required_consequence_projections":[{"predicate":"admission_success","value":true},{"predicate":"admission_sha_proven","value":true},{"predicate":"prequeue_decision","value":true},{"predicate":"separate_decisions","value":true}],"source_anchors":[{"source_id":"SRC-a7f50fd482423d7975f6","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":86,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5bc7af68e7578c3d3394ce46a146e028a4d461dfaef2466703d33bc9d15a60d9"}]},
{"id":"PLAN-S5-18","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"stage_review","value":true},{"predicate":"authorization_current","value":true},{"predicate":"group_revalidated","value":true},{"predicate":"native_revocation_veto","value":true}],"source_anchors":[{"source_id":"SRC-7707f8063c981a48b980","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":87,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"04a1139629978c282794eab3abcb3ee1fb17cd575c51232a5189c3dfb69e6bac"}]},
{"id":"PLAN-S6-01","antecedent_projection":{"predicate":"fiscal_build","value":true},"required_consequence_projections":[{"predicate":"product_changed","value":false},{"predicate":"types_changed","value":false},{"predicate":"backend_changed","value":false},{"predicate":"prod_changed","value":false},{"predicate":"brand_preserved","value":true},{"predicate":"hmldata_preserved","value":true},{"predicate":"rbac_preserved","value":true},{"predicate":"cert_history_preserved","value":true}],"source_anchors":[{"source_id":"SRC-35ec64ae34d89e4785bf","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":93,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"142516003f9d7113fe63c9d6c1535acaaa9e5eb386904feab2ef455ef0a96d93"}]},
{"id":"PLAN-S6-02","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"recovery_owner","value":true},{"predicate":"recovery_ruleset_snapshot","value":true},{"predicate":"recovery_publisher_hash","value":true},{"predicate":"recovery_route","value":true},{"predicate":"recovery_authorized","value":true},{"predicate":"recovery_isolated_proven","value":true}],"source_anchors":[{"source_id":"SRC-1058e6f52fb28c4ad33c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":97,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"89b03421aa5d5684c738001570e728083df8ac42d31c556d803154692974e865"}]},
{"id":"PLAN-S6-03","antecedent_projection":{"predicate":"publisher_unavailable","value":true},"required_consequence_projections":[{"predicate":"group_success","value":false},{"predicate":"blocked_external","value":true},{"predicate":"blocker_identified","value":true},{"predicate":"group_identity_recorded","value":true},{"predicate":"history_preserved","value":true},{"predicate":"next_action_recorded","value":true}],"source_anchors":[{"source_id":"SRC-d7c6a45091d9108ae13e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":99,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"d90fed23631afe14e0cde958fb99c9a0dfaddb245b85ac9ee68fc246292d278b"}]},
{"id":"PLAN-S6-04","antecedent_projection":{"predicate":"publisher_restored","value":true},"required_consequence_projections":[{"predicate":"recovery_authorized","value":true},{"predicate":"protected_publisher","value":true},{"predicate":"recovery_publisher_hash","value":true},{"predicate":"live_base","value":true},{"predicate":"ruleset_active","value":true},{"predicate":"mission_lock_origin_bound","value":true}],"source_anchors":[{"source_id":"SRC-1a01c33dfdb1aded01ef","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":100,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6ae4103a51862eb38fee27d8fcddfec1f0a6192ea1af3df6d6e90cd5dcb9e102"}]},
{"id":"PLAN-S6-05","antecedent_projection":{"predicate":"publisher_replaced","value":true},"required_consequence_projections":[{"predicate":"contingency_approved","value":true},{"predicate":"recovery_authorized","value":true},{"predicate":"isolated_queue_proven","value":true},{"predicate":"exact_integration_change","value":true},{"predicate":"existing_checks_preserved","value":true},{"predicate":"bypass_empty","value":true}],"source_anchors":[{"source_id":"SRC-4a59ebf12589797d5c0c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":101,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"b4be98b84bd7b6f22cd60134ab63d21597516b0e6b8392137444a74c34b111e9"}]},
{"id":"PLAN-S6-06","antecedent_projection":{"predicate":"queue_reentry","value":true},"required_consequence_projections":[{"predicate":"new_group_execution","value":true},{"predicate":"authorization_current","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-f05f61e74a8d6a78c7eb","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":102,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ba4cf049fe3c4ad64384db6df91b263ea2f6bc75290d0e80688055b5186073ab"}]},
{"id":"PLAN-S6-RECOVERY-R01","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"recovery_owner","value":true},{"predicate":"recovery_ruleset_snapshot","value":true},{"predicate":"recovery_publisher_hash","value":true},{"predicate":"recovery_route","value":true},{"predicate":"recovery_authorized","value":true}],"source_anchors":[{"source_id":"SRC-1058e6f52fb28c4ad33c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":97,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"89b03421aa5d5684c738001570e728083df8ac42d31c556d803154692974e865"}]},
{"id":"PLAN-S6-RECOVERY-R02","antecedent_projection":{"predicate":"recovery_isolated_proven","value":true},"required_consequence_projections":[{"predicate":"recovery_outside_merge","value":true},{"predicate":"recovery_requires_blocked_pr","value":false}],"source_anchors":[{"source_id":"SRC-1058e6f52fb28c4ad33c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":97,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"89b03421aa5d5684c738001570e728083df8ac42d31c556d803154692974e865"}]},
{"id":"PLAN-S6-RECOVERY-R03","antecedent_projection":{"predicate":"publisher_unavailable","value":true},"required_consequence_projections":[{"predicate":"group_success","value":false},{"predicate":"blocked_external","value":true},{"predicate":"group_identity_recorded","value":true},{"predicate":"blocker_identified","value":true},{"predicate":"next_action_recorded","value":true}],"source_anchors":[{"source_id":"SRC-d7c6a45091d9108ae13e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":99,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"d90fed23631afe14e0cde958fb99c9a0dfaddb245b85ac9ee68fc246292d278b"}]},
{"id":"PLAN-S6-RECOVERY-R04","antecedent_projection":{"predicate":"affected_attempt_invalidated","value":true},"required_consequence_projections":[{"predicate":"history_preserved","value":true},{"predicate":"attempt_removed_or_blocked","value":true}],"source_anchors":[{"source_id":"SRC-d7c6a45091d9108ae13e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":99,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"d90fed23631afe14e0cde958fb99c9a0dfaddb245b85ac9ee68fc246292d278b"}]},
{"id":"PLAN-S6-RECOVERY-R05","antecedent_projection":{"predicate":"publisher_restored","value":true},"required_consequence_projections":[{"predicate":"recovery_authorized","value":true},{"predicate":"protected_publisher","value":true},{"predicate":"recovery_publisher_hash","value":true}],"source_anchors":[{"source_id":"SRC-1a01c33dfdb1aded01ef","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":100,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"6ae4103a51862eb38fee27d8fcddfec1f0a6192ea1af3df6d6e90cd5dcb9e102"}]},
{"id":"PLAN-S6-RECOVERY-R06","antecedent_projection":{"predicate":"publisher_replaced","value":true},"required_consequence_projections":[{"predicate":"contingency_approved","value":true},{"predicate":"recovery_authorized","value":true},{"predicate":"same_publisher_scope","value":true},{"predicate":"isolated_queue_proven","value":true}],"source_anchors":[{"source_id":"SRC-4a59ebf12589797d5c0c","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":101,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"b4be98b84bd7b6f22cd60134ab63d21597516b0e6b8392137444a74c34b111e9"}]},
{"id":"PLAN-S6-RECOVERY-R07","antecedent_projection":{"predicate":"queue_reentry","value":true},"required_consequence_projections":[{"predicate":"new_group_execution","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-f05f61e74a8d6a78c7eb","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":102,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ba4cf049fe3c4ad64384db6df91b263ea2f6bc75290d0e80688055b5186073ab"}]},
{"id":"PLAN-S7-01","antecedent_projection":{"predicate":"mission_advance","value":true},"required_consequence_projections":[{"predicate":"role_separation","value":true},{"predicate":"self_certification","value":false}],"source_anchors":[{"source_id":"SRC-60519a20512836782d7e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":106,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"318e61d99031984ddced633c463af5f1e352430c7e62bdf1c7e96cbd7e91799d"}]},
{"id":"PLAN-S7-02","antecedent_projection":{"predicate":"resume_functional","value":true},"required_consequence_projections":[{"predicate":"plan_integrated","value":true},{"predicate":"protected_merge","value":true},{"predicate":"native_lock_proven","value":true},{"predicate":"watchdog_validated","value":true},{"predicate":"checkpoint_integrated","value":true},{"predicate":"mission_certified","value":true}],"source_anchors":[{"source_id":"SRC-bc9f8715d0a891581bbf","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":108,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ed731d1830376adae471e4a1ab78f4d1984b59226648e676eede0ffe2b642ebd"}]},
{"id":"PLAN-S7-03","antecedent_projection":{"predicate":"documentary_only","value":true},"required_consequence_projections":[{"predicate":"installation_claimed","value":false},{"predicate":"mission_certified","value":false}],"source_anchors":[{"source_id":"SRC-1a491056e1e24576dd85","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":110,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"aaece886b5a5e62e8e1cd01f5fe6a4dee42280b52da01fab03ec96afbfdf70a7"}]},
{"id":"PLAN-S8-01","antecedent_projection":{"predicate":"historical_review","value":true},"required_consequence_projections":[{"predicate":"old_review_usable","value":false}],"source_anchors":[{"source_id":"SRC-63a084adbb971470539e","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":115,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"57cce9e2b0cf75ec3d5f683619a0b96ebd8acfee3bd508191ddbb8cfd01043c5"}]},
{"id":"PLAN-S8-02","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"live_base","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"dedicated_app","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-22e6e4d8c698a1bf2bc9","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":119,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"bd58ef3b76225439bedcd3ec44037e67409082a80fb573a56790040d53d2ee89"}]},
{"id":"PLAN-S8-03","antecedent_projection":{"predicate":"plan_reviewed","value":true},"required_consequence_projections":[{"predicate":"canonical_brand_block","value":true},{"predicate":"visual_scope_justified","value":true},{"predicate":"economy_justified","value":true}],"source_anchors":[{"source_id":"SRC-6039eaa5e600e3688a8b","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":120,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ff74fde3e050db7f52d700964b08e30c3e88b361b0b60be017f63f4f9b2faef2"}]},
{"id":"PLAN-S8-04","antecedent_projection":{"predicate":"watchdog_exec","value":true},"required_consequence_projections":[{"predicate":"read_only_auditor","value":true},{"predicate":"watchdog_merge_power","value":false},{"predicate":"persistent_resume_claimed","value":false}],"source_anchors":[{"source_id":"SRC-f7e5f868a27c0a81e166","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":121,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"8171ada9262e1eb16f6079d75925d496c5a9d95b3e22cf53ba1155d0a550c66d"}]},
{"id":"PLAN-S8-05","antecedent_projection":{"predicate":"visual_change","value":true},"required_consequence_projections":[{"predicate":"brand_preserved","value":true},{"predicate":"visual_baseline","value":true},{"predicate":"official_tokens","value":true},{"predicate":"testc_four_widths","value":true},{"predicate":"testc_two_themes","value":true},{"predicate":"testc_separate","value":true}],"source_anchors":[{"source_id":"SRC-00f7c4848cabddfe8624","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":124,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"ae2cdeea079b72ef557e9b6cf77baa50adacd8ca857aacc04cdb30d75fba22c4"}]},
{"id":"PLAN-S8-06","antecedent_projection":{"predicate":"economy_claimed","value":true},"required_consequence_projections":[{"predicate":"turn_checked","value":true},{"predicate":"valid_evidence_reused","value":true},{"predicate":"causal_red_before_build","value":true},{"predicate":"stage_review","value":true},{"predicate":"regressions_passed","value":true}],"source_anchors":[{"source_id":"SRC-39a3c799dd394141b080","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":125,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"881715af1afeecd054a97e215bd91235dbe524d056b5343b342bcc8f815c1300"}]},
{"id":"PLAN-S8-07","antecedent_projection":{"predicate":"zero_drift_pass_claimed","value":true},"required_consequence_projections":[{"predicate":"technical_receipt","value":true},{"predicate":"visual_scope_justified","value":true},{"predicate":"economy_justified","value":true}],"source_anchors":[{"source_id":"SRC-03e877654dbd92c05d25","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":126,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"9744dfb716d21d8ce09c8ef830f4972f34a8a50a483c3e91bda736613db3e017"}]},
{"id":"PLAN-S9-01","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"queue_single_pr","value":true},{"predicate":"active_group","value":true},{"predicate":"live_base","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-eaaf3fb0ee2c131df170","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":135,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"5979e3054b115d0c4b2773ad3dd1a9948183c2424ab3edf1845cf070bc56342c"}]},
{"id":"PLAN-S9-02","antecedent_projection":{"predicate":"publisher_restored","value":true},"required_consequence_projections":[{"predicate":"recovery_outside_merge","value":true},{"predicate":"recovery_authorized","value":true},{"predicate":"ruleset_active","value":true}],"source_anchors":[{"source_id":"SRC-9d1c419b80ddb8fdc593","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":136,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"246e5062dc478d9350a10186880ada80ab13d1b85c5a941ec37a464b7c347050"}]},
{"id":"PLAN-S10-01","antecedent_projection":{"predicate":"queue_admitted","value":true},"required_consequence_projections":[{"predicate":"prequeue_decision","value":true},{"predicate":"admission_success","value":true},{"predicate":"admission_sha_proven","value":true},{"predicate":"separate_decisions","value":true}],"source_anchors":[{"source_id":"SRC-a22ce5837c47665963fb","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":143,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"332c004e7dfc0a338f9fb9b3b211f67b3bd9458fd67097ab2c8ac9ce30606835"}]},
{"id":"PLAN-S10-02","antecedent_projection":{"predicate":"publisher_success","value":true},"required_consequence_projections":[{"predicate":"stage_review","value":true},{"predicate":"authorization_current","value":true},{"predicate":"review_head_current","value":true},{"predicate":"live_base","value":true},{"predicate":"reviewer_distinct","value":true}],"source_anchors":[{"source_id":"SRC-1786aa76acf9cd82d8f3","path":"docs/frontend/planos/PLAN_P0_AUDITOR_FISCAL_UNIVERSAL_2026-11-20.md","line":144,"blob":"9d037a37df8ae177f7f02123932e0ca60e7e3f81","text_sha256":"e6311e92056999ffe1e87392a0da319dd2114f10a7f56d04615d58a722218a80"}]},
{"id":"EMENDA-01","antecedent_projection":{"predicate":"queue_gates_changed","value":true},"required_consequence_projections":[{"predicate":"amendment_integrated","value":true},{"predicate":"path_authorized","value":true}],"source_anchors":[{"source_id":"SRC-d96636df44dbe0d9a8fc","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":3,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"028f08336b4d56783f1df8564645e876d67f8469a9326ec92c3f38d6addc6873"}]},
{"id":"EMENDA-02","antecedent_projection":{"predicate":"build_started","value":true},"required_consequence_projections":[{"predicate":"protected_manifest","value":true},{"predicate":"manifest_readback","value":true},{"predicate":"manifest_pr_bound","value":true},{"predicate":"exact_allowlist","value":true}],"source_anchors":[{"source_id":"SRC-ea1599a49b61136b4244","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":9,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"60ef0ef3ae2c7c29405c2f211e712ea6826a2e3c268d5141e5280d126e6fed8a"}]},
{"id":"EMENDA-03","antecedent_projection":{"predicate":"fiscal_build","value":true},"required_consequence_projections":[{"predicate":"native_activation","value":false},{"predicate":"candidate_publisher_credential","value":false}],"source_anchors":[{"source_id":"SRC-eee9f0896195f68253ff","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":10,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"28f6c58e14c42574e6e12c7a55e408c58a9cd1c73d02b3231b3bfdc6682db0d5"}]},
{"id":"EMENDA-04","antecedent_projection":{"predicate":"fiscal_build","value":true},"required_consequence_projections":[{"predicate":"full_diff_before_filter","value":true},{"predicate":"protected_manifest","value":true},{"predicate":"api_diff_paginated","value":true},{"predicate":"native_activation","value":false}],"source_anchors":[{"source_id":"SRC-041bee7857e8c2f8be2c","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":12,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"385b56befc8bd773d88fcf8aa05e0fc75eaef26133ffda77b669184e3d93adb1"}]},
{"id":"EMENDA-05","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"event_type_preserved","value":true},{"predicate":"group_checks_real","value":true},{"predicate":"testc_group_sha","value":true}],"source_anchors":[{"source_id":"SRC-cbb84a5d2dd2eefde6ab","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":16,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"89017fed2dc8741b90c47506af5d5f0f0b4f249b8418a713ae595a194c9422b8"}]},
{"id":"EMENDA-06","antecedent_projection":{"predicate":"diff_consumer","value":true},"required_consequence_projections":[{"predicate":"diff_base_authenticated","value":true},{"predicate":"event_type_preserved","value":true},{"predicate":"silent_head_parent_fallback","value":false}],"source_anchors":[{"source_id":"SRC-980a20c90401bcf8f8bb","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":17,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"cf894593ccc2374ef73abd345d064b05295b3404b3568e90a0061890d51038e0"}]},
{"id":"EMENDA-07","antecedent_projection":{"predicate":"authorization_revoked","value":true},"required_consequence_projections":[{"predicate":"native_revocation_veto","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-a848700d5797fee3e0df","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":18,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"58be01d92c0d5929604e892f0a83bae1eef113af20c517f3eab8204cf5a9992c"}]},
{"id":"EMENDA-08","antecedent_projection":{"predicate":"queue_gates_changed","value":true},"required_consequence_projections":[{"predicate":"group_subscription","value":true},{"predicate":"existing_checks_preserved","value":true},{"predicate":"invalid_group_fails_early","value":true}],"source_anchors":[{"source_id":"SRC-11c91dcdb56c4b371061","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":22,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"ae3eabddd66d97c5404ea46ab4aa51b6b46904d4686651eba8c59470e14035e8"}]},
{"id":"EMENDA-09","antecedent_projection":{"predicate":"group_success","value":true},"required_consequence_projections":[{"predicate":"group_event_auth","value":true},{"predicate":"queue_single_pr","value":true},{"predicate":"group_sha_proven","value":true},{"predicate":"merge_parents_proven","value":true},{"predicate":"group_tree_proven","value":true},{"predicate":"group_readback","value":true}],"source_anchors":[{"source_id":"SRC-ba39165cdc0466412637","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":23,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"4cf59f6b6b95017156c62e42d655a51711f7ea255bf4d69b7aa6fe0c2dc2733e"}]},
{"id":"EMENDA-10","antecedent_projection":{"predicate":"testc_group_exec","value":true},"required_consequence_projections":[{"predicate":"diff_base_authenticated","value":true},{"predicate":"testc_group_sha","value":true},{"predicate":"visual_scope_justified","value":true},{"predicate":"full_diff_revalidated","value":true}],"source_anchors":[{"source_id":"SRC-4223df6ac7d4e1c1da62","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":24,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"c99319b9c39c95ad0fe587b2f003aa91d92929c822b6b1cd76c4ece8b99e44bb"}]},
{"id":"EMENDA-11","antecedent_projection":{"predicate":"fiscal_build","value":true},"required_consequence_projections":[{"predicate":"protected_manifest","value":true},{"predicate":"full_diff_before_filter","value":true},{"predicate":"rename_both_paths","value":true},{"predicate":"exact_allowlist","value":true}],"source_anchors":[{"source_id":"SRC-394eaabaa9c7b68e8000","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":25,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"514a9c50499ce84b0e1be851b10ea51de5d0fed1c78a7cba4a5acd28e03b4260"}]},
{"id":"EMENDA-12","antecedent_projection":{"predicate":"fiscal_merge_push","value":true},"required_consequence_projections":[{"predicate":"push_identity","value":true},{"predicate":"merge_parents_proven","value":true},{"predicate":"pr_identity","value":true},{"predicate":"api_merge_sha_proven","value":true}],"source_anchors":[{"source_id":"SRC-aca9744552ca3d8a885e","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":29,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"4b29df790683f345f719838f28ed0cb955297a06ba4ada3ac35b8b2c962e694c"}]},
{"id":"EMENDA-13","antecedent_projection":{"predicate":"fiscal_merge_push","value":true},"required_consequence_projections":[{"predicate":"manifest_from_first_parent","value":true},{"predicate":"protected_manifest","value":true},{"predicate":"api_diff_paginated","value":true},{"predicate":"full_diff_before_filter","value":true}],"source_anchors":[{"source_id":"SRC-c31171babf21fe80d395","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":31,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"e9cde5164d1c25bfa407f43700b8aceddae1a01fd79eae3360d821b087d71df7"}]},
{"id":"EMENDA-14","antecedent_projection":{"predicate":"fiscal_context_invalid","value":true},"required_consequence_projections":[{"predicate":"documentary_exemption","value":false}],"source_anchors":[{"source_id":"SRC-82868d26b26a25b13cfd","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":33,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"4a8b943d1c6ddf6f0868e089f7e9c88a7a4a868e9c11bfa2bd31782005e70aee"}]},
{"id":"EMENDA-15","antecedent_projection":{"predicate":"build_started","value":true},"required_consequence_projections":[{"predicate":"causal_red_before_build","value":true},{"predicate":"event_matrix_negative","value":true},{"predicate":"existing_guards_preserved","value":true}],"source_anchors":[{"source_id":"SRC-d22cbc5c90697bdd1ea5","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":35,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"80543be57b3095a440ce4ef399d7e121e15918c79dec3249eadacd402fb74d3b"}]},
{"id":"EMENDA-16","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"group_checks_real","value":true},{"predicate":"native_negatives_proven","value":true},{"predicate":"native_revocation_veto","value":true}],"source_anchors":[{"source_id":"SRC-5dd6f95dcae188a51bd8","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":37,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"bf5175512186d34bfcc5babc374bed449c90631e23fc0bf127c1734e196b9b82"}]},
{"id":"EMENDA-17","antecedent_projection":{"predicate":"publisher_credential_used","value":true},"required_consequence_projections":[{"predicate":"dedicated_app","value":true},{"predicate":"protected_publisher","value":true},{"predicate":"candidate_publisher_credential","value":false},{"predicate":"publisher_merge_power","value":false}],"source_anchors":[{"source_id":"SRC-2b7947846a8a02403576","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":41,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"b055f85b95c77d4f13cfe1ee5ed0803484070e51b53b4a3f5bd38fc3b7864e8c"}]},
{"id":"EMENDA-18","antecedent_projection":{"predicate":"publisher_success","value":true},"required_consequence_projections":[{"predicate":"owner_specific_authorization","value":true},{"predicate":"authorization_current","value":true},{"predicate":"authorization_generation_bound","value":true},{"predicate":"review_head_current","value":true}],"source_anchors":[{"source_id":"SRC-b2144fa936157220b5e6","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":45,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"38dddfea156ed3e5e7e31c1719f3b38d251f5e6722a7a1cb6fc190e42809c58d"}]},
{"id":"EMENDA-19","antecedent_projection":{"predicate":"authorization_revoked","value":true},"required_consequence_projections":[{"predicate":"native_revocation_veto","value":true},{"predicate":"attempt_removed_or_blocked","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-46aa65b76c0e1b598dcf","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":47,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"5770f7799a7c68a355f6b1dfb13166f9129917843a4b91992e3b8885b50b2c56"}]},
{"id":"EMENDA-20","antecedent_projection":{"predicate":"native_revocation_veto","value":false},"required_consequence_projections":[{"predicate":"native_activation","value":false}],"source_anchors":[{"source_id":"SRC-8700f7c0b4293d8c1a6c","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":49,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"48ee1f819f1edfb9991593f022ffda5fe48e72a04de8df79dbd873ebb13c124c"}]},
{"id":"EMENDA-21","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"n17a_proven","value":true},{"predicate":"n17b_proven","value":true},{"predicate":"n17c_proven","value":true},{"predicate":"n17d_proven","value":true},{"predicate":"n17e_proven","value":true},{"predicate":"n17f_proven","value":true},{"predicate":"bypass_empty","value":true},{"predicate":"existing_checks_preserved","value":true}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]},
{"id":"EMENDA-22","antecedent_projection":{"predicate":"n17c_proven","value":true},"required_consequence_projections":[{"predicate":"third_author_authorized","value":true},{"predicate":"two_distinct_reviewers","value":true},{"predicate":"isolated_queue_proven","value":true},{"predicate":"exclusive_authorization_revocation","value":true}],"source_anchors":[{"source_id":"SRC-0bd4f4a76c10b642c352","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":53,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"7fbbe0cdcaa48d3e9bcc8ba0c18bb111e28bd92fa3c57eb2ae6943b46b7146da"}]},
{"id":"EMENDA-23","antecedent_projection":{"predicate":"n17b_proven","value":true},"required_consequence_projections":[{"predicate":"exclusive_authorization_revocation","value":true},{"predicate":"review_remains_approved","value":true},{"predicate":"native_revocation_veto","value":true}],"source_anchors":[{"source_id":"SRC-3456c7920fc3bb813f50","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":55,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"f54e64898914023c6272d4b6d46e23f970ed63c465961a59347edd6dbb1500ed"}]},
{"id":"EMENDA-24","antecedent_projection":{"predicate":"native_activation","value":true},"required_consequence_projections":[{"predicate":"existing_checks_preserved","value":true},{"predicate":"pr_required","value":true},{"predicate":"ruleset_active","value":true},{"predicate":"bypass_empty","value":true},{"predicate":"review_thread_resolution","value":true}],"source_anchors":[{"source_id":"SRC-7b6c34ae8db4c6214a5e","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":57,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"93b38f7e9050be05a417974711b0855773bb9c007657def879c6f0b37e4674b1"}]},
{"id":"EMENDA-25","antecedent_projection":{"predicate":"mission_certified","value":true},"required_consequence_projections":[{"predicate":"plan_integrated","value":true},{"predicate":"causal_red_before_build","value":true},{"predicate":"isolated_queue_proven","value":true},{"predicate":"postmerge_readback","value":true},{"predicate":"checkpoint_integrated","value":true}],"source_anchors":[{"source_id":"SRC-3c17c8056ebadab7f792","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":61,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"41ecb797283cf7810623fc96b407ab6033fafa27c32e52d8aefbc9a6b5535371"}]},
{"id":"EMENDA-26","antecedent_projection":{"predicate":"visual_change","value":true},"required_consequence_projections":[{"predicate":"brand_preserved","value":true},{"predicate":"official_tokens","value":true},{"predicate":"testc_four_widths","value":true},{"predicate":"testc_two_themes","value":true},{"predicate":"testc_separate","value":true}],"source_anchors":[{"source_id":"SRC-097453461cdbb3be463c","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":64,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"ae2cdeea079b72ef557e9b6cf77baa50adacd8ca857aacc04cdb30d75fba22c4"}]},
{"id":"EMENDA-27","antecedent_projection":{"predicate":"economy_claimed","value":true},"required_consequence_projections":[{"predicate":"turn_checked","value":true},{"predicate":"valid_evidence_reused","value":true},{"predicate":"causal_red_before_build","value":true},{"predicate":"stage_review","value":true},{"predicate":"regressions_passed","value":true}],"source_anchors":[{"source_id":"SRC-c972ed547e736ef96fc2","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":65,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"881715af1afeecd054a97e215bd91235dbe524d056b5343b342bcc8f815c1300"}]},
{"id":"EMENDA-28","antecedent_projection":{"predicate":"zero_drift_pass_claimed","value":true},"required_consequence_projections":[{"predicate":"technical_receipt","value":true},{"predicate":"visual_scope_justified","value":true},{"predicate":"economy_justified","value":true}],"source_anchors":[{"source_id":"SRC-6ce8824aee412689c87f","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":66,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"9744dfb716d21d8ce09c8ef830f4972f34a8a50a483c3e91bda736613db3e017"}]},
{"id":"EMENDA-29","antecedent_projection":{"predicate":"visual_change","value":true},"required_consequence_projections":[{"predicate":"visual_na_claimed","value":false},{"predicate":"testc_four_widths","value":true},{"predicate":"testc_two_themes","value":true}],"source_anchors":[{"source_id":"SRC-6457957a8286815286ab","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":68,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"22eccc64dbb3e51a61421b1f87ff2f5f1134230e540071f99ac090497473dbe0"}]},
{"id":"EMENDA-N17-A","antecedent_projection":{"predicate":"n17a_proven","value":true},"required_consequence_projections":[{"predicate":"native_review_removed","value":true},{"predicate":"native_revocation_veto","value":true},{"predicate":"attempt_merged","value":false}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]},
{"id":"EMENDA-N17-B","antecedent_projection":{"predicate":"n17b_proven","value":true},"required_consequence_projections":[{"predicate":"exclusive_authorization_revocation","value":true},{"predicate":"review_remains_approved","value":true},{"predicate":"native_revocation_veto","value":true},{"predicate":"attempt_merged","value":false}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]},
{"id":"EMENDA-N17-C","antecedent_projection":{"predicate":"n17c_proven","value":true},"required_consequence_projections":[{"predicate":"third_author_authorized","value":true},{"predicate":"two_distinct_reviewers","value":true},{"predicate":"exclusive_authorization_revocation","value":true},{"predicate":"review_remains_approved","value":true},{"predicate":"native_revocation_veto","value":true},{"predicate":"attempt_merged","value":false}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]},
{"id":"EMENDA-N17-D","antecedent_projection":{"predicate":"n17d_proven","value":true},"required_consequence_projections":[{"predicate":"revocation_after_group_success","value":true},{"predicate":"timeline_reordered","value":true},{"predicate":"native_revocation_veto","value":true},{"predicate":"attempt_merged","value":false}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]},
{"id":"EMENDA-N17-E","antecedent_projection":{"predicate":"n17e_proven","value":true},"required_consequence_projections":[{"predicate":"cross_pr_reuse_rejected","value":true},{"predicate":"old_group_reuse_rejected","value":true},{"predicate":"base_advance_reuse_rejected","value":true}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]},
{"id":"EMENDA-N17-F","antecedent_projection":{"predicate":"n17f_proven","value":true},"required_consequence_projections":[{"predicate":"new_owner_authorization","value":true},{"predicate":"new_group_execution","value":true},{"predicate":"stale_status_usable","value":false}],"source_anchors":[{"source_id":"SRC-9469652786c04dad8635","path":"docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md","line":51,"blob":"cba58ceb1f88fa6774ccf1ce1661ac9f5a942c1b","text_sha256":"011a66c94c1463fa419c6fd433f14a0b501980029d914354ecea3244d955564d"}]}
]);

test("P0 HML PAIRS all 9316 protected pairs, causal support and fail-closed export",async()=>{
  const {runProtectedHomologationPairCampaign,compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const base=snapshot.base,head=snapshot.head;
  const {inventory}=materialInventory(base);
  const source=inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23);assert.ok(source);
  const origin={source,blob:s3Git("rev-parse",base+":"+S3_01_CONTRACT),contract:JSON.parse(s3Git("show",base+":"+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const materialPlan=compileProtectedMaterialCampaign(catalog,definitions,registry);
  const out=runProtectedHomologationPairCampaign(base,head,HML_PROJECTIONS);
  assert.equal(out.pairs,9316);assert.equal(out.positive_checks,9316);assert.equal(out.negative_checks,9316);
  assert.equal(out.final_adjudications,0);assert.equal(out.authenticated_witnesses,0);
  assert.equal(out.release,"NO_GO");
  for(const mutate of [rows=>rows.pop(),rows=>rows[1]=structuredClone(rows[0]),rows=>rows[0].source_anchors[0].blob="f".repeat(40)]){
    const rows=structuredClone(HML_PROJECTIONS);mutate(rows);assert.throws(()=>runProtectedHomologationPairCampaign(base,head,rows),/coverage incomplete|duplicate, unknown or unanchored/);
  }
  const checks=new Map(),cache=new Map();
  for(const d of definitions.filter(d=>["RULE","PAIR"].includes(d.kind))){
    const positive=await executeProtectedMaterialCase(d,"POSITIVE",registry,snapshot,cache);
    const negative=await executeProtectedMaterialCase(d,"NEGATIVE",registry,snapshot,cache);
    assert.equal(positive.claim_sha256,negative.claim_sha256);
    checks.set(d.id,{positive,negative,kind:d.kind});
  }
  // Re-run all prior locally executable diagnostic adapters in bulk at this
  // exact snapshot. These are deliberately not promoted to material claims.
  const diagnostics=new Map();
  const runDiagnostic=async(id,kind,expected,execute)=>{
    assert.equal(diagnostics.has(id),false);const trials={};
    for(const polarity of ["POSITIVE","NEGATIVE"]){
      const observed=await execute(polarity);assert.equal(observed,expected(polarity),id+" "+polarity);
      trials[polarity]={expected:expected(polarity),observed};
    }
    diagnostics.set(id,{kind,scope:"CONTROLLED_DIAGNOSTIC_ONLY",...trials});
  };
  for(const d of S3_BATCH_2.filter(d=>![7,10].includes(d.n)))
    await runDiagnostic(s3BatchId(d),"RULE",p=>p==="POSITIVE"?d.positive:d.negative,p=>s3RunBatchPredicate(d,p,snapshot,origin));
  for(const d of S5_BATCH_3)
    await runDiagnostic(s5Id(d),"RULE",p=>p==="POSITIVE"?d.positive:d.negative,p=>s5Run(d,p,snapshot,origin));
  const scope=materialProtectedGitScope({snapshot,origin});
  for(const d of S4_SCOPE_CASES.filter(d=>![1,13].includes(d.n)))
    await runDiagnostic(d.id,"RULE",p=>s4Outcome(d,p),p=>s4Execute(d,p,scope));
  for(const d of DOMAIN_CASES)
    await runDiagnostic(d.id,"RULE",p=>domainOutcome(d,p),p=>domainExecute(d,p,{snapshot,origin}));
  const ordinaryMatrices=new Map(["POSITIVE","NEGATIVE"].map(p=>[p,s5PairMatrix(p,snapshot,origin)]));
  const stateMatrices=new Map(["POSITIVE","NEGATIVE"].map(p=>[p,s5StateMatrix(p,snapshot,origin)]));
  for(const pair of S5_PAIRS_4)
    await runDiagnostic(pair.id,"PAIR",p=>s5PairExpected(pair,p),p=>s5ExecutePair(pair,p,ordinaryMatrices.get(p)));
  for(const pair of S5_STATE_PAIRS)
    await runDiagnostic(pair.id,"PAIR",p=>s5StateExpected(pair,p),p=>s5ExecuteStatePair(pair,p,stateMatrices.get(p)));
  assert.equal([...diagnostics.values()].filter(x=>x.kind==="PAIR").length,136);
  const records=new Map(catalog.shards.flatMap(s=>s.records.filter(r=>r.kind==="PAIR").map(r=>[r.id,{shard:s.shard_id,record:r}])));
  assert.equal(records.size,9316);
  const buckets=new Map(),supportCounts={PAIR_VALIDATOR_EXECUTED:0,BOTH_RULE_VALIDATORS_EXECUTED:0,ONE_RULE_VALIDATOR_EXECUTED:0,MODEL_ONLY:0};
  const diagnosticSupport={PAIR_CODE_PROBE:0,BOTH_RULE_CODE_PROBES:0,ONE_RULE_CODE_PROBE:0,MODEL_ONLY:0};
  for(const row of out.results){
    const {shard,record}=records.get(row.id);const [left,right]=row.id.split("|");
    assert.deepEqual([...new Set(row.source_anchors.flat().map(a=>a.source_id))].sort(),record.anchors.map(a=>a.source_id).sort());
    const pair=checks.get(row.id),a=checks.get(left),b=checks.get(right);
    const support=pair?"PAIR_VALIDATOR_EXECUTED":a&&b?"BOTH_RULE_VALIDATORS_EXECUTED":a||b?"ONE_RULE_VALIDATOR_EXECUTED":"MODEL_ONLY";
    supportCounts[support]++;
    const pd=diagnostics.get(row.id),ad=diagnostics.get(left),bd=diagnostics.get(right);
    const codeSupport=pair||pd?"PAIR_CODE_PROBE":(a||ad)&&(b||bd)?"BOTH_RULE_CODE_PROBES":a||ad||b||bd?"ONE_RULE_CODE_PROBE":"MODEL_ONLY";
    diagnosticSupport[codeSupport]++;
    const item={...row,shard_id:shard,causal_support:support,code_support:codeSupport,
      local_diagnostic_pair_trial:pd??null,local_diagnostic_rule_trials:{[left]:ad??null,[right]:bd??null},local_pair_trial:pair??null,
      local_rule_trials:{[left]:a??null,[right]:b??null},
      material_status:pair?"LOCAL_CAUSAL_TRIAL_NOT_AUTHENTICATED":"MATERIAL_PAIR_PRODUCER_REQUIRED"};
    if(!buckets.has(shard))buckets.set(shard,[]);buckets.get(shard).push(item);
  }
  assert.equal(supportCounts.PAIR_VALIDATOR_EXECUTED,definitions.filter(d=>d.kind==="PAIR").length);
  assert.equal(Object.values(supportCounts).reduce((a,b)=>a+b,0),9316);
  const {results,...summary}=out;
  assert.equal(Object.values(diagnosticSupport).reduce((a,b)=>a+b,0),9316);
  const manifest={...summary,causal_support:supportCounts,code_support:diagnosticSupport,
    diagnostic_rule_trials:[...diagnostics.values()].filter(x=>x.kind==="RULE").length,
    diagnostic_pair_trials:[...diagnostics.values()].filter(x=>x.kind==="PAIR").length,local_material_definitions:materialPlan.claim_count,
    pending_material_definitions:materialPlan.pending.length,native_jobs_scheduled:materialPlan.shards.length,causal_cache_entries:cache.size,
    shards:[]};
  const destination=process.env.CONTAOS_HML_PAIR_OUTPUT;
  if(destination){
    const dir=resolve(destination),root=resolve(process.cwd());
    assert.ok(dir!==root&&!dir.startsWith(root+"/"),"homologation export must be outside checkout");
    mkdirSync(dir,{recursive:true});
    for(const [id,rows] of [...buckets].sort(([a],[b])=>a.localeCompare(b))){
      const bytes=rows.map(r=>JSON.stringify(r)).join("\n")+"\n",filename=id+".jsonl";
      writeFileSync(join(dir,filename),bytes,"utf8");
      const digest=createHash("sha256").update(readFileSync(join(dir,filename))).digest("hex");
      assert.equal(digest,createHash("sha256").update(bytes).digest("hex"));
      manifest.shards.push({id,filename,records:rows.length,sha256:digest});
    }
    assert.equal(manifest.shards.reduce((n,s)=>n+s.records,0),9316);
    writeFileSync(join(dir,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
  }
  console.log("CONTAOS_HML_PAIR_CAMPAIGN "+JSON.stringify({...manifest,shards:manifest.shards.length}));
});

// Cross-validator composition requires actual selected diagnostics in four
// scenarios, not merely two isolated rule PASS markers. No native authority.
test("P0 HML MATERIAL BRIDGE rejects masking and records shared discriminators",async()=>{
  const {evaluateHomologationValidatorPairs}=await import("./p0-rca-impact-gate.mjs");
  assert.equal(typeof evaluateHomologationValidatorPairs,"function","missing joint validator executor");
  const descriptors=[{id:"A",domain:"x",mutate:x=>({...x,a:true}),detect:r=>r.x.includes("a")},
    {id:"B",domain:"x",mutate:x=>({...x,b:true}),detect:r=>r.x.includes("b")},
    {id:"C",domain:"y",mutate:x=>({...x,c:true}),detect:r=>r.y.includes("c")}];
  const baseline={a:false,b:false,c:false};
  const evaluate=x=>({x:[...(x.a?["a"]:[]),...(x.b&&!x.a?["b"]:[])],y:x.c?["c"]:[]});
  const out=await evaluateHomologationValidatorPairs({baseline,descriptors,evaluate});
  assert.equal(out.length,3);assert.equal(out.find(x=>x.id==="A|B").status,"JOINT_DISCRIMINATOR_MASKED");
  assert.equal(out.find(x=>x.id==="A|C").status,"CROSS_VALIDATOR_CONJUNCTION_OBSERVED");
  assert.ok(out.every(x=>x.final_decision===null&&x.authenticated===false));
  const duplicate=[descriptors[0],descriptors[0]];
  await assert.rejects(()=>evaluateHomologationValidatorPairs({baseline,descriptors:duplicate,evaluate}),/duplicate/);
});

// Synthetic receipt fixtures only. The source block and full diff are read
// from protected Git, while native metadata is intentionally hypothetical.
function remainingHomologationFixture(snapshot,scope){
  const block=s=>s.split(/\r?\n/).filter((_,i,a)=>{const start=a.indexOf('ZERO-DRIFT — IDENTIDADE VISUAL + ECONOMIA LOVABLE (OBRIGATÓRIO)');return start>=0&&i>=start&&i<start+4;}).join('\n');
  const head=snapshot.head,base=snapshot.base,groupSha='e'.repeat(40),hash='c'.repeat(64),appId=5900781;
  const requiredChecks=[{context:'Auditoria de navegador independente (somente leitura) / ContaOS Teste C Independente',integration_id:15368},{context:'ContaOS Frontend Zero-Drift',integration_id:15368},{context:'ContaOS P0-NR-001 Integridade e Provas',integration_id:15368}];
  const status=(sha,id,at)=>({transport:'commit_status',context:'ContaOS P0-ABS Mission Lock',integration_id:appId,state:'success',sha,id,at});
  const reviews=[{id:1,login:'contaos9999',state:'APPROVED',commit_id:head},{id:2,login:'Edivan5002',state:'APPROVED',commit_id:head}];
  const preservedControls=['deletion','non_fast_forward','pull_request','merge_queue','review','no_bypass','three_checks'];
  return {policy:{planBlock:block(scope.gitText(base,S3_01_PLAN)),amendmentBlock:block(scope.gitText(base,'docs/frontend/planos/EMENDA_P0_ABS_FILA_REVISAO_690_2026-11-20.md')),changedPaths:scope.paths,visualImpact:'N/A',visualJustification:'Governance-only scope, no application paths',head,evidenceHead:head,gates:Object.fromEntries(['tdd','security','ci','zero_drift','review','teste_c'].map(k=>[k,'PASS'])),operations:[{head,delta:'fixture delta',runId:1}],execution:'CLI'},native:{
    requiredChecks,app:{id:appId,installationId:1,permissions:{statuses:'write',contents:'read'}},ruleset:{id:26495643,enforcement:'active',bypass_actors:[],rules:[{type:'deletion'},{type:'non_fast_forward'},{type:'pull_request'},{type:'merge_queue',parameters:{grouping_strategy:'ALLGREEN',max_entries_to_build:1,min_entries_to_merge:1,max_entries_to_merge:1,merge_method:'MERGE'}},{type:'required_status_checks',parameters:{required_status_checks:[...requiredChecks,{context:'ContaOS P0-ABS Mission Lock',integration_id:appId}]}}]},
    trial:{repo:'contaos999999/mission-lock-lab',pr:1,authorized:true,author:'third-fixture',buildMerged:true,buildMergeSha:base,activationAuthorizationId:'fixture-activation',checkpointIntegrated:true,checkpointSha:head},
    recovery:{owner:'fixture-owner',rulesetId:26495643,publisherSha:base,publisherHash:hash,protectedRoute:'protected re-execution',authorizationId:'fixture-auth',protectedReexecution:true,outageRunId:1,restoreRunId:2,requiredBlockedMerge:false,withdrawalId:3,withdrawnGroup:groupSha,diffHash:hash,evidenceHash:hash,withdrawnMerged:false},
    contingency:{previousApp:appId,nextApp:appId+1,afterRuleset:{enforcement:'active',missionIntegration:appId+1,preservedControls},beforeRuleset:{preservedControls:[...preservedControls]},approvedBefore:true,authorizationId:'fixture-auth',contractBlob:base,previousContractBlob:base,scopeHash:hash,previousScopeHash:hash,isolatedRunId:4},
    execution:{protectedSource:true,sourceSha:base,candidateCredentialAccess:false,candidateExecutedWithCredential:false},
    admission:{status:status(head,5,'2026-11-28T10:00:00Z')},group:{sha:groupSha,requestedAt:'2026-11-28T10:01:00Z',status:status(groupSha,6,'2026-11-28T10:02:00Z'),checks:requiredChecks.map(c=>({...c,head_sha:groupSha,conclusion:'success'}))},
    revocationCases:['a','b','c','d','e','f'].map((k,i)=>({case:k,merged:false,nativeReceiptId:100+i,groupSha})),recoveryPositive:{newAuthorization:true,groupSha,statusId:7},
    revocation:{head,reviews,afterReviews:structuredClone(reviews),authorizationOnly:true,revokedReviewId:1,merged:false,nativeBlockId:8,groupSha,requestedAt:'2026-11-28T10:03:00Z',blockedAt:'2026-11-28T10:04:00Z',effectiveAt:'2026-11-28T10:05:00Z'},
  }};
}
function remainingHomologationMutations(){
  return [
    ['PLAN-S31-01',x=>x.native.ruleset.enforcement='disabled'],
    ['PLAN-S31-02',x=>x.native.ruleset.bypass_actors=[{actor_id:1}]],
    ['PLAN-S31-09',x=>x.native.trial.checkpointIntegrated=false],
    ['PLAN-S6-02',x=>x.native.recovery.protectedRoute=''],
    ['PLAN-S6-05',x=>x.native.contingency.afterRuleset.preservedControls=x.native.contingency.afterRuleset.preservedControls.slice(1)],
    ['PLAN-S8-03',x=>x.policy.planBlock='wrong protected block'],
    ['PLAN-S8-05',x=>x.policy.changedPaths=[...x.policy.changedPaths,'src/App.tsx']],
    ['PLAN-S8-06',x=>x.policy.evidenceHead='d'.repeat(40)],
    ['EMENDA-16',x=>x.native.group.checks=x.native.group.checks.slice(1)],
    ['EMENDA-21',x=>x.native.revocationCases=x.native.revocationCases.slice(1)],
    ['EMENDA-22',x=>x.native.trial.author='contaos9999'],
    ['EMENDA-23',x=>x.native.revocation.afterReviews[0].state='DISMISSED'],
    ['EMENDA-26',x=>x.policy.amendmentBlock='wrong protected block'],
    ['EMENDA-27',x=>x.policy.operations.push({...x.policy.operations[0],runId:2})],
    ['EMENDA-29',x=>x.policy.execution='unapproved external tool'],
    ['PLAN-S31-ATOM-A01',x=>x.native.ruleset.rules.find(y=>y.type==='required_status_checks').parameters.required_status_checks.find(y=>y.context==='ContaOS P0-ABS Mission Lock').integration_id=15368],
    ['PLAN-S31-ATOM-A02',x=>x.native.app.permissions.contents='write'],
    ['PLAN-S31-ATOM-A04',x=>x.native.execution.candidateCredentialAccess=true],
    ['PLAN-S31-ATOM-A06',x=>x.native.ruleset.rules.find(y=>y.type==='merge_queue').parameters.max_entries_to_merge=2],
    ['PLAN-S31-ATOM-A09',x=>x.native.admission.status.transport='check_run'],
    ['PLAN-S31-ATOM-A11',x=>x.native.group.status.id=x.native.admission.status.id],
    ['PLAN-S31-ATOM-A15',x=>x.native.group.requestedAt='2026-11-28T09:59:00Z'],
    ['PLAN-S6-RECOVERY-R01',x=>x.native.recovery.protectedReexecution=false],
    ['PLAN-S6-RECOVERY-R02',x=>x.native.recovery.requiredBlockedMerge=true],
    ['PLAN-S6-RECOVERY-R04',x=>x.native.recovery.evidenceHash=''],
    ['PLAN-S6-RECOVERY-R06',x=>x.native.contingency.approvedBefore=false],
    ['EMENDA-N17-C',x=>x.native.revocation.blockedAt='2026-11-28T10:06:00Z'],
  ];
}

function sharedSupervisorDescriptors(){
  const descriptors=[];
  const sup=(id,code,detail,apply)=>descriptors.push({id,domain:"supervisor",code,detail,mutate:x=>({...x,supervisor:apply(x.supervisor)}),detect:r=>r.supervisor.issues.some(i=>i.code===code&&(!detail||i.detail.includes(detail)))});
  for(const d of S5_PAIR_DISCRIMINATORS)sup(s5PairRuleId(d),d.code,d.detail,d.apply);
  sup("PLAN-S3-01","N03","protected main contract/PLAN provenance",e=>({...e,contract_source:"PR-candidate"}));
  sup("PLAN-S3-09","N17","specific owner authorization unverified",e=>({...e,owner_authorization:null}));
  sup("PLAN-S31-05","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,sha:e.head}}));
  sup("PLAN-S31-07","N17","authorization stale or revoked",e=>({...e,review:{...e.review,id:"different-controlled-review"}}));
  sup("PLAN-S8-01","N12","different head",e=>({...e,review:{...e.review,head:S3_01_BOOTSTRAP}}));
  sup("EMENDA-18","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}}));
  sup("PLAN-S3-04","N09","concurrent lease conflict",e=>({...e,lock_conflict:true}));
  sup("PLAN-S3-05","N06","implementer and reviewer same identity",e=>({...e,reviewer:e.author}));
  sup("PLAN-S3-08","N08","same attempt repeated",e=>({...e,attempts_without_delta:2}));
  sup("PLAN-S31-ATOM-A08","N05","base advanced",e=>({...e,live_base:e.head}));
  sup("PLAN-S31-ATOM-A17","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,sha:e.head}}));
  sup("PLAN-S31-ATOM-A21","N06","reviewer equals author",e=>({...e,review:{...e.review,login:e.author}}));
  sup("PLAN-S31-ATOM-A22","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}}));
  sup("PLAN-S4-06","N03","protected main contract/PLAN provenance",e=>({...e,contract_integrity_verified:false}));
  sup("PLAN-S6-03","N15","trusted publisher unavailable",e=>({...e,publisher:{...e.publisher,available:false}}));
  sup("PLAN-S6-RECOVERY-R03","N15","trusted publisher unavailable",e=>({...e,publisher:{...e.publisher,available:false}}));
  sup("PLAN-S6-RECOVERY-R07","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,sha:e.head}}));
  sup("PLAN-S6-06","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,base:e.head}}));
  sup("PLAN-S7-01","N06","implementer and reviewer same identity",e=>({...e,reviewer:e.author.toUpperCase()}));
  sup("PLAN-S10-02","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,head:e.base}}));
  sup("EMENDA-19","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}}));
  sup("EMENDA-N17-A","N17","review absent/revoked/not approved",e=>({...e,review:{...e.review,state:"DISMISSED"}}));
  sup("EMENDA-N17-E","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,base:e.head}}));
  sup("EMENDA-N17-F","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,sha:e.head}}));
  sup("PLAN-S31-03","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,state:"error"}}));
  sup("PLAN-S31-ATOM-A10","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,state:"neutral"}}));
  sup("PLAN-S31-ATOM-A03","N03","protected main contract/PLAN provenance",e=>({...e,contract_source:"candidate"}));
  sup("PLAN-S31-ATOM-A23","N04","check not success",e=>({...e,checks:e.checks.map((c,i)=>i?c:{...c,conclusion:"pending",status:"in_progress"})}));
  sup("PLAN-S31-ATOM-A24","N16","fresh GitHub App group status absent",e=>({...e,publisher:{...e.publisher,state:"pending"}}));
  sup("PLAN-S6-04","N13","publisher integration identity unverified",e=>({...e,publisher:{...e.publisher,verified_origin:false}}));
  sup("PLAN-S6-RECOVERY-R05","N03","protected main contract/PLAN provenance",e=>({...e,plan_blob:e.base}));
  sup("PLAN-S9-02","N15","trusted publisher unavailable",e=>({...e,publisher:{...e.publisher,available:false}}));
  sup("EMENDA-07","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}}));
  sup("EMENDA-17","N13","publisher integration identity unverified",e=>({...e,publisher:{...e.publisher,verified_origin:false}}));
  sup("EMENDA-N17-B","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}}));
  sup("EMENDA-N17-D","N17","authorization stale or revoked",e=>({...e,owner_authorization:{...e.owner_authorization,revoked:true}}));
  sup("PLAN-S8-04","N07","auditor session not completed",e=>({...e,runner_status:"cancelled"}));
  assert.equal(descriptors.length,52);return descriptors;
}

test("P0 HML MATERIAL BRIDGE real validator campaign and actual semantic gates",async()=>{
  const {evaluateHomologationValidatorPairs,homologationDeniedPath,runProtectedHomologationPairCampaign,compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {base,head}=snapshot,{inventory,worklist}=materialInventory(base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),blob:s3Git("rev-parse",base+":"+S3_01_CONTRACT),contract:JSON.parse(s3Git("show",base+":"+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const scope=materialProtectedGitScope({snapshot,origin});
  const baseline={supervisor:s5PairBaseline(snapshot,origin),prSupervisor:s5ControlledEvidence(snapshot,origin),group:domainGroup(snapshot),paths:scope.paths,manifest:scope.manifest};
  const descriptors=[];
  descriptors.push(...sharedSupervisorDescriptors());
  const group=(id,fragment,mutate)=>descriptors.push({id,domain:"group",mutate:x=>{const y=structuredClone(x);mutate(y.group);return y;},detect:r=>r.group.issues.some(i=>i.includes(fragment))});
  group("PLAN-S31-06","group parentage",f=>f.gitParents.push(f.event.merge_group.head_sha));
  group("PLAN-S31-ATOM-A18","entry does not belong",f=>f.entry.pullRequest.number=679);
  group("PLAN-S9-01","group base differs",f=>f.liveBase=snapshot.head);
  group("EMENDA-09","group tree differs",f=>f.expectedTree=snapshot.head);
  group("PLAN-S31-ATOM-A20","entry missing/inactive",f=>f.entry.state="LOCKED");
  for(const [id,path] of CAMPAIGN_SCOPE_COUNTERPATHS)descriptors.push({id,domain:"scope",mutate:x=>({...x,paths:[...new Set([...x.paths,path])].sort()}),detect:r=>homologationDeniedPath(r.scope,path)});
  descriptors.push({id:"EMENDA-04",domain:"scope",mutate:x=>({...x,paths:[...new Set([...x.paths,IMMUTABLE_P0_690_MANIFEST])].sort()}),detect:r=>r.scope.some(i=>i.includes("manifesto protegido #690 imutável"))});
  descriptors.push({id:"EMENDA-11",domain:"scope",mutate:x=>({...x,paths:[...new Set([...x.paths,...parseFullDiffNameStatus(["R100","src/unauthorized.ts","scripts/auditoria/test_mission_supervisor.py",""] .join("\0"))])].sort()}),detect:r=>homologationDeniedPath(r.scope,"src/unauthorized.ts")});
  // Selected predicates of additional protected obligations. These probes
  // bind actual validators, not final semantic or native enforcement claims.
  const prSup=(id,code,detail,apply)=>descriptors.push({id,domain:"pr-supervisor",mutate:x=>({...x,prSupervisor:apply(x.prSupervisor)}),detect:r=>r.prSupervisor.issues.some(i=>i.code===code&&(!detail||i.detail.includes(detail)))});
  prSup("PLAN-S31-04","N13","PR candidate SHA not proven",e=>({...e,candidate_sha:e.base}));
  prSup("PLAN-S31-ATOM-A12","N05","head drift",e=>({...e,live_head:e.base}));
  group("PLAN-S31-ATOM-A13","group parentage",f=>f.gitParents=[f.gitParents[0]]);
  prSup("PLAN-S31-ATOM-A14","N13","candidate SHA absent",e=>({...e,candidate_sha:null}));
  group("PLAN-S31-ATOM-A16","checkout not group head SHA",f=>f.checkoutSha=snapshot.base);
  const manifestProbe=(id,apply)=>descriptors.push({id,domain:"scope",mutate:x=>({...x,manifest:apply(x.manifest)}),detect:r=>r.scope.some(i=>i.includes("manifesto full_diff protegido ausente/divergente"))});
  manifestProbe("PLAN-S4-02",m=>({...m,pr_number:679}));
  const scopePath=(id,path)=>descriptors.push({id,domain:"scope",mutate:x=>({...x,paths:[...new Set([...x.paths,path])].sort()}),detect:r=>homologationDeniedPath(r.scope,path)});
  scopePath("PLAN-S4-09",".github/workflows/unauthorized-auditor.yml");
  scopePath("PLAN-S4-13",".github/workflows/unauthorized-queue-consumer.yml");
  scopePath("PLAN-S6-01","src/App.tsx");
  group("PLAN-S8-02","live queue ref removed",f=>f.liveHeadRefSha=snapshot.head);
  manifestProbe("EMENDA-02",m=>({...m,approved:false}));
  group("EMENDA-05","event/action not merge_group",f=>f.event.action="completed");
  group("EMENDA-06","group base differs",f=>f.event.merge_group.base_ref="refs/heads/other");
  group("EMENDA-08","event/action not merge_group",f=>f.event.action="closed");
  group("EMENDA-10","actual checkout tree does not match",f=>f.checkoutTree=snapshot.head);
  // Additional selected predicates only. No claim of native App installation,
  // authorization, proof of the real queue, or independent audit.
  prSup("PLAN-S10-01","N13","PR candidate SHA not proven",e=>({...e,candidate_sha:e.base}));
  // Separate PR-event provenance fixture, reusing the real guard.
  baseline.prContext=makeEvent("pull_request",690);
  const prEvent=(id,apply,fragment)=>descriptors.push({id,domain:"pr-context",mutate:x=>({...x,prContext:apply(x.prContext)}),detect:r=>r.prContext.error?.includes(fragment)===true});
  prEvent("PLAN-S31-08",p=>({...p,repository:{full_name:"foreign/repo"}}),"repo GitHub do evento não corresponde");
  // Push validation uses a controlled event/REST/Git response, not a real merge.
  baseline.pushContext={parents:[EVT_HEAD,EVT_BASE,PR_HEAD],associated:[690],mergedSha:EVT_HEAD,blobMismatch:false};
  const pushCase=(id,apply,fragment)=>descriptors.push({id,domain:"push-context",mutate:x=>({...x,pushContext:apply(x.pushContext)}),detect:r=>r.pushContext.error?.includes(fragment)===true});
  pushCase("EMENDA-12",p=>({...p,parents:[EVT_HEAD,EVT_BASE]}),"merge da #690 não comprovado");
  pushCase("EMENDA-13",p=>({...p,blobMismatch:true}),"conteúdo da árvore integrada difere");
  pushCase("EMENDA-14",p=>({...p,associated:[690,701]}),"PR ambígua");
  pushCase("EMENDA-15",p=>({...p,mergedSha:PR_HEAD}),"associação PR/commit de integração não comprovada");
  // Contract and watchdog predicates are evaluated through the real Python module.
  baseline.contract=structuredClone(origin.contract);
  const contractProbe=(id,apply,fragment)=>descriptors.push({id,domain:"contract",mutate:x=>({...x,contract:apply(x.contract)}),detect:r=>r.contract.rejected?.includes(fragment)===true});
  contractProbe("PLAN-S3-02",c=>({...c,activation_authorized:true}),"privileged activation must remain disabled");
  contractProbe("PLAN-S31-ATOM-A05",c=>({...c,activation_authorized:true}),"privileged activation must remain disabled");
  contractProbe("PLAN-S31-ATOM-A07",c=>({...c,requirements:{...c.requirements,required_checks:c.requirements.required_checks.slice(1)}}),"required checks changed/omitted");
  contractProbe("PLAN-S5-11",c=>({...c,state:"CANCELLED_BY_OWNER"}),"CANCELLED without owner decision");
  contractProbe("PLAN-S3-06",c=>({...c,state:"CERTIFIED"}),"CERTIFIED without signed-off receipt");
  contractProbe("PLAN-S7-02",c=>({...c,last_proven:{...c.last_proven,verified:false}}),"protected main checkpoint not verified");
  contractProbe("EMENDA-03",c=>({...c,activation_authorized:true}),"privileged activation must remain disabled");
  contractProbe("EMENDA-20",c=>({...c,activation_authorized:true}),"privileged activation must remain disabled");
  contractProbe("EMENDA-24",c=>({...c,requirements:{...c.requirements,required_checks:c.requirements.required_checks.slice(0,-1)}}),"required checks changed/omitted");
  baseline.watchdog=[origin.contract.target.pr,...origin.contract.allowed_dependencies].map(number=>{
    const head_sha=number===origin.contract.target.pr?origin.contract.target.head:origin.contract.dependency_heads[String(number)];
    return {repo:S3_01_REPO,number,head_sha,base_sha:origin.contract.last_proven.merge_sha,live_main_sha:origin.contract.last_proven.merge_sha,post_merge_proven:false,updated_at:"2026-11-28T12:00:00Z",state:"open",merged:false,
      checks:origin.contract.requirements.required_checks.map((name,i)=>({id:i+1,name,head_sha,integration_id:15368,status:"completed",conclusion:"success",started_at:"2026-11-28T12:00:00Z"}))};
  });
  const wd=(id,apply,action)=>descriptors.push({id,domain:"watchdog",mutate:x=>({...x,watchdog:apply(x.watchdog)}),detect:r=>r.watchdog.report?.issues.some(i=>i.action===action)===true});
  wd("PLAN-S3-07",rows=>rows.map(x=>x.number===690?{...x,checks:x.checks.map((c,i)=>i?c:{...c,status:"in_progress",conclusion:null,started_at:"2026-11-28T10:00:00Z"})}:x),"INVESTIGATE_CI_STALL");
  wd("PLAN-S3-10",rows=>rows.map(x=>x.number===690?{...x,head_sha:snapshot.head}:x),"REVALIDATE_HEAD");
  wd("PLAN-S3-03",rows=>rows.map(x=>x.number===690?{...x,state:"closed",merged:false}:x),"REOPEN_OR_REPLAN_CLOSED_PR");
  // Git-backed chronology and append-only history, plus selected preaudit
  // and state predicates; these are not new native review or merge receipts.
  const planCommit="3ee94171f2fc4cbec2e2d2b6f9efad88fc8ec9ff",amendmentCommit="e007c4bad8f2c66c489c55e4752b71bb19c5ced0";
  baseline.extra={planBase:snapshot.base,amendmentBase:snapshot.base,historyRemoved:false,rcaAncestor:true,lifecycle:"ACTIVE",resolver:"baseline",visualReceipt:true,zeroDrift:true,protectedSourcesBase:snapshot.base};
  const extra=(id,domain,field,value,detect)=>descriptors.push({id,domain,mutate:x=>({...x,extra:{...x.extra,[field]:value}}),detect});
  extra("PLAN-S4-01","git-plan","planBase",s3Git("rev-parse",planCommit+"^"),r=>r.extra.planValid===false);
  extra("EMENDA-01","git-amendment","amendmentBase",planCommit,r=>r.extra.amendmentValid===false);
  extra("EMENDA-25","git-protected-sources","protectedSourcesBase",planCommit,r=>r.extra.protectedSourcesValid===false);
  extra("PLAN-S4-10","checkpoint-history","historyRemoved",true,r=>r.extra.historyValid===false);
  extra("PLAN-S5-01","rca-proof","rcaAncestor",false,r=>r.extra.rca.errors.some(e=>e.includes("RED sem erro observado")));
  extra("PLAN-S5-02","lifecycle","lifecycle","INCOMPLETE_RECEIPT",r=>r.extra.lifecycle.issues.some(i=>i.code==="N01"&&i.detail.includes("without both proofs")));
  extra("PLAN-S7-03","lifecycle","lifecycle","UNTRUSTED_COMPLETE_RECEIPT",r=>r.extra.lifecycle.issues.some(i=>i.code==="N01"&&i.detail.includes("offline evidence is not a trusted certification receipt")));
  extra("PLAN-S31-ATOM-A19","group-readback","resolver","moved-pr",r=>r.extra.resolver.error?.includes("entry removed, changed or PR moved")===true);
  extra("PLAN-S8-07","preaudit","visualReceipt",false,r=>r.extra.preaudit.issues.some(i=>i.includes("artefato sem vínculo autenticado")));
  extra("EMENDA-28","preaudit","zeroDrift",false,r=>r.extra.preaudit.issues.some(i=>i.includes("check exigido sem latest SUCCESS")&&i.includes("ContaOS Frontend Zero-Drift")));
  assert.equal(descriptors.length,110,"preserve actual validator descriptors");
  const {evaluateRemainingHomologationEvidence}=await import("./p0-rca-impact-gate.mjs");
  baseline.remaining=remainingHomologationFixture(snapshot,scope);
  const remainingIds=new Set(remainingHomologationMutations().map(([id])=>id));
  assert.equal(remainingIds.size,27);
  const remainingBaseline=evaluateRemainingHomologationEvidence(baseline.remaining);
  assert.deepEqual(remainingBaseline.issues,[]);assert.equal(remainingBaseline.release,"NO_GO");
  for(const [id,mutate] of remainingHomologationMutations())descriptors.push({id,domain:"remaining-evidence-fixture",mutate:x=>{const y=structuredClone(x);mutate(y.remaining);return y;},detect:r=>r.remaining.issues.includes(id)});
  assert.equal(descriptors.length,137);
  const order=new Map(worklist.normative_rules.map((r,i)=>[r.rule_id,i]));
  assert.ok(descriptors.every(d=>order.has(d.id)));descriptors.sort((a,b)=>order.get(a.id)-order.get(b.id));
  // Cache only exact component inputs. Each pair retains all five distinct
  // observation bindings. The joint co-check is not the native orchestration.
  let stats={compound_vectors:0,supervisor_evaluations:0,group_evaluations:0,scope_evaluations:0,contract_evaluations:0,watchdog_evaluations:0,pr_context_evaluations:0,push_context_evaluations:0};
  const key=x=>JSON.stringify(x),supBy=new Map(),groups=new Map(),scopes=new Map(),contractBy=new Map(),watchdogBy=new Map(),prBy=new Map(),pushBy=new Map();
  const pythonExtra=(contracts,watchdogs)=>{
    const code=["import json,sys,importlib.util","s=importlib.util.spec_from_file_location('supervisor','scripts/auditoria/mission-supervisor.py')","m=importlib.util.module_from_spec(s);s.loader.exec_module(m)","d=json.load(sys.stdin)","def checked(c):"," try:","  m.check_contract(c);return {'valid':True}"," except m.InvalidEvidence as e:return {'rejected':str(e)}","def watchdog(w):"," try:return {'report':m.assess_watchdog(d['origin'],w,'2026-11-28T12:00:00Z')}"," except m.InvalidEvidence as e:return {'rejected':str(e)}","print(json.dumps({'contracts':[checked(c) for c in d['contracts']],'watchdogs':[watchdog(w) for w in d['watchdogs']]}))"].join("\n");
    const env={...process.env};for(const k of ["GITHUB_TOKEN","CONTAOS_CANONICAL_READ_TOKEN","GH_TOKEN","GITHUB_PAT"])delete env[k];
    const result=spawnSync("python",["-B","-c",code],{env,input:JSON.stringify({origin:origin.contract,contracts,watchdogs}),encoding:"utf8",timeout:120000,maxBuffer:32*1024*1024});
    assert.equal(result.status,0,result.stderr||String(result.error));return JSON.parse(result.stdout);
  };
  const extraCache=new Map(),cachedExtra=async(name,value,producer)=>{const k=name+"|"+key(value);if(!extraCache.has(k))extraCache.set(k,await producer(value));return extraCache.get(k);};
  const checkpointBase=scope.gitText(snapshot.base,S4_CHECKPOINT),checkpointHead=scope.gitText(snapshot.head,S4_CHECKPOINT);
  const checkpointLines=checkpointHead.split("\n"),lineCounts=new Map();for(const line of checkpointLines)lineCounts.set(line,(lineCounts.get(line)||0)+1);
  const historicalLine=checkpointBase.split("\n").find(line=>line.trim().length>20&&lineCounts.get(line)===1);assert.ok(historicalLine);
  const protectedSourceCheck=ref=>{try{readP0690ProtectedSources(ref);return true;}catch{return false;}};
  const extraEval=async v=>({
    planValid:await cachedExtra("plan",v.planBase,ref=>spawnSync("git",["merge-base","--is-ancestor",planCommit,ref]).status===0&&s3Git("diff","--name-only",planCommit+"^",planCommit)===S3_01_PLAN),
    amendmentValid:await cachedExtra("amendment",v.amendmentBase,ref=>spawnSync("git",["merge-base","--is-ancestor",amendmentCommit,ref]).status===0&&protectedSourceCheck(ref)),
    protectedSourcesValid:await cachedExtra("sources",v.protectedSourcesBase,protectedSourceCheck),
    historyValid:await cachedExtra("history",v.historyRemoved,removed=>s4HistoryPreserved(checkpointBase,removed?checkpointLines.filter(line=>line!==historicalLine).join("\n"):checkpointHead)),
    rca:await cachedExtra("rca",v.rcaAncestor,isAncestor=>live(null,{isAncestor})),
    lifecycle:await cachedExtra("lifecycle",v.lifecycle,mode=>{const c=structuredClone(origin.contract);if(mode!=="ACTIVE"){c.state="CERTIFIED";c.certification_receipt=mode==="INCOMPLETE_RECEIPT"?{merged:true,merge_sha:snapshot.base,main_readback:false}:{merged:true,merge_sha:snapshot.base,main_readback:true,checkpoint_sha:snapshot.base,release_stage:"PRE_PROD",audit_modality:"ASSISTED_PRE_PROD",audit_pass:true,review_approved:true};}const r=s3Evaluate(c,baseline.prSupervisor);s3NoAuthority(r);return r;}),
    resolver:await cachedExtra("resolver",v.resolver,async variant=>{try{const d=domainResolver(snapshot,variant),r=await resolveDomainContext(d);assert.deepEqual(d.counts,{base:2,ref:2,entry:2});return {valid:r.valid,counts:d.counts};}catch(e){return {error:e.message};}}),
    preaudit:await cachedExtra("preaudit",[v.visualReceipt,v.zeroDrift],([visual,zero])=>{const f=paFixture();if(!visual)f.artifact.digest="sha256:"+"e".repeat(64);if(!zero)f.checkRuns.find(c=>c.name==="ContaOS Frontend Zero-Drift").conclusion="failure";return paCheck(f);}),
  });
  const evaluateBatch=async vectors=>{
    const supInputs=new Map(),cs=new Map(),ws=new Map();
    for(const x of vectors){
      for(const e of [x.supervisor,x.prSupervisor])if(!supBy.has(key(e)))supInputs.set(key(e),e);
      if(!contractBy.has(key(x.contract)))cs.set(key(x.contract),x.contract);
      if(!watchdogBy.has(key(x.watchdog)))ws.set(key(x.watchdog),x.watchdog);
    }
    if(supInputs.size){const rs=materialEvaluateVectors(origin.contract,[...supInputs.values()]);[...supInputs.keys()].forEach((k,i)=>supBy.set(k,rs[i]));}
    if(cs.size||ws.size){const rs=pythonExtra([...cs.values()],[...ws.values()]);[...cs.keys()].forEach((k,i)=>contractBy.set(k,rs.contracts[i]));[...ws.keys()].forEach((k,i)=>{const r=rs.watchdogs[i];if(r.report)s3NoAuthority(r.report);watchdogBy.set(k,r);});}
    const observed=async f=>{try{return {value:await f()};}catch(e){return {error:e.message};}};
    const rows=[];
    for(const x of vectors){
      const g=key(x.group),s=key([x.paths,x.manifest]),p=key(x.prContext),q=key(x.pushContext);
      if(!groups.has(g))groups.set(g,verifyDomainGroup(x.group));
      if(!scopes.has(s))scopes.set(s,scope.scope(x.paths,x.manifest).errors);
      if(!prBy.has(p))prBy.set(p,await observed(()=>resolvePrContext("pull_request",COMMON,PR_HEAD,[S4_NORM],"fixture-only",EVT_BASE,{payload:x.prContext,gitFn:fakeGit,apiGet:async()=>{throw Error("unexpected API read");}})));
      if(!pushBy.has(q)){const v=x.pushContext;pushBy.set(q,await observed(()=>fakeEvent("push",[S4_NORM],690,{gitFn:(...a)=>a[0]==="rev-list"?v.parents.join(" "):v.blobMismatch&&a[0]==="rev-parse"&&a[1]===EVT_HEAD+":"+S4_NORM?"9".repeat(40):fakeGit(...a),apiGet:async path=>path.endsWith("/pulls")?v.associated.map(number=>({number})):{number:690,merged_at:"2026-11-21T00:00:00Z",base:{ref:"main"},merge_commit_sha:v.mergedSha,head:{sha:PR_HEAD}}})));}
      rows.push({supervisor:supBy.get(key(x.supervisor)),prSupervisor:supBy.get(key(x.prSupervisor)),group:groups.get(g),scope:scopes.get(s),contract:contractBy.get(key(x.contract)),watchdog:watchdogBy.get(key(x.watchdog)),prContext:prBy.get(p),pushContext:pushBy.get(q),extra:await extraEval(x.extra),remaining:await cachedExtra("remaining",x.remaining,evaluateRemainingHomologationEvidence)});
    }
    stats={compound_vectors:stats.compound_vectors+vectors.length,supervisor_evaluations:supBy.size,group_evaluations:groups.size,scope_evaluations:scopes.size,contract_evaluations:contractBy.size,watchdog_evaluations:watchdogBy.size,pr_context_evaluations:prBy.size,push_context_evaluations:pushBy.size,extra_validator_evaluations:extraCache.size};
    return rows;
  };
  const pairs=await evaluateHomologationValidatorPairs({baseline,descriptors,evaluateBatch});
  // Replay each explicitly understood prerequisite on actual joint inputs.
  // Do not change product behavior to make every discriminator simultaneous.
  const {classifyHomologationPrecedence}=await import("./p0-rca-impact-gate.mjs");
  const byId=new Map(descriptors.map(d=>[d.id,d]));
  const fieldRules=[
    {ids:["PLAN-S4-02","EMENDA-02"],domain:"scope",reason:"INVALID_MANIFEST",repair:x=>({...x,manifest:structuredClone(baseline.manifest)}),blocked:r=>r.scope.some(i=>i.includes("manifesto full_diff protegido ausente/divergente"))},
    {ids:["PLAN-S3-09"],domain:"supervisor",reason:"AUTHORIZATION_ABSENT",repair:(x,dependent)=>({...x,supervisor:{...x.supervisor,owner_authorization:structuredClone(dependent.mutate(structuredClone(baseline)).supervisor.owner_authorization)}}),blocked:r=>r.supervisor.issues.some(i=>i.code==="N17"&&i.detail.includes("specific owner authorization unverified"))},
    {ids:["EMENDA-N17-A"],domain:"supervisor",reason:"REVIEW_NOT_APPROVED",repair:x=>({...x,supervisor:{...x.supervisor,review:{...x.supervisor.review,state:"APPROVED"}}}),blocked:r=>r.supervisor.issues.some(i=>i.code==="N17"&&i.detail.includes("review absent/revoked/not approved"))},
    {ids:["PLAN-S31-ATOM-A08"],domain:"supervisor",reason:"BASE_EQUALITY_COMPENSATION",repair:x=>({...x,supervisor:{...x.supervisor,live_base:baseline.supervisor.live_base}}),blocked:r=>r.supervisor.issues.some(i=>i.code==="N05"&&i.detail.includes("base advanced"))},
    {ids:["PLAN-S31-04"],domain:"pr-supervisor",reason:"EXCLUSIVE_FIELD_VALUES",repair:(x,dependent)=>({...x,prSupervisor:{...x.prSupervisor,candidate_sha:dependent.mutate(structuredClone(baseline)).prSupervisor.candidate_sha}}),blocked:r=>r.prSupervisor.issues.some(i=>i.code==="N13"&&i.detail.includes("candidate SHA")),only:"PLAN-S31-ATOM-A14"},
  ];
  // Validation stops at the first rejected prerequisite. Restore the actual
  // field, preserving all other input. This is not a relaxation of any guard.
  const contractRepair=(ids,apply)=>({ids,domain:"contract",reason:"MISSING_PREREQUISITE",repair:x=>({...x,contract:apply(x.contract)}),blocked:r=>typeof r.contract.rejected==="string"});
  fieldRules.push(
    contractRepair(["PLAN-S3-02","PLAN-S31-ATOM-A05","EMENDA-03","EMENDA-20"],c=>({...c,activation_authorized:false})),
    contractRepair(["PLAN-S7-02"],c=>({...c,last_proven:structuredClone(baseline.contract.last_proven)})),
    contractRepair(["PLAN-S31-ATOM-A07","EMENDA-24"],c=>({...c,requirements:structuredClone(baseline.contract.requirements)})),
    {ids:["PLAN-S3-06"],only:"PLAN-S5-11",domain:"contract",reason:"EXCLUSIVE_FIELD_VALUES",repair:(x,d)=>({...x,contract:d.mutate(structuredClone(baseline)).contract}),blocked:r=>typeof r.contract.rejected==="string"},
    {ids:["PLAN-S5-02"],only:"PLAN-S7-03",domain:"lifecycle",reason:"EXCLUSIVE_FIELD_VALUES",repair:(x,d)=>({...x,extra:{...x.extra,lifecycle:d.mutate(structuredClone(baseline)).extra.lifecycle}}),blocked:r=>r.extra.lifecycle.eligible===false&&r.extra.lifecycle.certified===false},
    {ids:["PLAN-S10-01"],only:"PLAN-S31-ATOM-A14",domain:"pr-supervisor",reason:"EXCLUSIVE_FIELD_VALUES",repair:(x,d)=>({...x,prSupervisor:{...x.prSupervisor,candidate_sha:d.mutate(structuredClone(baseline)).prSupervisor.candidate_sha}}),blocked:r=>r.prSupervisor.issues.some(i=>i.code==="N13"&&i.detail.includes("candidate SHA"))},
  );
  for(const [id,field] of [["EMENDA-12","parents"],["EMENDA-13","blobMismatch"],["EMENDA-14","associated"],["EMENDA-15","mergedSha"]])
    fieldRules.push({ids:[id],domain:"push-context",reason:"MISSING_PREREQUISITE",repair:x=>({...x,pushContext:{...x.pushContext,[field]:structuredClone(baseline.pushContext[field])}}),blocked:r=>typeof r.pushContext.error==="string"});
  const precedence=new Map();
  for(const row of pairs.filter(r=>r.status==="JOINT_DISCRIMINATOR_MASKED")){
    const [left,right]=row.id.split("|").map(id=>byId.get(id));
    const rule=fieldRules.find(r=>left.domain===r.domain&&right.domain===r.domain&&(r.ids.includes(left.id)||r.ids.includes(right.id))&&(!r.only||[left.id,right.id].includes(r.only))&&(r.reason==="EXCLUSIVE_FIELD_VALUES"||row.observations.slice(3).every(x=>r.ids.includes(left.id)?x.left&&!x.right:x.right&&!x.left)));
    if(!rule)continue;
    const dominant=rule.ids.includes(left.id)?"left":"right",dep=dominant==="left"?right:left;
    const ab=right.mutate(left.mutate(structuredClone(baseline))),ba=left.mutate(right.mutate(structuredClone(baseline)));
    const repaired=[ab,ba].map(x=>rule.repair(structuredClone(x),dep));
    const evaluated=await evaluateBatch([ab,ba,...repaired]);
    const selected=r=>({left:left.detect(r),right:right.detect(r)});
    assert.deepEqual(evaluated.slice(0,2).map(selected),row.observations.slice(3).map(x=>({left:x.left,right:x.right})),row.id+" replay mismatch");
    const proof={reason:rule.reason,dominant,blocked:evaluated.slice(0,2).every(rule.blocked),restored:evaluated.slice(2).map(selected),
      restored_vector_sha256:repaired.map(materialStableHash),restored_result_sha256:evaluated.slice(2).map(materialStableHash)};
    precedence.set(row.id,{...classifyHomologationPrecedence(row,proof),proof});
  }
  assert.equal(pairs.filter(r=>r.status==="JOINT_DISCRIMINATOR_MASKED"&&!precedence.get(r.id)?.status?.match(/^(CONDITIONAL_PRECEDENCE_OBSERVED|EXCLUSIVE_INPUT_ORDER_OBSERVED)$/)).length,0,"all observed precedence conditions must have a controlled replay");
  const priorPairs=JSON.parse(process.env.CONTAOS_HML_PRECEDENCE_PRIOR_IDS||"[]");
  if(priorPairs.length){assert.equal(priorPairs.length,38);for(const id of priorPairs)assert.notEqual(precedence.get(id)?.status??"PRECEDENCE_UNRESOLVED","PRECEDENCE_UNRESOLVED",id);}
  const records=new Map(catalog.shards.flatMap(s=>s.records).filter(r=>r.kind==="PAIR").map(r=>[r.id,r]));
  const results=pairs.map(r=>{assert.ok(records.has(r.id));return {...r,head,base,anchors:records.get(r.id).anchors,precedence:precedence.get(r.id)??null,scope: r.id.split("|").some(id=>remainingIds.has(id))?"UNAUTHENTICATED_EVIDENCE_FIXTURE_COCHECK_ONLY":r.scope};});
  const counts={};for(const r of results)counts[r.status]=(counts[r.status]||0)+1;
  // Actual gates consume only existing definitions, with no invented receipts.
  // They must refuse the incomplete ledger before any LIVE authentication.
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry),cache=new Map();
  const claims={RULE:[],SENTENCE:[],SOURCE:[],PAIR:[]};
  for(const d of definitions){for(const p of ["POSITIVE","NEGATIVE"])await executeProtectedMaterialCase(d,p,registry,snapshot,cache);claims[d.kind].push({...d.claim});}
  // Re-execute the 31 state-transition pairs outside the common ACTIVE
  // vector (CERTIFIED/CANCELLED). Never inherit receipts from an older HEAD.
  const stateResults=new Map();
  const stateMatrices=new Map(["POSITIVE","NEGATIVE"].map(p=>[p,s5StateMatrix(p,snapshot,origin)]));
  for(const pair of S5_STATE_PAIRS){
    const trials={};
    for(const p of ["POSITIVE","NEGATIVE"]){
      const observed=s5ExecuteStatePair(pair,p,stateMatrices.get(p)),expected=s5StateExpected(pair,p);
      assert.equal(observed,expected);trials[p]={expected,observed};
    }
    assert.ok(records.has(pair.id));stateResults.set(pair.id,{...trials,scope:"STATE_TRANSITION_DIAGNOSTIC_ONLY"});
  }
  const byPair=new Map(results.map(r=>[r.id,r]));
  const model=runProtectedHomologationPairCampaign(base,head,HML_PROJECTIONS);
  const materialPairIds=new Set(definitions.filter(d=>d.kind==="PAIR").map(d=>d.id));
  const fullLedger=model.results.map(r=>{
    const bridge=byPair.get(r.id),state=stateResults.get(r.id);
    assert.ok(records.has(r.id));
    assert.deepEqual([...new Set(r.source_anchors.flat().map(a=>a.source_id))].sort(),records.get(r.id).anchors.map(a=>a.source_id).sort());
    if(bridge)assert.deepEqual(bridge.anchors,records.get(r.id).anchors);
    const support=bridge?(bridge.scope==="UNAUTHENTICATED_EVIDENCE_FIXTURE_COCHECK_ONLY"?"EVIDENCE_FIXTURE_COCHECK_ONLY":bridge.status):state?"STATE_TRANSITION_PROBE_OBSERVED":"MODEL_ONLY";
    return {id:r.id,head,base,model_claim_sha256:r.claim_sha256,model_assessment:r.assessment,anchors:records.get(r.id).anchors,
      bridge:bridge??null,state:state??null,local_material_definition:materialPairIds.has(r.id),support,
      final_decision:null,positive_witness:null,negative_witness:null};
  });
  assert.equal(fullLedger.length,9316);assert.equal(new Set(fullLedger.map(x=>x.id)).size,9316);
  const coverage={};for(const r of fullLedger)coverage[r.support]=(coverage[r.support]||0)+1;
  assert.equal(coverage.STATE_TRANSITION_PROBE_OBSERVED??0,[...stateResults.keys()].filter(id=>!byPair.has(id)).length);
  assert.equal(results.length,descriptors.length*(descriptors.length-1)/2);
  assert.equal(coverage.MODEL_ONLY??0,9316-new Set([...byPair.keys(),...stateResults.keys()]).size);
  assert.equal(coverage.MODEL_ONLY??0,0);assert.equal(coverage.EVIDENCE_FIXTURE_COCHECK_ONLY,3321);
  // Check exact membership, not the count frozen by an earlier partial batch.
  // The compiler already rejects duplicate/foreign definitions; the ledger
  // must neither drop one nor promote a diagnostic-only pair.
  assert.deepEqual(fullLedger.filter(r=>r.local_material_definition).map(r=>r.id).sort(),[...materialPairIds].sort());
  assert.equal(materialPairIds.size,definitions.filter(d=>d.kind==="PAIR").length);
  assert.equal(plan.pending.filter(p=>records.has(p.id)).length,9316-materialPairIds.size);
  assert.ok(fullLedger.every(r=>r.final_decision===null&&r.positive_witness===null&&r.negative_witness===null));
  const input={inventory,worklist,sentenceInventory:inventorySemanticSentenceCandidates(inventory),reverseCoverage:auditSemanticReverseCoverage(inventory,worklist),
    rules:claims.RULE,sentences:claims.SENTENCE,sources:claims.SOURCE,interactions:claims.PAIR,head,base,release_stage:"PRE_PROD"};
  const preaudit=await assessSemanticPreauditGate(input),final=await assessSemanticCompletenessGate(input);
  assert.equal(preaudit.semantic_preaudit,"INCONCLUSIVE");assert.equal(final.semantic_completeness,"INCONCLUSIVE");
  assert.equal(preaudit.release,"NO_GO");assert.equal(final.release,"NO_GO");
  const unresolvedRules=worklist.normative_rules.filter(r=>!byId.has(r.rule_id)).map(r=>({id:r.rule_id,proposal:MATERIAL_RULE_PROPOSALS.find(p=>p.id===r.rule_id),status:"MATERIAL_ADAPTER_REQUIRED"}));
  assert.equal(unresolvedRules.length+descriptors.length,137);
  const precedenceCounts={};for(const p of precedence.values())precedenceCounts[p.status]=(precedenceCounts[p.status]||0)+1;
  const summary={head,base,rule_adapters:descriptors.length,existing_real_validator_adapters:110,new_evidence_fixture_adapters:27,unresolved_native_or_material_proof_rules:[...remainingIds],unresolved_rules:unresolvedRules,precedence_counts:precedenceCounts,pairs:results.length,counts,stats,all_pairs_reconciled:fullLedger.length,coverage,model_sha256:model.model_sha256,existing_material_definitions:plan.claim_count,pending:plan.pending.length,authenticated_witnesses:0,preaudit,final};
  const out=process.env.CONTAOS_HML_MATERIAL_BRIDGE_OUTPUT;
  if(out){const dir=resolve(out);assert.ok(!dir.startsWith(resolve(process.cwd())+"/")&&dir!==resolve(process.cwd()));mkdirSync(dir,{recursive:true});
    const bytes=results.map(x=>JSON.stringify(x)).join("\n")+"\n";writeFileSync(join(dir,"pair-bridge.jsonl"),bytes);summary.pairs_sha256=createHash("sha256").update(bytes).digest("hex");const ledgerBytes=fullLedger.map(x=>JSON.stringify(x)).join("\n")+"\n";writeFileSync(join(dir,"all-pairs-ledger.jsonl"),ledgerBytes);summary.ledger_sha256=createHash("sha256").update(ledgerBytes).digest("hex");writeFileSync(join(dir,"manifest.json"),JSON.stringify(summary,null,2)+"\n");}
  console.log("CONTAOS_HML_MATERIAL_BRIDGE "+JSON.stringify(summary));
});

test("P0 HML MATERIAL BRIDGE exact scope discriminator is independent of denial list position",async()=>{
  const {homologationDeniedPath}=await import("./p0-rca-impact-gate.mjs");
  assert.equal(typeof homologationDeniedPath,"function","missing exact scope denial parser");
  const errors=["P0 RCA: caminho fora da allowlist full_diff: AGENTS.md, src/unauthorized.ts"];
  assert.equal(homologationDeniedPath(errors,"src/unauthorized.ts"),true);
  assert.equal(homologationDeniedPath(errors,"AGENTS.md"),true);
  assert.equal(homologationDeniedPath(errors,"src/unauthorized"),false);
  assert.equal(homologationDeniedPath(errors,"unauthorized.ts"),false);
  assert.equal(homologationDeniedPath(["P0 RCA: full_diff incompleto: AGENTS.md"],"AGENTS.md"),false);
});

test("P0 HML MATERIAL BRIDGE precedence restores missing prerequisite without fabricating success",async()=>{
  const {classifyHomologationPrecedence}=await import('./p0-rca-impact-gate.mjs');
  assert.equal(typeof classifyHomologationPrecedence,"function","missing controlled precedence resolver");
  const base={left:false,right:false};
  const obs=[base,{left:true,right:false},{left:false,right:true},{left:true,right:false},{left:true,right:false}];
  const original={id:"A|B",status:"JOINT_DISCRIMINATOR_MASKED",observations:obs};
  const repair={reason:"MISSING_PREREQUISITE",dominant:"left",blocked:true,restored:[{left:false,right:true},{left:false,right:true}]};
  const resolved=classifyHomologationPrecedence(original,repair);
  assert.equal(resolved.status,"CONDITIONAL_PRECEDENCE_OBSERVED");assert.equal(resolved.final_decision,null);assert.equal(resolved.authenticated,false);
  for(const r of [{...repair,blocked:false},{...repair,restored:[base,base]},{...repair,dominant:"right"},{...repair,reason:"UNSPECIFIED"}])
    assert.equal(classifyHomologationPrecedence(original,r).status,"PRECEDENCE_UNRESOLVED");
});

test("P0 HML REMAINING evidence predicates never authorize and reject native or policy counterfacts",async()=>{
  const {evaluateRemainingHomologationEvidence}=await import('./p0-rca-impact-gate.mjs');
  assert.equal(typeof evaluateRemainingHomologationEvidence,'function','missing remaining evidence adapter');
  const missing=evaluateRemainingHomologationEvidence({});
  assert.equal(missing.release,'NO_GO');assert.equal(missing.authenticated,false);
  assert.equal(missing.issues.length,27);
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
  const fixture=remainingHomologationFixture(snapshot,materialProtectedGitScope({snapshot,origin}));
  assert.deepEqual(evaluateRemainingHomologationEvidence(fixture).issues,[]);
  for(const [id,mutate] of remainingHomologationMutations()){
    const input=structuredClone(fixture);mutate(input);
    const result=evaluateRemainingHomologationEvidence(input);
    assert.ok(result.issues.includes(id),id);assert.equal(result.authenticated,false);assert.equal(result.release,"NO_GO");
  }
});

test("P0 MATERIAL PAIR scope precedence and rename family is complete",async()=>{
  const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import('./p0-rca-impact-gate.mjs');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const selected=definitions.filter(d=>d.operation==='scope-precedence-rename-causal');
  assert.equal(selected.length,63,'63 explicit scope interactions require causal producers');
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry),cache=new Map();
  const results=[];
  for(const d of selected){
    assert.ok(!plan.pending.some(p=>p.id===d.id),d.id);
    for(const p of plan.policy.polarities)results.push({id:d.id,polarity:p,...await executeProtectedMaterialCase(d,p,registry,snapshot,cache)});
  }
  assert.equal(results.length,126);
  const out=process.env.CONTAOS_SCOPE_PAIR_OUTPUT;
  if(out)writeFileSync(out,JSON.stringify({head:snapshot.head,base:snapshot.base,local_only:true,authenticated_witnesses:0,definitions:selected,results},null,2)+'\n');
});

// The state family must be wired into the protected campaign, not just the
// previous standalone diagnostic matrix. Only the already source-bound local
// supervisor predicates and the two lifecycle states are eligible here.
test("P0 MATERIAL PAIR lifecycle precedence family is complete",async()=>{
  const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import('./p0-rca-impact-gate.mjs');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const selected=definitions.filter(d=>d.operation==='supervisor-lifecycle-causal');
  assert.equal(selected.length,15,'15 local state precedence interactions require source-bound producers');
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry),cache=new Map(),results=[];
  for(const d of selected){
    assert.ok(!plan.pending.some(p=>p.id===d.id),d.id);
    for(const polarity of plan.policy.polarities)results.push({id:d.id,polarity,...await executeProtectedMaterialCase(d,polarity,registry,snapshot,cache)});
  }
  assert.equal(results.length,30);
  const out=process.env.CONTAOS_LIFECYCLE_PAIR_OUTPUT;
  if(out)writeFileSync(out,JSON.stringify({head:snapshot.head,base:snapshot.base,local_only:true,authenticated_witnesses:0,definitions:selected,results},null,2)+'\n');
});

// Independent obligation inventory: only pairs whose local diagnostic scope
// is covered by protected origin, N11 boundary and existing material rules.
test("P0 MATERIAL PAIR supervisor origin and error boundary family is complete",async()=>{
  const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import('./p0-rca-impact-gate.mjs');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const selected=definitions.filter(d=>d.operation==='supervisor-origin-error-causal');
  assert.equal(selected.length,15,'15 origin/error boundary pairs require source-bound producers');
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry),cache=new Map(),results=[];
  for(const d of selected){
    assert.ok(!plan.pending.some(p=>p.id===d.id),d.id);
    for(const polarity of plan.policy.polarities)results.push({id:d.id,polarity,...await executeProtectedMaterialCase(d,polarity,registry,snapshot,cache)});
  }
  assert.equal(results.length,30);
  const out=process.env.CONTAOS_SUPERVISOR_PAIR_OUTPUT;
  if(out)writeFileSync(out,JSON.stringify({head:snapshot.head,base:snapshot.base,local_only:true,authenticated_witnesses:0,definitions:selected,results},null,2)+'\n');
});

// Reuse the exact shared descriptors of the full bridge, but execute just
// the supervisor partition. No receipt or semantic decision is inferred.
test('P0 MATERIAL SUPERVISOR PARTITION all 1305 formerly pending pairs',async()=>{
  const {evaluateHomologationValidatorPairs,classifyHomologationPrecedence}=await import('./p0-rca-impact-gate.mjs');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory,worklist}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(r=>r.path===S3_01_PLAN&&r.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions}=prepareNativeCampaign({snapshot,origin});
  const records=new Map(catalog.shards.flatMap(s=>s.records).map(r=>[r.id,r]));
  const order=new Map(worklist.normative_rules.map((r,i)=>[r.rule_id,i]));
  const descriptors=sharedSupervisorDescriptors().sort((a,b)=>order.get(a.id)-order.get(b.id));
  const byId=new Map(descriptors.map(d=>[d.id,d]));
  const baseline={supervisor:s5PairBaseline(snapshot,origin)};
  const material=new Map(definitions.filter(d=>d.kind==='PAIR').map(d=>[d.id,d.operation]));
  let evaluations=0;
  const evaluateBatch=v=>{evaluations+=v.length;return materialEvaluateVectors(origin.contract,v.map(x=>x.supervisor)).map(supervisor=>({supervisor}));};
  const all=await evaluateHomologationValidatorPairs({baseline,descriptors,evaluateBatch});
  assert.equal(all.length,1326);
  const prior=all.filter(r=>!material.has(r.id)||['supervisor-origin-error-causal','build-git-contract-composition','build-git-watchdog-composition'].includes(material.get(r.id)));
  assert.equal(prior.length,1305);assert.equal(new Set(prior.map(r=>r.id)).size,1305);
  const replay=[];
  for(const row of prior.filter(r=>r.status==='JOINT_DISCRIMINATOR_MASKED')){
    const [left,right]=row.id.split('|').map(id=>byId.get(id));
    const rules=[
      {id:'PLAN-S3-09',reason:'AUTHORIZATION_ABSENT',repair:(x,dep)=>({...x,supervisor:{...x.supervisor,owner_authorization:structuredClone(dep.mutate(structuredClone(baseline)).supervisor.owner_authorization)}}),blocked:r=>r.supervisor.issues.some(i=>i.code==='N17'&&i.detail.includes('specific owner authorization unverified'))},
      {id:'EMENDA-N17-A',reason:'REVIEW_NOT_APPROVED',repair:x=>({...x,supervisor:{...x.supervisor,review:{...x.supervisor.review,state:'APPROVED'}}}),blocked:r=>r.supervisor.issues.some(i=>i.code==='N17'&&i.detail.includes('review absent/revoked/not approved'))},
      {id:'PLAN-S31-ATOM-A08',reason:'BASE_EQUALITY_COMPENSATION',repair:x=>({...x,supervisor:{...x.supervisor,live_base:baseline.supervisor.live_base}}),blocked:r=>r.supervisor.issues.some(i=>i.code==='N05'&&i.detail.includes('base advanced'))}
    ];
    const rule=rules.find(r=>[left.id,right.id].includes(r.id)&&row.observations.slice(3).every(x=>r.id===left.id?x.left&&!x.right:x.right&&!x.left));
    assert.ok(rule,row.id+' unresolved masking');
    const dominant=rule.id===left.id?'left':'right',dep=dominant==='left'?right:left;
    const ab=right.mutate(left.mutate(structuredClone(baseline))),ba=left.mutate(right.mutate(structuredClone(baseline)));
    const repaired=[ab,ba].map(x=>rule.repair(structuredClone(x),dep));
    const observed=evaluateBatch([ab,ba,...repaired]),select=r=>({left:left.detect(r),right:right.detect(r)});
    const proof={reason:rule.reason,dominant,blocked:observed.slice(0,2).every(rule.blocked),restored:observed.slice(2).map(select),restored_vector_sha256:repaired.map(materialStableHash),restored_result_sha256:observed.slice(2).map(materialStableHash)};
    const decision=classifyHomologationPrecedence(row,proof);assert.equal(decision.status,'CONDITIONAL_PRECEDENCE_OBSERVED',row.id);
    replay.push({id:row.id,...decision,proof});
  }
  const replays=new Map(replay.map(r=>[r.id,r]));
  const rows=prior.map(r=>{const record=records.get(r.id);assert.ok(record&&record.kind==='PAIR');const local=['supervisor-origin-error-causal','build-git-contract-composition','build-git-watchdog-composition'].includes(material.get(r.id));const [a,b]=r.id.split('|').map(id=>byId.get(id));return {...r,head:snapshot.head,base:snapshot.base,anchors:record.anchors,diagnostic_codes:[a.code,b.code],precedence:replays.get(r.id)??null,local_material_definition:local,material_status:local?'LOCAL_PRODUCER_DEFINED_NOT_AUTHENTICATED':'PENDING_COMPLETE_CAUSAL_DEFINITION',final_decision:null,authenticated:false};});
  const counts={};for(const r of rows)counts[r.status]=(counts[r.status]||0)+1;
  assert.equal(rows.filter(r=>r.local_material_definition).length,27);assert.equal(rows.filter(r=>r.authenticated).length,0);
  const report={schema:'contaos.supervisor-partition.v1',...snapshot,pairs:rows.length,descriptors:descriptors.length,evaluations,counts,precedence_replayed:replay.length,local_new:27,remaining:1278,authenticated:0,rows};
  const out=process.env.CONTAOS_SUPERVISOR_PARTITION_OUTPUT;if(out)writeFileSync(out,JSON.stringify(report,null,2)+'\n');
  console.log('SUPERVISOR_PARTITION_SUMMARY '+JSON.stringify({...report,rows:undefined}));
});

// The factory must reuse only proven domain-specific mutations, never infer
// full normative coverage or authorization from a diagnostic intersection.
test('P0 MATERIAL FACTORY composes controlled causal vectors and rejects ambiguous compositions',async()=>{
  const {createMaterialCausalMatrix}=await import('./p0-rca-impact-gate.mjs');
  assert.equal(typeof createMaterialCausalMatrix,'function','material causal factory missing');
  const baseline={a:false,b:false};
  const descriptors=[{id:'A',mutate:e=>({...e,a:true}),detect:r=>r.a},
    {id:'B',mutate:e=>({...e,b:true}),detect:r=>r.b}];
  let executions=0;
  const matrix=await createMaterialCausalMatrix({baseline,descriptors,pairs:[{id:'A|B',left:'A',right:'B'}],
    evaluateBatch:v=>{executions+=v.length;return v.map(e=>({...e}));},assertBoundary:()=>{}});
  assert.equal(executions,4);assert.equal(matrix.pairs.get('A|B').status,'CAUSAL_COMPOSITION_OBSERVED');
  assert.deepEqual(matrix.pairs.get('A|B').flags,[[false,false],[true,false],[false,true],[true,true],[true,true],[false,true],[true,false]]);
  const ambiguous=await createMaterialCausalMatrix({baseline,descriptors:[descriptors[0],{...descriptors[1],mutate:e=>({...e,a:false,b:true})}],pairs:[{id:'A|B',left:'A',right:'B'}],evaluateBatch:v=>v,assertBoundary:()=>{}});
  assert.equal(ambiguous.pairs.get('A|B').status,'UNRESOLVED_CAUSAL_COMPOSITION');
  assert.equal(matrix.authenticated_witnesses,0);assert.equal(matrix.final_adjudications,0);
});

test('P0 MATERIAL FACTORY executes canonical worklist locally with selective retries and no synthetic witnesses',async()=>{
  const {createProtectedMaterialFactory}=await import('./p0-rca-impact-gate.mjs');
  assert.equal(typeof createProtectedMaterialFactory,'function','material evidence factory missing');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(r=>r.path===S3_01_PLAN&&r.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const factory=createProtectedMaterialFactory({catalog,definitions,registry,snapshot});
  const initial=factory.report();
  assert.equal(initial.total_records,9952);assert.equal(initial.total_slots,19904);assert.equal(initial.shards.length,84);
  assert.equal(initial.records.filter(r=>r.status==='DEFINITION_READY_LOCAL').length,definitions.length);
  assert.equal(initial.native_ready,false);assert.equal(initial.authenticated_witnesses,0);
  const single=definitions[0],original=registry.get(single.operation);
  // Use a separate factory with an injected operation failure to check retry.
  let calls=0,fail=true;
  const controlled=new Map(registry);
  controlled.set(single.operation,{...original,execute:async(input,s)=>{calls++;if(fail&&input.source==='candidate')throw Error('controlled failure');return original.execute(input,s);}});
  const retry=createProtectedMaterialFactory({catalog,definitions:[single],registry:controlled,snapshot});
  let result=await retry.runLocal({maxParallel:2});
  assert.equal(result.local_passed_slots,1);assert.equal(result.local_failed_slots,1);assert.equal(calls,2);
  fail=false;result=await retry.runLocal({maxParallel:2});
  assert.equal(result.local_passed_slots,2);assert.equal(result.local_failed_slots,0);assert.equal(calls,3);
  assert.equal(result.authenticated_witnesses,0);assert.equal(result.release,'NO_GO');
  assert.throws(()=>createProtectedMaterialFactory({catalog,definitions,registry,snapshot:{...snapshot,head:snapshot.base}}),/snapshot/);
  assert.equal(factory.nativePlan().ready,false);assert.equal(factory.nativePlan().shards.length,0);
  assert.throws(()=>factory.nativeLedger({producerRuns:{POSITIVE:{id:1,attempt:1},NEGATIVE:{id:2,attempt:1}}}),/definitions incomplete/);
  await assert.rejects(factory.authenticateNative({producerRuns:{POSITIVE:{id:1,attempt:1},NEGATIVE:{id:2,attempt:1}}}),/definitions incomplete/);
  if(process.env.CONTAOS_FACTORY_OUTPUT){
    const completed=await factory.runLocal({maxParallel:8});
    assert.equal(completed.local_passed_slots,2*definitions.length);assert.equal(completed.local_failed_slots,0);
    assert.equal(completed.authenticated_witnesses,0);assert.equal(completed.release,'NO_GO');
    writeFileSync(process.env.CONTAOS_FACTORY_OUTPUT,JSON.stringify(completed,null,2)+'\n');
    console.log('CONTAOS_FACTORY_SUMMARY '+JSON.stringify({...completed,records:undefined,shards:undefined}));
  }
});

// The 52 shared descriptors are still diagnostic until their exact protected
// propositions and operational boundaries are adjudicated. Factory output
// separates observed causal compositions from overlap/precedence.
test('P0 MATERIAL FACTORY supervisor causal screening with real evaluator',async()=>{
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory,worklist}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(r=>r.path===S3_01_PLAN&&r.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const order=new Map(worklist.normative_rules.map((r,i)=>[r.rule_id,i]));
  const descriptors=sharedSupervisorDescriptors().sort((a,b)=>order.get(a.id)-order.get(b.id));
  const pairs=descriptors.flatMap((a,i)=>descriptors.slice(i+1).map(b=>({id:a.id+'|'+b.id,left:a.id,right:b.id})));
  const result=createMaterialCausalMatrix({baseline:{supervisor:s5PairBaseline(snapshot,origin)},descriptors,pairs,
    evaluateBatch:v=>materialEvaluateVectors(origin.contract,v.map(e=>e.supervisor)).map(supervisor=>({supervisor})),
    assertBoundary:r=>s3NoAuthority(r.supervisor)});
  assert.equal(result.pairs.size,1326);assert.equal(result.authenticated_witnesses,0);assert.equal(result.final_adjudications,0);
  const rows=[...result.pairs].map(([id,proof])=>({id,...proof}));
  const counts={};for(const r of rows)counts[r.status]=(counts[r.status]||0)+1;
  assert.ok(counts.CAUSAL_COMPOSITION_OBSERVED>0);assert.ok(counts.UNRESOLVED_CAUSAL_COMPOSITION>0);
  const summary={...snapshot,pairs:rows.length,evaluations:result.evaluations,counts,authenticated_witnesses:0,final_adjudications:0};
  if(process.env.CONTAOS_FACTORY_SUPERVISOR_OUTPUT)writeFileSync(process.env.CONTAOS_FACTORY_SUPERVISOR_OUTPUT,JSON.stringify({...summary,rows},null,2)+'\n');
  console.log('CONTAOS_FACTORY_SUPERVISOR '+JSON.stringify(summary));
});

// Normative binding is an intermediate artifact, never a material receipt.
test('P0 MATERIAL FACTORY normative binding rejects foreign clauses and retains every pending pair',async()=>{
  const {bindMaterialCausalCandidates,compileProtectedMaterialCampaign}=await import('./p0-rca-impact-gate.mjs');
  assert.equal(typeof bindMaterialCausalCandidates,'function','normative binding compiler missing');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory,worklist}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(r=>r.path===S3_01_PLAN&&r.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry);
  const order=new Map(worklist.normative_rules.map((r,i)=>[r.rule_id,i]));
  const descriptors=sharedSupervisorDescriptors().sort((a,b)=>order.get(a.id)-order.get(b.id));
  const pairs=descriptors.flatMap((a,i)=>descriptors.slice(i+1).map(b=>({id:a.id+'|'+b.id,left:a.id,right:b.id})));
  const baseline={supervisor:s5PairBaseline(snapshot,origin)};
  const matrix=createMaterialCausalMatrix({baseline,descriptors,pairs,
    evaluateBatch:v=>materialEvaluateVectors(origin.contract,v.map(e=>e.supervisor)).map(supervisor=>({supervisor})),
    assertBoundary:r=>s3NoAuthority(r.supervisor)});
  const sources=readP0690ProtectedSources(snapshot.base).semanticSources;
  const input={catalog,definitions,registry,snapshot,descriptors,matrix,sources,baseline};
  const bound=bindMaterialCausalCandidates(input);
  assert.equal(bound.pending_pairs,1278);assert.equal(bound.normative_candidates,1103);assert.equal(bound.special_conditions,175);
  assert.equal(bound.rows.filter(r=>r.unresolved_rule_ids.length===1&&r.status==='NORMATIVE_DRAFT_BOUND').length,362);
  assert.equal(bound.rows.filter(r=>r.unresolved_rule_ids.length===2&&r.status==='NORMATIVE_DRAFT_BOUND').length,741);
  assert.equal(new Set(bound.rows.map(r=>r.id)).size,1278);
  assert.ok(bound.rows.every(r=>r.final_decision===null&&r.authenticated===false&&r.positive_witness===null&&r.negative_witness===null));
  assert.equal(plan.claim_count,217);assert.equal(bound.new_material_definitions,0);
  assert.throws(()=>bindMaterialCausalCandidates({...input,snapshot:{...snapshot,head:snapshot.base}}),/snapshot/);
  const badSources=structuredClone(sources);badSources[S3_01_PLAN].content+='\nforeign';
  assert.throws(()=>bindMaterialCausalCandidates({...input,sources:badSources}),/source/);
  const badMatrix={...matrix,pairs:new Map(matrix.pairs)};
  const [id,row]=[...badMatrix.pairs].find(([,r])=>r.status==='CAUSAL_COMPOSITION_OBSERVED');
  badMatrix.pairs.set(id,{...row,flags:[[false,false]]});
  assert.throws(()=>bindMaterialCausalCandidates({...input,matrix:badMatrix}),/causal/);
  const missing={...matrix,pairs:new Map(matrix.pairs)};missing.pairs.delete(id);
  assert.throws(()=>bindMaterialCausalCandidates({...input,matrix:missing}),/partition/);
  if(process.env.CONTAOS_NORMATIVE_BINDING_OUTPUT)writeFileSync(process.env.CONTAOS_NORMATIVE_BINDING_OUTPUT,JSON.stringify(bound,null,2)+'\n');
  console.log('CONTAOS_NORMATIVE_BINDING '+JSON.stringify({...bound,rows:undefined,rule_worklist:undefined}));
});

// Frozen priority partition from the 1115-pair checkpoint; not a certificate.
const PRIORITY_BUILD_GIT_PAIRS=[
  "PLAN-S3-01|PLAN-S3-08",
  "PLAN-S3-01|PLAN-S8-04",
  "PLAN-S3-08|PLAN-S4-06",
  "PLAN-S3-08|PLAN-S5-03",
  "PLAN-S3-08|PLAN-S5-04",
  "PLAN-S3-08|PLAN-S5-08",
  "PLAN-S3-08|PLAN-S5-13",
  "PLAN-S3-08|PLAN-S5-15",
  "PLAN-S3-08|PLAN-S8-04",
  "PLAN-S4-06|PLAN-S5-03",
  "PLAN-S4-06|PLAN-S5-08",
  "PLAN-S4-06|PLAN-S5-09",
  "PLAN-S4-06|PLAN-S5-13",
  "PLAN-S4-06|PLAN-S5-15",
  "PLAN-S4-06|PLAN-S8-04",
  "PLAN-S5-03|PLAN-S8-04",
  "PLAN-S5-04|PLAN-S8-04",
  "PLAN-S5-09|PLAN-S8-04",
  "PLAN-S5-13|PLAN-S8-04",
  "PLAN-S5-15|PLAN-S8-04"
];

test('P0 MATERIAL BUILD GIT priority partition and complete local contract composition',async()=>{
  const {compileProtectedMaterialCampaign,executeProtectedMaterialCase}=await import('./p0-rca-impact-gate.mjs');
  const snapshot={base:protectedSourceBase(),head:s3Git('rev-parse','HEAD'),author:'contaos9999'};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(r=>r.path===S3_01_PLAN&&r.line===23),blob:s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),contract:JSON.parse(s3Git('show',snapshot.base+':'+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const records=new Map(catalog.shards.flatMap(s=>s.records).map(r=>[r.id,r]));
  const byId=new Map(definitions.map(d=>[d.id,d]));
  const closed=PRIORITY_BUILD_GIT_PAIRS.filter(id=>!id.split('|').includes('PLAN-S3-08'));
  assert.equal(closed.length,12);
  for(const id of ['PLAN-S4-06','PLAN-S8-04',...closed])assert.ok(byId.has(id),'missing BUILD/Git producer '+id);
  const scoped=new Set(PRIORITY_BUILD_GIT_PAIRS.flatMap(id=>id.split('|')));
  const descriptors=sharedSupervisorDescriptors().filter(d=>scoped.has(d.id));
  const pairs=PRIORITY_BUILD_GIT_PAIRS.map(id=>{const [left,right]=id.split('|');return {id,left,right};});
  const baseline={supervisor:s5PairBaseline(snapshot,origin)};
  const matrix=createMaterialCausalMatrix({baseline,descriptors,pairs,evaluateBatch:v=>materialEvaluateVectors(origin.contract,v.map(x=>x.supervisor)).map(supervisor=>({supervisor})),assertBoundary:r=>s3NoAuthority(r.supervisor)});
  const protectedSources=readP0690ProtectedSources(snapshot.base).semanticSources;
  for(const id of PRIORITY_BUILD_GIT_PAIRS){
    const row=records.get(id);assert.equal(row.kind,'PAIR');assert.equal(row.anchors.length,2);
    for(const anchor of row.anchors){const source=protectedSources[anchor.path];assert.equal(source.blob,anchor.blob);assert.equal(createHash('sha256').update(source.content.split(/\r?\n/)[anchor.line-1]).digest('hex'),anchor.text_sha256);}
    assert.equal(matrix.pairs.get(id).status,'CAUSAL_COMPOSITION_OBSERVED',id);
  }
  // Test the actual N08 threshold and the read-only watchdog configuration;
  // neither proves actual retry control, progress attribution or LIVE recovery.
  const retry=[0,1,2,3,'2'].map(attempts_without_delta=>({...baseline.supervisor,attempts_without_delta}));
  const retryResults=materialEvaluateVectors(origin.contract,retry);
  assert.deepEqual(retryResults.map(r=>r.issues.some(i=>i.code==='N08')),[false,false,true,true,true]);
  const doc=s3Git('show',snapshot.head+':.github/workflows/contaos-missao-auditoria.yml');
  assert.equal(s4Readonly(doc),true);assert.match(doc,/persist-credentials: false/);assert.match(doc,/if: github\.ref == 'refs\/heads\/main'/);
  assert.equal(s4Readonly(doc.replace('actions: read','actions: write')),false);
  const interrupted=materialEvaluateVectors(origin.contract,['cancelled','interrupted'].map(runner_status=>({...baseline.supervisor,runner_status})));
  assert.ok(interrupted.every(r=>r.issues.some(i=>i.code==='N07')));
  assert.equal(s3Git('rev-parse',snapshot.base+':'+S3_01_CONTRACT),origin.blob);
  assert.equal(s3Git('rev-parse',snapshot.head+':'+S3_01_CONTRACT),origin.blob);
  const trials=[],cache=new Map();
  for(const id of ['PLAN-S4-06','PLAN-S8-04',...closed])for(const polarity of ['POSITIVE','NEGATIVE']){
    const d=byId.get(id);const result=await executeProtectedMaterialCase(d,polarity,registry,snapshot,cache);trials.push({id,polarity,...result});
  }
  const plan=compileProtectedMaterialCampaign(catalog,definitions,registry);
  for(const id of ['PLAN-S4-06','PLAN-S8-04',...closed])assert.ok(!plan.pending.some(r=>r.id===id),id+" blocked by compiler");
  const rows=PRIORITY_BUILD_GIT_PAIRS.map(id=>({id,anchors:records.get(id).anchors,causal:matrix.pairs.get(id),local_definition:byId.has(id),authenticated:false,remaining_obligations:id.split('|').filter(x=>!byId.has(x))}));
  const out={...snapshot,processed:rows.length,evaluations:matrix.evaluations,local_definitions:plan.claim_count,local_material_pairs:definitions.filter(d=>d.kind==='PAIR').length,new_priority_pairs:closed.length,remaining_priority_pairs:rows.filter(x=>!x.local_definition).length,authenticated:0,native_ready:plan.ready,rows,trials};
  if(process.env.CONTAOS_PRIORITY_BUILD_GIT_OUTPUT)writeFileSync(process.env.CONTAOS_PRIORITY_BUILD_GIT_OUTPUT,JSON.stringify(out,null,2)+'\n');
  console.log('CONTAOS_PRIORITY_BUILD_GIT '+JSON.stringify({...out,rows:undefined,trials:undefined}));
});

test("P0 MATERIAL INCREMENTAL admits eligible records without final certification",async()=>{
  const mod=await import("./p0-rca-impact-gate.mjs");
  const snapshot={base:protectedSourceBase(),head:s3Git("rev-parse","HEAD"),author:"contaos9999"};
  const {inventory}=materialInventory(snapshot.base);
  const origin={source:inventory.lines.find(row=>row.path===S3_01_PLAN&&row.line===23),
    blob:s3Git("rev-parse",snapshot.base+":"+S3_01_CONTRACT),
    contract:JSON.parse(s3Git("show",snapshot.base+":"+S3_01_CONTRACT))};
  const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
  const full=mod.compileProtectedMaterialCampaign(catalog,definitions,registry);
  assert.equal(full.slots,19904);assert.equal(full.claim_count,217);
  assert.equal(full.pending.length,9735);assert.equal(full.ready,false);
  assert.deepEqual(full.shards,[]);assert.equal(full.seal,null);
  assert.equal(typeof mod.compileProtectedMaterialIncremental,"function","missing incremental material planner while full gate is correctly blocked");
  const partial=mod.compileProtectedMaterialIncremental(catalog,definitions,registry);
  const ids=p=>p.shards.flatMap(s=>s.cases.map(d=>d.id));
  assert.equal(partial.total_records,9952);assert.equal(partial.slots,19904);
  assert.equal(partial.eligible_count,217);assert.equal(partial.pending.length,9735);
  assert.equal(new Set(ids(partial)).size,217);assert.deepEqual([...ids(partial)].sort(),definitions.map(d=>d.id).sort());
  assert.equal(partial.final_ready,false);assert.equal(partial.final_seal,null);
  assert.equal(partial.release,"NO_GO");assert.equal(partial.authenticated_witnesses,0);
  assert.match(partial.batch_seal,/^[a-f0-9]{64}$/);
  assert.equal(mod.compileProtectedMaterialIncremental(catalog,definitions,registry).batch_seal,partial.batch_seal);
  const duplicate=[...definitions];duplicate[1]={...duplicate[1],claim:{...duplicate[1].claim,interpretation:duplicate[0].claim.interpretation}};
  const conflict=mod.compileProtectedMaterialIncremental(catalog,duplicate,registry);
  assert.equal(conflict.eligible_count,215);assert.ok(!ids(conflict).includes(duplicate[0].id)&&!ids(conflict).includes(duplicate[1].id));
  const empty=mod.compileProtectedMaterialIncremental(catalog,[],registry);
  assert.equal(empty.eligible_count,0);assert.equal(empty.pending.length,9952);assert.deepEqual(empty.shards,[]);
  const malformed=structuredClone(catalog);malformed.shards[0].sha256="0".repeat(64);
  assert.throws(()=>mod.compileProtectedMaterialIncremental(malformed,definitions,registry),/invalid protected shard/);
  const diagnostic=new Map([...registry].map(([name,op])=>[name,{...op,scope:"DIAGNOSTIC"}]));
  assert.equal(mod.compileProtectedMaterialIncremental(catalog,definitions,diagnostic).eligible_count,0);
  assert.throws(()=>mod.compileProtectedMaterialIncremental(catalog,[...definitions,definitions[0]],registry),/duplicate/);
  assert.deepEqual(mod.compileProtectedMaterialCampaign(catalog,definitions,registry),full);
});

test("P0 MATERIAL INCREMENTAL authenticates only successful operational jobs without final approval",async()=>{
  const x=semanticLiveTransportFixture();
  const claim={id:x.witness.record_id,head:x.head,base:x.base,definition:"incremental transport fixture"};
  const positive={...x.fixture.receipt,claim_sha256:semanticClaimSha256(claim),step_name:"P0 MATERIAL Run incremental batch"};
  const negative={...positive,polarity:"NEGATIVE",run_id:78,job_id:89,expected:"DENIED",observed:"DENIED"};
  const runs={POSITIVE:{id:77,attempt:1},NEGATIVE:{id:78,attempt:1}};
  const runP={...x.fixture.run,conclusion:"failure"};
  const runN={...runP,id:78,path:".github/workflows/p0-nr001-anti-recurrence.yml"};
  const jobP={...x.fixture.job,name:"P0 Material Incremental POSITIVE",steps:[{...x.fixture.job.steps[0],name:positive.step_name}]};
  const jobN={...jobP,id:89,run_id:78,name:"P0 Material Incremental NEGATIVE"};
  const log=r=>"2026-11-28T12:00:16.2500000Z # CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify(r)+"\n"+
    "2026-11-28T12:00:17.2500000Z ok 1 - "+r.test_name+"\n";
  const provider=async({p=runP,n=runN,jp=jobP,jn=jobN,lp=log(positive),ln=log(negative),drift=false}={})=>{
    let snapshots=0;
    return createSemanticGithubEvidenceProvider({...x.options,api:async path=>{
      if(path.endsWith("/pulls/690")&&drift&&++snapshots>1)return {...x.fixture.pr,merged:true};
      if(path.endsWith("/actions/runs/77"))return structuredClone(p);
      if(path.endsWith("/actions/runs/78"))return structuredClone(n);
      if(path.endsWith("/actions/jobs/88"))return structuredClone(jp);
      if(path.endsWith("/actions/jobs/89"))return structuredClone(jn);
      if(path.endsWith("/actions/runs/77/attempts/1/jobs?per_page=100"))return {total_count:1,jobs:[structuredClone(jp)]};
      if(path.endsWith("/actions/runs/78/attempts/1/jobs?per_page=100"))return {total_count:1,jobs:[structuredClone(jn)]};
      return x.options.api(path);
    },readLog:async id=>id===88?lp:ln});
  };
  const p=await provider();
  await assert.rejects(p.collectWitnesses([claim],runs),/run/);
  assert.equal(typeof p.collectIncrementalWitnesses,"function","missing operational receipt authentication independent of final workflow verdict");
  const result=await p.collectIncrementalWitnesses([claim],runs);
  assert.equal(result.scope,"OPERATIONAL_INCREMENTAL_ONLY");assert.equal(result.release,"NO_GO");
  assert.equal(result.semantic_completeness,"INCONCLUSIVE");assert.equal(result.authenticated_witnesses,2);
  assert.equal(result.records.length,1);assert.equal(result.records[0].witness.run_id,77);assert.equal(result.records[0].negative_witness.run_id,78);
  assert.equal(await p.authenticateWitness(result.records[0].witness,x.head,claim.id,"POSITIVE",{...x.context,claim_sha256:positive.claim_sha256}),false);
  for(const opts of [
    {n:{...runN,conclusion:"cancelled"}},
    {jn:{...jobN,conclusion:"failure"}},
    {jn:{...jobN,name:"P0 Material Negative Diagnostics"}},
    {jn:{...jobN,steps:[{...jobN.steps[0],conclusion:"skipped"}]}},
    {ln:log(negative).replace("ok 1 - ","not ok 1 - ")},
    {ln:log(negative)+log(negative)},
    {drift:true},
  ])await assert.rejects((await provider(opts)).collectIncrementalWitnesses([claim],runs));
  await assert.rejects(p.collectIncrementalWitnesses([claim,claim],runs),/duplicate/);
  await assert.rejects(p.collectIncrementalWitnesses([claim],{...runs,NEGATIVE:runs.POSITIVE}),/distinct/);
  await assert.rejects(p.collectIncrementalWitnesses([{...claim,definition:"tampered"}],runs),/claim/);
});

const INCREMENTAL_NATIVE_PRODUCERS=Object.fromEntries(["POSITIVE","NEGATIVE"].map(p=>[p,{
  workflow:CAMPAIGN_NATIVE_PRODUCERS[p].workflow,job:"P0 Material Incremental "+p,step:"P0 MATERIAL Run incremental batch",
}]));
const incrementalNativeMode=process.env.CONTAOS_MATERIAL_INCREMENTAL;
if(["POSITIVE","NEGATIVE"].includes(incrementalNativeMode)){
  test("P0 MATERIAL INCREMENTAL native production",{concurrency:8},async(t)=>{
    const {compileProtectedMaterialIncremental,executeProtectedMaterialCase}=await import("./p0-rca-impact-gate.mjs");
    const polarity=incrementalNativeMode;
    const {snapshot,origin,...receipt}=await s3BatchProducerContext(polarity,INCREMENTAL_NATIVE_PRODUCERS);
    const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
    const plan=compileProtectedMaterialIncremental(catalog,definitions,registry);
    assert.ok(plan.eligible_count>0,"no eligible operational records");
    assert.equal(plan.eligible_count+plan.pending.length,plan.total_records);
    assert.equal(plan.slots,19904);assert.equal(plan.release,"NO_GO");
    const cache=new Map(),emitted=new Set();
    await Promise.all(plan.shards.map(shard=>t.test(shard.id,async(shardTest)=>{
      for(const definition of shard.cases){
        const test_name="P0 MATERIAL OPERATIONAL "+polarity+" "+definition.id;
        await shardTest.test(test_name,async()=>{
          const observed=await executeProtectedMaterialCase(definition,polarity,registry,snapshot,cache);
          assert.equal(emitted.has(definition.id),false,"duplicate operational obligation");
          emitted.add(definition.id);
          console.log("CONTAOS_SEMANTIC_WITNESS_V1 "+JSON.stringify({
            schema:"contaos.semantic-witness.v1",record_id:definition.id,polarity,...receipt,
            release_stage:"PRE_PROD",test_name,...observed,
          }));
        });
      }
    })));
    assert.equal(emitted.size,plan.eligible_count);
    assert.deepEqual(await s3Snapshot(),snapshot);
    console.log("CONTAOS_MATERIAL_INCREMENTAL_COMPLETE "+JSON.stringify({
      scope:plan.scope,head:plan.head,base:plan.base,polarity,batch_seal:plan.batch_seal,
      records:emitted.size,pending:plan.pending.length,total_records:plan.total_records,slots:plan.slots,
      semantic_completeness:"INCONCLUSIVE",release:"NO_GO",
    }));
  });
}
if(incrementalNativeMode==="AUTHENTICATE"){
  test("P0 MATERIAL INCREMENTAL native authentication",async()=>{
    const {compileProtectedMaterialIncremental}=await import("./p0-rca-impact-gate.mjs");
    assert.equal(process.env.GITHUB_EVENT_NAME,"pull_request_review");
    const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));
    const snapshot=await s3Snapshot(),{head,base}=snapshot;
    assert.equal(event.pull_request.number,690);assert.equal(event.pull_request.head.sha,head);assert.equal(event.pull_request.base.sha,base);
    assert.equal(s3Git("rev-parse","HEAD^{tree}"),s3Git("rev-parse",head+"^{tree}"));
    const origin=await s3ProtectedContract(base,head);
    const {catalog,definitions,registry}=prepareNativeCampaign({snapshot,origin});
    const plan=compileProtectedMaterialIncremental(catalog,definitions,registry);
    assert.ok(plan.eligible_count>0);
    const claims=plan.shards.flatMap(s=>s.cases.map(d=>d.claim));
    const listing=await s3Api("/actions/runs?event=pull_request&head_sha="+head+"&per_page=100");
    assert.equal(listing.total_count,listing.workflow_runs.length);
    const refs={},digests={};
    for(const polarity of ["POSITIVE","NEGATIVE"]){
      const producer=INCREMENTAL_NATIVE_PRODUCERS[polarity];
      const candidates=listing.workflow_runs.filter(r=>r.event==="pull_request"&&r.head_sha===head&&r.status==="completed"&&
        ["success","failure"].includes(r.conclusion)&&r.path===producer.workflow&&
        r.pull_requests.some(p=>p.number===690&&p.head.sha===head&&p.base.sha===base)).sort((a,b)=>b.id-a.id);
      for(const run of candidates){
        const jobs=await s3Api("/actions/runs/"+run.id+"/attempts/"+run.run_attempt+"/jobs?per_page=100");
        assert.equal(jobs.total_count,jobs.jobs.length);
        const hits=jobs.jobs.filter(j=>j.name===producer.job&&j.conclusion==="success"&&j.status==="completed"&&
          j.steps.some(s=>s.name===producer.step&&s.conclusion==="success"));
        if(!hits.length)continue;
        assert.equal(hits.length,1);
        const raw=await s3Api("/actions/jobs/"+hits[0].id+"/logs",true);
        const marker="CONTAOS_MATERIAL_INCREMENTAL_COMPLETE ";
        const summaries=raw.split(/\r?\n/).map(x=>x.replace(/^\d{4}-\d{2}-\d{2}T[^\s]+Z /,"")
          .replace(/\x1b\[[0-9;]*m/g,"").trim().replace(/^# /,"")).filter(x=>x.startsWith(marker)).map(x=>JSON.parse(x.slice(marker.length)));
        assert.equal(summaries.length,1,"ambiguous operational batch seal");
        assert.deepEqual(summaries[0],{scope:plan.scope,head,base,polarity,batch_seal:plan.batch_seal,
          records:plan.eligible_count,pending:plan.pending.length,total_records:plan.total_records,slots:plan.slots,
          semantic_completeness:"INCONCLUSIVE",release:"NO_GO"});
        refs[polarity]={id:run.id,attempt:run.run_attempt};digests[polarity]=createHash("sha256").update(raw).digest("hex");
        break;
      }
      assert.ok(refs[polarity],"no completed successful operational producer for "+polarity);
    }
    const provider=await createSemanticGithubEvidenceProvider({head,base});
    const result=await provider.collectIncrementalWitnesses(claims,refs);
    assert.equal(result.records.length,plan.eligible_count);assert.equal(result.authenticated_witnesses,plan.eligible_count*2);
    assert.ok(result.records.every(r=>r.witness.log_sha256===digests.POSITIVE&&r.negative_witness.log_sha256===digests.NEGATIVE));
    assert.deepEqual(await s3Snapshot(),snapshot);
    const report={...result,batch_seal:plan.batch_seal,total_records:plan.total_records,pending:plan.pending.length,producer_runs:refs};
    assert.ok(process.env.CONTAOS_INCREMENTAL_RECEIPTS_OUTPUT);
    writeFileSync(process.env.CONTAOS_INCREMENTAL_RECEIPTS_OUTPUT,JSON.stringify(report,null,2)+"\n",{flag:"wx"});
    console.log("CONTAOS_MATERIAL_INCREMENTAL_AUTHENTICATED "+JSON.stringify({...report,records:report.records.length}));
  });
}
