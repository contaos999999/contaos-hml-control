# Governança do frontend ContaOS 4.1

Use a [governança de desenvolvimento 4.1](https://github.com/contaos999999/develop/blob/main/docs/prompts/GOVERNANCA_DESENVOLVIMENTO_4_1.md). O rito funcional agrupa planejamento, implementação, regressões, revisão assistida por `edivan5002`, merge protegido e validação. As dependências técnicas orientam a ordem das entregas. Os 100 regulares, 97 atômicos e o escopo cumulativo V1–V5 seguem como requisitos. Cada versão tem uma homologação consolidada. PROD exige validação humana e autorização próprias.

## Escopo no próprio PR

Para uma entrega nova de código de aplicação, use um único arquivo `docs/frontend/entregas/<nome-da-entrega>.json`. O gate aceita o registro no mesmo commit da implementação. O histórico e as PRs legadas continuam legíveis com o formato anterior. A proteção de caminhos reservados, credenciais, backend, tipos certificados e aprovações materiais de BRAND-01 segue no Zero-Drift.

Campos do escopo:

- `schema` com valor `contaos.entrega-frontend.v1`.
- `versao`, `regulares`, `objetivo` e `arquivos` com os caminhos literais modificados.
- `risco` com valor `ROTINA` ou `MATERIAL`.
- `dependencias` com os contratos, versões e regressões necessários à entrega.
- `testes` com os cenários reproduzíveis cobertos pela suíte.
- `provas_navegador` com os caminhos literais alterados para ampliar o Teste C da entrega. A lista aceita `scripts/testc/visual-audit.mjs`, `scripts/testc/visual-audit.test.mjs` e `scripts/testc/v2-integracao-visual.mjs`. A mesma entrega de aplicação deve ter classificação MATERIAL e incluir a regressão em `visual-audit.test.mjs`. Alterações em workflows e gates seguem pelo fluxo protegido próprio.
- `causa` e `impacto` para mudanças materiais, além da regressão versionada.

O CI valida os arquivos e o catálogo protegido. Build, TypeScript, Vitest, identidade visual, lock, segurança e Teste C aplicável continuam com evidência nativa. A revisão protege a classificação de risco e a compatibilidade entre repositórios.

## Fiscal Universal e homologação

As provas da PR #690, inclusive o [snapshot de 217 pares e 434 vínculos](../auditorias/fiscal-universal/LOTE_OPERACIONAL_217_SNAPSHOT_20261129.json), permanecem disponíveis para consulta. O rito de coleta combinatória, autenticações repetitivas e recibos administrativos foi substituído pela cobertura verificável dos requisitos e interações materiais no CI. Os resultados existentes conservam sua conclusão e modalidade. Qualquer aproveitamento de código fiscal segue pelas entregas funcionais que precisam dele.

Na homologação de uma versão, reúna os testes dos cenários funcionais, de integração interna e de compatibilidade cumulativa. Registre o escopo, as pendências e limitações, os dois HEADs, os runs, a revisão assistida e o estado de integração. Certificados anteriores conservam o escopo original. Consulte o [checkpoint oficial](../ESTADO_E_RETOMADA_CONTAOS_4_1.md) após cada entrega.

O registro de uma versão homologada fica em `docs/frontend/homologacoes/<V1–V5>.json`. Use `schema: contaos.homologacao.v1`, `versao`, `status: PASS`, `escopo`, `integracao: MERGED`, `regulares`, `atomicos`, `pendencias` e `limitacoes`. Preencha `cenarios.funcional`, `cenarios.interna` e `cenarios.cumulativa` com a cobertura comprovada. Em `repositorios.frontend` e `repositorios.backend` inclua `head`, número da `pr` de integração, ID da `revisao` assistida e IDs das `execucoes` pertinentes. O workflow verifica a revisão, o merge, o SHA e a conclusão dos runs no GitHub. Pendências impeditivas ficam no checkpoint até sua resolução.
