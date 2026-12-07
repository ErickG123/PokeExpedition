# ADV-23 — Novos Biomas Procedurais

- **Bloco:** E — Expansão de Conteúdo e Ambientes
- **Dependências:** `ADV-22`

## Objetivo

Implementar novos biomas procedurais distintos (`Planície Dourada`, `Vulcão Escarlate`, `Montanha Congelada`, e adicionais como Pântano/Sombria/Deserto/Ruínas conforme validação de qualidade visual e desempenho), com presets de terreno, vegetação, iluminação e tabelas ecológicas de spawn próprias.

## Escopo Obrigatório

1. **Presets e Geradores (`src/app/game-engine/procedural/biomes/`):**
   - Adicionar novos `BiomePreset`s com paletas, alturas, água/lava/gelo e assets procedurais dedicados em `.model.ts` e presets.
   - Integrar tabelas de encontros em `BIOME_ENCOUNTER_TABLES` e nós no Mapa-Múndi (`ADV-11`).
2. **Testes e Validação:**
   - Testes determinísticos em múltiplas seeds garantindo conectividade A\* e ausência de tiles bloqueados, além de `npm run validate`.
