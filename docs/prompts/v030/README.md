# PokéExpedition v0.3.0 — Prompts das Fases Pendentes (`ADV-11` a `ADV-29`)

Este diretório contém o prompt mestre de continuidade e os prompts detalhados de cada fase pendente do ciclo **PokéExpedition v0.3.0 — Advanced Gameplay & World Expansion**, a partir do **Checkpoint 02** (`ADV-00` a `ADV-10` concluídas).

## Como Retomar em uma Nova Sessão

1. Ler [`AGENTS.md`](../../../AGENTS.md), [`.agents/`](../../../.agents/README.md) e [`docs/roadmap/advanced-gameplay-execution-status.md`](../../roadmap/advanced-gameplay-execution-status.md).
2. Executar a próxima fase marcada como `Pendente` seguindo o prompt correspondente neste diretório.
3. Para **cada fase (`ADV-XX`)**:
   - Criar `docs/specifications/advanced-gameplay/SPEC-ADV-XX.md`.
   - Implementar respeitando estritamente `ARCH-001..015` (HTML/SCSS externos, interfaces/aliases somente em `.model.ts`, `game-engine/` isolada de Angular/DOM, Signals + zoneless).
   - Manter compatibilidade offline-first, PT-BR/EN e catálogo real de PokéAPI/PMD SpriteCollab.
   - Escrever testes unitários (Vitest) e E2E (Playwright) nos Checkpoints (`03`, `04`, `05`, `06`, `07`).
   - Executar `npm run format` e `npm run validate` (e `npm run test:e2e` nos checkpoints).
   - Registrar evidências reais em `docs/reports/ADV-XX-REPORT.md`.
   - Atualizar `docs/roadmap/advanced-gameplay-execution-status.md` marcando a fase como `CONCLUÍDA`.
   - Realizar commit (Conventional Commits) e `git push origin main` ao final de cada fase.

## Índice das Fases Pendentes

- **Bloco C — Mundo, Exploração e Conteúdo (`Checkpoint 03` após `ADV-15`):**
  - [`ADV-11-mundo-conectado.md`](./ADV-11-mundo-conectado.md)
  - [`ADV-12-masmorras-expedicoes.md`](./ADV-12-masmorras-expedicoes.md)
  - [`ADV-13-chefes-encontros.md`](./ADV-13-chefes-encontros.md)
  - [`ADV-14-progressao-roguelite.md`](./ADV-14-progressao-roguelite.md)
  - [`ADV-15-missoes-eventos-pois.md`](./ADV-15-missoes-eventos-pois.md)
- **Bloco D — Guilda, Gerenciamento e Idle (`Checkpoint 04` após `ADV-21`):**
  - [`ADV-16-guilda-exploravel.md`](./ADV-16-guilda-exploravel.md)
  - [`ADV-17-construcoes-profissoes.md`](./ADV-17-construcoes-profissoes.md)
  - [`ADV-18-expedicoes-idle-offline.md`](./ADV-18-expedicoes-idle-offline.md)
  - [`ADV-19-ovos-incubacao-shiny.md`](./ADV-19-ovos-incubacao-shiny.md)
  - [`ADV-20-amizade-naturezas.md`](./ADV-20-amizade-naturezas.md)
  - [`ADV-21-economia-lojas-crafting.md`](./ADV-21-economia-lojas-crafting.md)
- **Bloco E — Expansão de Conteúdo e Ambientes (`Checkpoint 05` após `ADV-24`):**
  - [`ADV-22-expansao-catalogo.md`](./ADV-22-expansao-catalogo.md)
  - [`ADV-23-novos-biomas.md`](./ADV-23-novos-biomas.md)
  - [`ADV-24-clima-dia-noite.md`](./ADV-24-clima-dia-noite.md)
- **Bloco F — Experiência Visual, Ferramentas e Qualidade (`Checkpoints 06 e 07`):**
  - [`ADV-25-hud-experiencia.md`](./ADV-25-hud-experiencia.md)
  - [`ADV-26-animacoes-vfx-audio.md`](./ADV-26-animacoes-vfx-audio.md)
  - [`ADV-27-dev-tools-balanceamento.md`](./ADV-27-dev-tools-balanceamento.md)
  - [`ADV-28-performance-persistencia-testes.md`](./ADV-28-performance-persistencia-testes.md)
  - [`ADV-29-consolidacao-release.md`](./ADV-29-consolidacao-release.md)
