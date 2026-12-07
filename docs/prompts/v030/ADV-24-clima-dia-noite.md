# ADV-24 — Clima e Ciclo de Dia e Noite (`Checkpoint 05`)

- **Bloco:** E — Expansão de Conteúdo e Ambientes (**Fechamento do Checkpoint 05**)
- **Dependências:** `ADV-23`

## Objetivo

Implementar ciclo determinístico de dia e noite (`Amanhecer`, `Dia`, `Entardecer`, `Noite`) e estados climáticos (`Limpo`, `Chuva`, `Tempestade`, `Neve`/`Neblina`) afetando iluminação Three.js, partículas procedurais, áudio ambiente e modificadores de encontro/combate.

## Escopo Obrigatório

1. **Modelo e Simulação (`src/app/game-engine/simulation/` & `rendering/`):**
   - `DayNightPeriod`, `WeatherKind`, `EnvironmentCycleState` em `.model.ts`.
   - Adaptação de luz direcional/ambiente/neblina no `ThreeWorldRendererAdapter` respeitando `reducedMotion` e presets de qualidade.
   - Influência climática em taxas de encontro e bônus elemental leve.
2. **Checkpoint 05:**
   - Executar `npm run validate` e `npm run test:e2e`, registrar `ADV-24-REPORT.md` e atualizar o roadmap.
