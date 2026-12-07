# SPEC-ADV-09 — Pokédex, Coleção e Gerenciamento de Equipes

- **Fase:** `ADV-09`
- **Bloco:** B — Combate, Captura e Progressão
- **Dependências:** `ADV-07`, `ADV-08`
- **Status:** Em Implementação

---

## 1. Objetivo

Expandir a Pokédex com rastreamento de formas vistas e variantes shiny (`seenForms`, `shinyUnlocked`), adicionar presets de equipe (`TeamPreset`) e bloquear atribuições incompatíveis entre equipe ativa e expedições/estações ocupadas.

## 2. Requisitos Funcionais

1. **Pokédex Completa:** `PokedexEntryState` registra `seen`, `recruitedCount`, `seenForms` e `shinyUnlocked`.
2. **Presets de Equipe:** `saveTeamPreset` salva 1–3 `instanceId`s válidos; `applyTeamPreset` aplica o preset em `activePartyIds` se nenhum membro estiver ocupado em `busyInstanceIds`.
3. **Bloqueio de Atribuição Incompatível:** `togglePartyMembership` e `applyTeamPreset` recusam atribuir um Pokémon que esteja listado em `busyInstanceIds`.

## 3. Critérios de Aceitação

- Testes unitários em `progression-rules.spec.ts` cobrindo `seenForms`, `shinyUnlocked`, `saveTeamPreset`, `applyTeamPreset` e bloqueio de `busyInstanceIds`.
- `/collection` exibe resumo de shiny e permite salvar/aplicar presets de equipe respeitando membros em expedição.
