---
name: procedural-asset-development
description: >
  Criação de geradores procedurais determinísticos de texturas, vegetação, rochas,
  estruturas e biomas baseados em receitas versionadas e seed.
---

# Skill: Desenvolvimento de Assets Procedurais

## 1. Objetivo

Garantir que todo conteúdo de cenário seja gerado por código de forma determinística e validada.

## 2. Quando utilizar

Ao criar geradores de textura, geometria, biomas ou composição de mundo (Fases 04–10).

## 3. Pré-requisitos

- Receita tipada em `procedural/models/` e validada por `procedural-validator.ts`.

## 4. Rules relacionadas

- `.agents/rules/procedural-generation.md`
- `.agents/rules/game-engine-boundaries.md`

## 5. Procedimento de execução

1. Defina a receita e valide limites de polígonos/resolução.
2. Derive RNG via `createDerivedRandomStream`.
3. Gere descritores puros em `procedural/` e converta em Three.js apenas em `rendering/`.

## 6. Exemplos corretos

- `src/app/game-engine/procedural/registry/generator-registry.ts`

## 7. Antipadrões

- Importar `three` dentro de `procedural/`.
- Depender de PNGs ou modelos externos para cenários.

## 8. Validações obrigatórias

- `npm run procedural:validate`
- `npm test`

## 9. Critérios de conclusão

Mesma seed + receita produz `descriptorHash` idêntico; sem dependência externa.
