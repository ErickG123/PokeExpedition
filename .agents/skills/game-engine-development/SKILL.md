---
name: game-engine-development
description: >
  Implementação de lógica determinística na Game Engine (domain, simulation, rendering, input, audio)
  mantendo isolamento total do Angular e DOM na camada pura.
---

# Skill: Desenvolvimento da Game Engine

## 1. Objetivo

Construir sistemas de simulação determinísticos e adaptadores gráficos/áudio desacoplados da UI.

## 2. Quando utilizar

Ao implementar simulação, física, colisão, IA, combate ou adaptadores Three.js/Web Audio.

## 3. Pré-requisitos

- Contratos definidos em `domain/models/*.model.ts`.

## 4. Rules relacionadas

- `.agents/rules/game-engine-boundaries.md`
- `.agents/rules/performance-standards.md`

## 5. Procedimento de execução

1. Modele estado e comandos em `domain/` ou `simulation/` sem importar Angular, Three.js ou DOM.
2. Use `RandomStream` injetável e `fixedDeltaSeconds`.
3. Exponha snapshots imutáveis para os adaptadores em `rendering/`.

## 6. Exemplos corretos

- `src/app/game-engine/simulation/simulation-engine.ts`

## 7. Antipadrões

- Usar `Math.random()` ou `Date.now()` no domínio determinístico.
- Alterar `WorldState` diretamente a partir de um mesh Three.js.

## 8. Validações obrigatórias

- `npm run architecture:check`
- `npm test`

## 9. Critérios de conclusão

Simulação determinística verde em Vitest (Node/headless) e `ARCH-009` sem violações.
