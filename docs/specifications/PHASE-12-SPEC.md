# Especificação da Fase 12 — Importador PMD e Sprite Lab

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0003, ADR-0005, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Consolidar a validação estrita de `AnimData.xml`, dimensões de sheets, aliases `CopyOf`, proveniência/créditos e fallback explícito do pipeline PMDCollab/SpriteCollab, além de expandir o **Sprite Lab** (`/dev-tools/sprite-lab`) com modo demo geométrico original (sem dependência de arte importada) e ajuste validado/exportável de override de escala e pivot.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F12-REQ-01 | **Validação XML e Sheets PMD:** Validar `AnimData.xml` (`FrameWidth`, `FrameHeight`, `Durations`, aliases `CopyOf` válidos/órfãos) e consistência de dimensões/padding dos spritesheets.                                                                |
| F12-REQ-02 | **Fallback Explícito e Proveniência:** Preservar `credits.txt`/créditos por sprite e aplicar fallback explícito (`Idle -> Walk` estático ou criatura geométrica original) sem alegar animação inexistente.                                              |
| F12-REQ-03 | **Testes Automatizados de XML/Sheets/Créditos:** Testar XML malformado, aliases `CopyOf`, padding/dimensões inconsistentes, sprite ausente e créditos com fixtures locais sem rede.                                                                     |
| F12-REQ-04 | **Sprite Lab Avançado (`/dev-tools/sprite-lab`):** Seleção de espécie/forma, ações, direções 4/8, play/pause/step, zoom nearest, grade, bbox, pivot, offsets, créditos, modo demo geométrico original e override validado/exportável de escala e pivot. |

## 3. Contratos Principais

- `tools/pokemon/anim-xml-parser.mjs`: `parseAnimDataXml`, `validateAnimDataXml`, `validateSpriteSheetDimensions`.
- `src/app/features/sprite-lab/sprite-lab.component.ts`: controles de `demoMode`, `scaleOverride`, `pivotOffsetX`, `pivotOffsetY` e `exportOverrideJson()`.

## 4. Critérios de Aceite (Gate)

1. `node --test tools/pokemon/anim-xml-parser.test.mjs` e `npm run pokemon:assets:validate` aprovados com cobertura de XML malformado, `CopyOf`, padding/inconsistência de sheet, sprite ausente e créditos.
2. Sprite Lab funcional com assets reais (30 espécies), modo demo geométrico original offline e exportação JSON de override de escala/pivot sem alterar manifestos originais.
3. `npm run validate` e `npm run test:e2e` passam integralmente com evidência visual em `docs/reports/PHASE-12-REPORT.md`.

## 5. Exclusões

- Não implementar movimentação de entidades nem combate nesta fase (Fases 13 e 15).
