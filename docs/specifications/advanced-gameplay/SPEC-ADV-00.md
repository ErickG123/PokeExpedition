# SPEC-ADV-00 — Baseline e Consolidação das Implementações Anteriores (`v0.3.0`)

## 1. Objetivo

Estabelecer a linha de base verificável do **PokéExpedition** após a conclusão das Fases `00–21`, `AUX-01–05` e `EXP-00–21`, antes de iniciar os blocos `A` a `F` da expansão `v0.3.0`.

## 2. Escopo e Requisitos

- **ADV-00-R01:** Verificar o estado real dos problemas críticos resolvidos em `EXP-00..21` e `AUX-05` (spawn selvagem, ataques/movesets, colisões por tronco/rocha, estabilidade de água, pivôs de sprites, sombras, sync de hash/seed e i18n).
- **ADV-00-R02:** Registrar baseline de testes unitários, E2E, cobertura, build, arquitetura (`ARCH-001`..`015`) e assets importados (`30/30` espécies, `1168` sprites).
- **ADV-00-R03:** Criar matriz de rastreabilidade e plano de dependências `ADV-00..29` em `docs/roadmap/advanced-gameplay-execution-status.md`.

## 3. Critérios de Aceite

- Nenhum problema P0 conhecido em aberto.
- `npm run validate` e `npm run architecture:test` aprovados.
- Documento persistente de retomada criado.
