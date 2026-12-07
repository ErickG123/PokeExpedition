# ADV-16 — Guilda Explorável e Expansível

- **Bloco:** D — Guilda, Gerenciamento e Idle
- **Dependências:** Bloco C (`ADV-11`..`ADV-15`)

## Objetivo

Consolidar a Guilda como base explorável e expansível com 10 estações procedurais em layout persistente, NPCs funcionais, entradas/portais e acesso contextual por proximidade ou clique.

## Escopo Obrigatório

1. **Layout Persistente de Estações (`src/app/game-engine/domain/expedition/` & `features/guild-hub/`):**
   - Definir as 10 estações (Portal de Expedição, Quadro de Missões, Enfermaria/Fonte, Banco/Coleção, Forja/Crafting, Loja, Incubadora, Estação Idle, Treinamento, Arquivo Pokédex) em `.model.ts`.
2. **Interação Contextual em `/guild`:**
   - Permitir caminhar ou clicar em qualquer estação para abrir o painel correspondente sem sair do fluxo contínuo da Guilda.
3. **Testes e Validação:**
   - Testes unitários das estações/desbloqueios e `npm run validate`.
