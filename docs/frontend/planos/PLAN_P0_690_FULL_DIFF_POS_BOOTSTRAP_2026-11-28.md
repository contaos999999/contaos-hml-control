# PLAN P0 #690 — full_diff após bootstrap protegido

28/11/2026. Proposta, sem efeito até CI, revisão assistida elegível, merge protegido e readback. Autoridade: PLAN #868 integrado, item 2, que exige RED e PLAN separado caso o consumidor rejeite a redução legítima do diff. Autorização de continuidade do titular nesta sessão. Sem autorização de ativação.

## RCA e evidências

Base main 2ec89f664e21a3a2fc9a59606231fb81beb9d272 (#869); candidato #690 83d6cbd8b306b4fbbfb8178ebf62c97313ff810b. Manifesto protegido imutável 83b9f9491339ad90888f82017543c8cd158f01ad, 14 caminhos autorizados. Contrato MISSAO_ATIVA_4_1.json blob a237e3ed2b71a1a9db523e681aa1a8cf55cdf2f6 foi integrado via #869 (CI 6/6, revisão 6098938725), com activation_authorized=false. Reancoragem 4e0d0b282d9b8859921a801948baa2609d42f44c preservou os demais caminhos e retirou o contrato do diff por identidade de blob. GREEN focal PLAN-S3-01 comprovado no job 141035640077; rebind RCA revisado e implementado em 83d6cbd8.

RED operacional subsequente: [V2 job 141036246070](https://github.com/contaos999999/contaos-hml-control/actions/runs/46163636337/job/141036246070), matriz integral FAIL, suites Python 93, RCA 290 e fila 44 PASS; controle MANDATED_FULL_DIFF MISSING_WITNESS/UNPROVEN e issues Controle critico sem testemunha / EXECUTION. Causa: auditFullProtocol (condição MANDATED_FULL_DIFF, linhas 1256–1260 do candidato) exige paths.length===14 e Set.size===14; consumidor de preauditoria (linhas 2764–2770) exige exactSet(paths,manifest.files). O diff real possui 13 caminhos legitimamente; manifesto permanece 14. Não modificar manifesto, não inserir alterações artificiais no contrato, não declarar material PASS. Dossiê 15270353263 é inventário, não testemunha.

## Escopo e critérios de execução

Após integração deste PLAN e readback, reancorar #690 sem force, reconfirmar backend/main e origem do manifesto. Implementar RED focal nas duas funções antes do BUILD: caso positivo somente para diferença exata entre 14 caminhos autorizados e contrato único já integrado por #869, com base protegida autenticada, ancestralidade, blob idêntico no HEAD/base, modo idêntico e ausência de alteração/renomeação. O caso real deve ser verificável por Git e autoridade integrada, não por um campo autodeclarado. Preservar caso histórico 14/14 legítimo quando aplicável, rejeitar 12/14, 13/14 omitindo outro caminho, path extra, duplicata, alteração de modo, renomeação, blob diferente, autoridade falsa, base obsoleta e origem indisponível. Não aceitar subconjunto genérico. O controle full_diff continua avaliando todos os caminhos e renomeações.

BUILD restrito a scripts/p0-rca-impact-gate.mjs e scripts/p0-rca-impact-gate.test.mjs na allowlist existente, com workflow da auditoria somente se RED provar necessidade de transportar prova Git autenticável. Verificar todos os consumidores 14/14, sem reduzir escopo ou contagens normativas. Revalidar pins da suíte por revisão material do delta e registro da origem; preservar pins restantes. Não alterar manifesto protegido, contrato, permissões, ruleset, app, produto ou backend nesta correção. Não alterar critério de ativação. Provar GREEN focal e testes negativos, regressões, V2 e Teste C no snapshot atualizado; emitir recibos vigentes. Esta correção não constitui testemunha material PLAN-S3-01 nem certificação integral.

Em seguida, produzir/testar/autenticar testemunhas materiais individuais sob PLAN #868, 137 regras, 381 sentenças, 118 fontes, 9316 pares, 19904 vínculos, sem amostragem substitutiva. Rito de pins do contrato/watchdog permanece separado. Gate semântico INCONCLUSIVE até comprovação; #690 não integrada; HML, PROD, N17(c), App e fila real NO-GO.

## Aceite deste PLAN

Diff único documental, CI, revisão assistida, merge protegido e readback. Nenhum BUILD antes de eficácia deste PLAN; RED operacional acima preservado e RED focal dos novos critérios obrigatório antes da implementação.
