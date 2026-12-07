# Próximas Fases de Desenvolvimento — PokéExpedition

Com as Fases **00 a 21** e os ciclos auxiliares **AUX-01 a AUX-04** concluídos e validados, o projeto encontra-se consolidado como vertical slice jogável, offline-first e arquiteturalmente auditado.

## Roadmap Recomendado

1. **Fase 22 — Refinamento Visual de Bordas & Shaders Estilizados (P2):**
   - Blending suave entre tiles de água e areia (`coast`), variação de silhueta em rochas de caverna (`cave`) e partículas ambientais sutis por bioma.
2. **Fase 23 — Cobertura de Testes & E2E de Jornada Completa Persistida (P1/P2):**
   - Habilitação de `@vitest/coverage-v8` no ambiente CI/offline cache e teste E2E ponta a ponta com captura, save em IndexedDB, recarregamento da página e verificação em `/collection` e `/guild`.
3. **Fase 24 — Expansão de Conteúdo (Novas Espécies, Biomas e Missões da Guilda) (P3):**
   - Ampliação incremental do manifesto Pokémon além das 30 espécies atuais e novos biomas (ex.: ruínas antigas / planície dourada).
