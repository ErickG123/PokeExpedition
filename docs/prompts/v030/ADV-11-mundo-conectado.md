# ADV-11 — Mundo Conectado e Mapa-Múndi

- **Bloco:** C — Mundo, Exploração e Conteúdo
- **Dependências:** Bloco B (`ADV-05`..`ADV-10`)

## Objetivo

Implementar um mapa-múndi conectado e procedural com regiões jogáveis (`Floresta Esmeralda`, `Caverna Cristalina`, `Costa Azul`), regras de desbloqueio progressivo, níveis recomendados e viagem integrada entre a Guilda, o mapa-múndi e `/play`.

## Escopo Obrigatório

1. **Modelo e Grafo de Regiões (`src/app/game-engine/domain/world/` ou `procedural/`):**
   - Definir `WorldRegionId`, `WorldRegionNode`, `WorldMapState` em `.model.ts` (ID, nome PT-BR/EN, bioma base, nível recomendado, pré-requisitos de desbloqueio, conexões).
   - Funções puras para inicializar o mapa, consultar regiões desbloqueadas e desbloquear novas regiões ao concluir expedições/chefes.
2. **Persistência e Sessão:**
   - Persistir `worldMap` em `GameplaySessionService` e no `SaveGamePayload`.
3. **UI e Navegação (`/world-map` ou painel integrado em `/guild`):**
   - Exibir nós conectados, status (`bloqueada`, `disponível`, `concluída`), nível recomendado e ação de viajar diretamente para `/play?biome=...&region=...&seed=...`.
4. **Testes e Validação:**
   - Testes unitários de grafo/desbloqueio determinístico e `npm run validate`.
