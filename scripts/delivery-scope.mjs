import { readFileSync } from "node:fs";

const deliveryFile = /^docs\/frontend\/entregas\/[a-z0-9]+(?:-[a-z0-9]+)*\.json$/;
const appRoot = /^(?:src|public)\//;
const browserTest = "scripts/testc/visual-audit.test.mjs";
const browserEvidence = new Set([
  "scripts/testc/visual-audit.mjs",
  "scripts/testc/v2-integracao-visual.mjs",
  browserTest,
]);
const frontendConfig = new Set([
  "package.json",
  "bun.lock",
  "index.html",
  "vite.config.ts",
  "tsconfig.json",
  "tsconfig.app.json",
  "tailwind.config.ts",
]);
const sensitivePath =
  /(?:^|[\/_-])(?:auth|session|rbac|rls|permissions?|secur(?:ity|anca)|financeir[oa]|contabil|tenant|privacy|privacidade|rpc)(?:[\/_\-.]|$)/i;
const text = (value) => typeof value === "string" && value.trim().length > 0;
const literalPath = (value) =>
  typeof value === "string" &&
  value.split("/").every((part) => /^[\w.$-]+$/.test(part) && ![".", ".."].includes(part));

export function isAppPath(path) {
  return appRoot.test(path) || frontendConfig.has(path);
}

export function readDelivery(changed, readFile = readFileSync) {
  const files = changed.filter((path) => deliveryFile.test(path));
  if (!files.length) return null;
  if (files.length !== 1) throw new Error("Use um registro de escopo por entrega.");
  return JSON.parse(readFile(files[0], "utf8"));
}

export function validateDeliveryBrowserEvidence(delivery, paths) {
  const changed = paths.filter((path) => browserEvidence.has(path));
  const declared = delivery?.provas_navegador;
  if (!changed.length && declared === undefined) return [];
  if (
    !Array.isArray(declared) ||
    !changed.length ||
    declared.length !== changed.length ||
    new Set(declared).size !== declared.length ||
    !declared.every((path) => changed.includes(path)) ||
    !changed.includes(browserTest) ||
    !paths.some(isAppPath) ||
    delivery.risco !== "MATERIAL"
  ) {
    return [
      "A ampliação do Teste C exige escopo material, caminhos exatos e regressão do Teste C no mesmo diff.",
    ];
  }
  return [];
}

export function acceptsDeliveryCodeScope(delivery, changedCodePaths) {
  return (
    changedCodePaths.every((path) => isAppPath(path) || browserEvidence.has(path)) &&
    validateDeliveryBrowserEvidence(delivery, changedCodePaths).length === 0
  );
}

export function validateDelivery(delivery, paths, catalog, protectedPaths = {}) {
  const errors = validateDeliveryBrowserEvidence(delivery, paths);
  const risk = delivery?.risco;
  const block = catalog.blocos?.find(({ versao }) => versao === delivery?.versao);
  const regulars = delivery?.regulares;
  const archive = delivery?.arquivos;
  const legacyV1 = catalog.baseline?.regular_ids_historicos_00_42 || [];
  const planRegulars =
    block?.versao === "V1" ? [...legacyV1, ...block.regular_ids] : block?.regular_ids;
  if (
    delivery?.schema !== "contaos.entrega-frontend.v1" ||
    !text(delivery?.objetivo) ||
    !["ROTINA", "MATERIAL"].includes(risk) ||
    !block ||
    block.versao === "GLOBAL" ||
    !Array.isArray(regulars) ||
    !regulars.length ||
    new Set(regulars).size !== regulars.length ||
    !regulars.every((regular) => planRegulars.includes(regular))
  ) {
    errors.push("Escopo sem versão, regulares ou risco válidos.");
  }
  if (
    !Array.isArray(archive) ||
    new Set(archive).size !== archive.length ||
    !archive.every(
      (path) =>
        literalPath(path) && isAppPath(path) && !path.startsWith("src/integrations/supabase/"),
    )
  ) {
    errors.push("A lista de caminhos da entrega deve ser literal e exclusiva do frontend.");
  }
  const app = paths.filter(isAppPath);
  if (app.some((path) => !Array.isArray(archive) || !archive.includes(path))) {
    errors.push("Há arquivos da aplicação fora do escopo da entrega.");
  }
  if (
    !protectedPaths ||
    typeof protectedPaths !== "object" ||
    Array.isArray(protectedPaths) ||
    app.some((path) => Object.hasOwn(protectedPaths, path))
  ) {
    errors.push("Arquivo reservado exige autorização protegida da PR correspondente.");
  }
  if (
    app.some((path) => /^(?:public\/brand\/|src\/components\/brand\/|src\/styles\.css$)/.test(path))
  ) {
    errors.push("Aprovação de identidade visual exige o fluxo material do BRAND-01.");
  }
  if (
    app.some((path) => frontendConfig.has(path) || sensitivePath.test(path)) &&
    risk !== "MATERIAL"
  ) {
    errors.push("Mudança sensível requer classificação MATERIAL.");
  }
  if (
    !text(delivery?.dependencias) ||
    !Array.isArray(delivery?.testes) ||
    !delivery.testes.length ||
    !delivery.testes.every(text)
  ) {
    errors.push("Informe as dependências técnicas e os cenários validados na entrega.");
  }
  if (risk === "MATERIAL" && (!text(delivery.causa) || !text(delivery.impacto))) {
    errors.push("Entregas materiais exigem causa e impacto no próprio registro.");
  }
  if (
    risk === "MATERIAL" &&
    app.length &&
    !app.some((path) => /^src\/.+\.(?:test|spec)\.tsx?$/.test(path))
  ) {
    errors.push("Alterações materiais exigem regressão versionada no diff da entrega.");
  }
  for (const path of app) {
    const match = /(?:^|[/_.-])v([1-5])[\d\/_-]/i.exec(path);
    if (match && "V" + match[1] !== delivery?.versao) {
      errors.push("Caminho de outra versão sem escopo compatível: " + path);
    }
  }
  return errors;
}
