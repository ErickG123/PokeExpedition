# ADV-22 — Expansão do Catálogo Pokémon

- **Bloco:** E — Expansão de Conteúdo e Ambientes
- **Dependências:** Bloco D (`ADV-16`..`ADV-21`)

## Objetivo

Expandir incrementalmente o catálogo offline além das 30 espécies atuais (priorizando Geração 1 + formas relevantes), garantindo validação de integridade, cobertura de sprites PMD SpriteCollab e registro de créditos/proveniência.

## Escopo Obrigatório

1. **Manifesto e Importação Offline:**
   - Atualizar `public/game-data/pokemon/target-catalog.manifest.json` e executar os scripts de importação/validação (`npm run pokemon:assets:report`, `validate-manifests`).
   - Garantir que todas as novas espécies possuam dados normalizados em `public/game-data/` e sprites/retratos válidos em `public/assets/pokemon/`.
2. **Testes e Validação:**
   - Atualizar testes de catálogo/validador e executar `npm run validate`.
