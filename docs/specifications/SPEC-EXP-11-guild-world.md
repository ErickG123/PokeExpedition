# SPEC-EXP-11 — Guilda 2.5D Explorável

## 1. Requisitos Rastreáveis

- **EXP-11-R01..R05:** `GuildHubComponent` (`/guild`) monta uma praça 2.5D explorável em Three.js (`ThreeWorldRendererAdapter` + `SimulationEngine` + `AnimationFrameLoopAdapter`), mantendo controles de ouro, cura, desbloqueio e expedições idle intactos.
- **EXP-11-R04:** Navegação por teclado (WASD/setas) integrada com `InputController` e limpeza automática em `blur`.
- **EXP-11-R06..R08:** Estado compartilhado com `GuildBaseState` e `IdleSystemState` sem duplicação de save.
