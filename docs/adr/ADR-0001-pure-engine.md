# ADR-0001: Engine Pura Desacoplada do Angular

## Status

Aceito

## Contexto

O projeto combina uma interface de usuário rica (menus, laboratórios, configurações, HUD) com simulação determinística de mundo, geração procedural e renderização 3D ortográfica. Acoplar a simulação ao ciclo de detecção de mudanças do Angular ou ao Three.js dificulta testes headless, quebra o determinismo e degrada performance por frame.

## Decisão

A pasta `src/app/game-engine/` será organizada em camadas com dependências unidirecionais:

- `domain/`: tipos, contratos (`.model.ts`), invariantes e funções puras.
- `simulation/`: estado e avanço determinístico por ticks/segundos.
- `procedural/`: geradores determinísticos baseados em seed e receitas.
- `rendering/`, `input/`, `audio/`: adaptadores que consomem o estado da engine e interagem com Three.js, DOM/eventos e Web Audio.

`domain`, `simulation` e `procedural` **nunca** importam Angular (`@angular/*`), `three`, DOM (`window`, `document`) ou `IndexedDB`/`Dexie`.

## Consequências

- **Positivas:** Testes unitários rápidos em Node/Vitest sem DOM ou WebGL; replay e snapshot determinísticos; troca futura de renderer ou UI sem reescrever regras de negócio.
- **Negativas:** Necessidade de adaptadores explícitos (bridges/services no Angular) para projetar snapshots da engine em Signals da UI.
