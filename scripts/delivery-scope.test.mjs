import assert from "node:assert/strict";
import test from "node:test";
import { acceptsDeliveryCodeScope, readDelivery, validateDelivery } from "./delivery-scope.mjs";
import { validateRcaImpact } from "./p0-rca-impact-gate.mjs";

const file = "src/routes/desfechos.tsx";
const path = "docs/frontend/entregas/linha-do-tempo.json";
const catalog = {
  blocos: [
    { versao: "V2", regular_ids: ["77"] },
    { versao: "V3", regular_ids: ["50"] },
  ],
};
const delivery = {
  schema: "contaos.entrega-frontend.v1",
  versao: "V2",
  regulares: ["77"],
  objetivo: "Exibir a linha do tempo",
  arquivos: [file],
  risco: "ROTINA",
  dependencias: "Contrato da linha do tempo integrado",
  testes: ["Renderizar histórico"],
};

test("usa o plano do próprio diff e mantém as entregas anteriores compatíveis", () => {
  assert.equal(readDelivery([file]), null);
  const plan = readDelivery([file, path], () => JSON.stringify(delivery));
  assert.deepEqual(validateDelivery(plan, [file, path], catalog), []);
  assert.throws(() => readDelivery([path, "docs/frontend/entregas/outra.json"]));
});

test("permite planejar entrega de versão seguinte pelos requisitos de seu bloco", () => {
  assert.deepEqual(
    validateDelivery({ ...delivery, versao: "V3", regulares: ["50"] }, [file], catalog),
    [],
  );
  assert.notEqual(validateDelivery({ ...delivery, versao: "V3" }, [file], catalog).length, 0);
});

test("aceita rota parametrizada existente e caminho de árvore gerada no mesmo escopo", () => {
  const route = "src/routes/competencias_.$id_.linha-do-tempo-externa.tsx";
  const generated = "src/routeTree.gen.ts";
  const paths = [route, generated];
  assert.deepEqual(validateDelivery({ ...delivery, arquivos: paths }, paths, catalog), []);
});

test("mantém escopo, reserva de caminhos e aprovação de identidade visual", () => {
  assert.notEqual(validateDelivery(delivery, ["src/outro.ts"], catalog).length, 0);
  assert.notEqual(validateDelivery(delivery, [file], catalog, { [file]: 690 }).length, 0);
  for (const blocked of ["src/integrations/supabase/types.ts", "src/styles.css", "src/../.env"]) {
    assert.notEqual(
      validateDelivery({ ...delivery, arquivos: [blocked] }, [blocked], catalog).length,
      0,
    );
  }
});

test("eleva escopo sensível e exige causa e impacto materiais", () => {
  const auth = "src/routes/auth/session.tsx";
  const regression = "src/routes/auth/session.test.tsx";
  const plan = { ...delivery, arquivos: [auth] };
  assert.notEqual(validateDelivery(plan, [auth], catalog).length, 0);
  assert.notEqual(validateDelivery({ ...plan, risco: "MATERIAL" }, [auth], catalog).length, 0);
  const analyzed = {
    ...plan,
    risco: "MATERIAL",
    causa: "A sessão expirava antes da confirmação",
    impacto: "Login",
  };
  assert.notEqual(validateDelivery(analyzed, [auth], catalog).length, 0);
  assert.deepEqual(
    validateDelivery({ ...analyzed, arquivos: [auth, regression] }, [auth, regression], catalog),
    [],
  );
});

test("inclui a prova de navegador do próprio incremento com escopo material", () => {
  const captured = [
    "scripts/testc/visual-audit.mjs",
    "scripts/testc/visual-audit.test.mjs",
    "scripts/testc/v2-integracao-visual.mjs",
  ];
  const regression = "src/routes/desfechos.test.tsx";
  const plan = {
    ...delivery,
    risco: "MATERIAL",
    arquivos: [file, regression],
    causa: "A nova rota precisa de prova de navegador na regressão V1–V2.",
    impacto: "Jornada de navegação e isolamento do acesso.",
    provas_navegador: captured,
  };
  const changed = [file, regression, ...captured];
  assert.deepEqual(validateDelivery(plan, changed, catalog), []);
  assert.equal(acceptsDeliveryCodeScope(plan, changed), true);
  assert.equal(acceptsDeliveryCodeScope(plan, [...changed, ".github/workflows/ci.yml"]), false);
  assert.equal(
    acceptsDeliveryCodeScope(plan, [...changed, "scripts/p0-rca-impact-gate.mjs"]),
    false,
  );
  assert.equal(acceptsDeliveryCodeScope(plan, captured), false);
  assert.equal(acceptsDeliveryCodeScope({ ...plan, risco: "ROTINA" }, changed), false);
  assert.equal(
    acceptsDeliveryCodeScope({ ...plan, provas_navegador: captured.slice(1) }, changed),
    false,
  );
  assert.equal(
    acceptsDeliveryCodeScope({ ...plan, provas_navegador: [captured[0]] }, [file, captured[0]]),
    false,
  );
  assert.notEqual(
    validateDelivery({ ...plan, provas_navegador: undefined }, changed, catalog).length,
    0,
  );
});

test("usa o plano protegido da governança durante um plano funcional V2", () => {
  const workflow = ".github/workflows/contaos-hml-authenticated-counterproofs.yml";
  const runtime = "scripts/hml-counterproofs/fixture-attestation.mjs";
  const intent = "docs/frontend/planos/P0_HML_AUTH_RLS_BUILD_INTENT_2026-11-22.md";
  const input = {
    planId: "76",
    changed: [workflow, runtime, intent],
    prNumber: 704,
    governancePlan: { approved: true, pr_number: 704, files: [workflow, runtime, intent] },
  };
  assert.deepEqual(validateRcaImpact(input), {
    errors: [],
    applicable: false,
    version: "P0_GOV",
  });

  for (const changes of [
    { prNumber: null },
    { prNumber: 706 },
    { governancePlan: { ...input.governancePlan, approved: false } },
    { changed: [...input.changed, "docs/frontend/planos/PLANO_ATIVO.json"] },
    { changed: [...input.changed, ".github/workflows/outra-validacao.yml"] },
    {
      changed: [...input.changed, file],
      governancePlan: { ...input.governancePlan, files: [...input.changed, file] },
    },
  ]) {
    const result = validateRcaImpact({ ...input, ...changes });
    assert.equal(result.applicable, true);
    assert.notEqual(result.errors.length, 0);
  }
});
