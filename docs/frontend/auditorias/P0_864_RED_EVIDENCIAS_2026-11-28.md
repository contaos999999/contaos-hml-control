# P0 #864 — evidência causal e BUILD candidato

- PLAN #865 integrado d7b0adeb6a418ad53f9dc6e3723309180c3deb5e; review 6097626086; emenda #867 integrada cb2b4ffc1d99785e92a2acf98081267a75276d84; review 6097650130.
- Incidente F6-C0043: run 46137006372 job 140954433255; 2448/2449, repetição passou sem alteração. Não certificado por repetição.
- RED focal: 7bbc8d9197eda89ad01e408750272e6678ff92b5; run 46141936389 job 140969559814; 22 PASS/2 FAIL.
- RED no workflow original: 98a1f244f8ca797751e1d0bf2894312da6472075; https://github.com/contaos999999/contaos-hml-control/actions/runs/46142388620; job 140971057268; 22 PASS/2 FAIL esperados, mouse e teclado; CAUSAL_SELECTION_OVERWRITTEN expected o2 received o1. Job causal concluído failure. A conclusão global do run é exigida pelo guard antes de aceitar o BUILD.
- Causa: setter de valor no efeito de restauração sobrescreve escolha explícita agendada entre captura e atualização. Correção mínima: updater funcional preserva qualquer seleção atual não nula.
- BUILD final: somente componente, teste, ficha RCA e este registro; workflow original blob 34fd49be04b1a2d375779e57a7ea9d072fbe8ed2 restaurado. A ficha anterior F2 preservada no histórico da main cb2b4ffc1d99785e92a2acf98081267a75276d84.
- GREEN/NEG/REG e CI global ainda não comprovados neste registro. Sem certificação, sem autorização HML/PROD.
