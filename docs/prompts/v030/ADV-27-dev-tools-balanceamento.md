# ADV-27 — Developer Tools e Balanceamento

- **Bloco:** F — Experiência Visual, Ferramentas e Qualidade
- **Dependências:** `ADV-25`, `ADV-26`

## Objetivo

Consolidar todas as Developer Tools (`World Generator`, `Biome Editor`, `Texture Lab`, `Asset Generator`, `Sprite Lab`, `AI Arena`, `Battle Sandbox`, `Catalog Inspector`, `Performance Lab`, `Save Manager`) com simuladores em lote para balanceamento e import/export JSON validado por schema.

## Escopo Obrigatório

1. **Simuladores e Schema Validation (`src/app/features/dev-tools/` e labs):**
   - Adicionar simulador em lote (ex.: `N` combates/capturas determinísticos) para validar curvas de dano, XP e economia.
   - Garantir import/export JSON com validação explícita de schema e mensagens de erro claras.
2. **Testes e Validação:**
   - Testes unitários de validação de schema e `npm run validate`.
