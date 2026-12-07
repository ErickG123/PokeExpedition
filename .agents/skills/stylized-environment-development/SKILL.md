# Skill: Desenvolvimento de Ambientes Estilizados (`stylized-environment-development`)

## Quando usar

Ao criar ou evoluir terreno, água, iluminação, árvores, rochas, vegetação rasteira e atmosferas de bioma.

## Passos obrigatórios

1. Consultar `docs/game-design/art-direction.md` e `.agents/rules/visual-art-direction.md`.
2. Definir parâmetros visuais exclusivamente em arquivos `*.model.ts` e presets determinísticos por seed.
3. Garantir que a elevação visual do terreno corresponda à amostragem de altura da simulação (`sampleTerrainHeight`).
4. Validar com `npm run validate` e screenshots reais via Playwright.
