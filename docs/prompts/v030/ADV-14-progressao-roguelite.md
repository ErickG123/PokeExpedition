# ADV-14 — Progressão Roguelite

- **Bloco:** C — Mundo, Exploração e Conteúdo
- **Dependências:** `ADV-12`, `ADV-13`

## Objetivo

Adicionar sistema de melhorias temporárias (relíquias/bênçãos de expedição) obtidas ao concluir andares/marcos de masmorra, estritamente isoladas da progressão permanente da conta.

## Escopo Obrigatório

1. **Contratos e Pool Roguelite (`src/app/game-engine/domain/expedition/`):**
   - `RunRelicSpec`, `RogueliteRunModifiers` em `.model.ts` (ex.: `+15% ATK`, `+10% Crit`, `+20% XP`, escudo inicial por andar).
   - Seleção determinística de 3 opções por marco de andar (`pickRelicChoices`) e aplicação acumulada na run atual.
   - Limpeza garantida ao retornar para a Guilda ou encerrar expedição (nunca vaza para fora da run).
2. **UI de Escolha em `/play`:**
   - Modal/overlay acessível para escolher 1 entre 3 bênçãos ao avançar de andar.
3. **Testes e Validação:**
   - Testes unitários garantindo determinismo e isolamento completo ao fim da run, mais `npm run validate`.
