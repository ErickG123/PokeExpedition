---
name: pokemon-sprite-import
description: >
  Importação de spritesheets, AnimData.xml, retratos e créditos do PMDCollab SpriteCollab
  para public/assets/pokemon/ com geração de manifestos normalizados.
---

# Skill: Importação de Sprites PMD

## 1. Objetivo

Baixar sprites reais, `AnimData.xml`, shiny/retratos disponíveis e créditos do SpriteCollab, gerando manifestos normalizados.

## 2. Quando utilizar

Ao adicionar espécies ao manifesto ou atualizar sprites locais.

## 3. Pré-requisitos

- `public/game-data/pokemon/target-catalog.manifest.json` configurado.

## 4. Rules relacionadas

- `.agents/rules/pokemon-assets.md`
- `.agents/rules/asset-provenance.md`

## 5. Procedimento de execução

1. Execute `npm run pokemon:sprites:import` (ou `npm run pokemon:bootstrap`).
2. Verifique créditos e ausências em `public/assets/pokemon/manifests/coverage-report.json`.

## 6. Exemplos corretos

- `tools/pokemon/import-sprites.mjs`

## 7. Antipadrões

- Presumir que toda espécie possui todas as animações sem ler `AnimData.xml`.

## 8. Validações obrigatórias

- `npm run pokemon:assets:validate`
- `npm run pokemon:assets:report`

## 9. Critérios de conclusão

Manifestos normalizados e relatório de cobertura gerados com créditos preservados.
