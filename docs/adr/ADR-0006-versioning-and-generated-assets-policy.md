# ADR-0006: Política de Versões e Assets Gerados por Código

## Status

Aceito

## Contexto

Projetos web com múltiplas dependências (Angular, Three.js, Vitest, Playwright) sofrem quebras silenciosas se versões forem atualizadas sem verificação, e assets manuais pesados inviabilizam o escopo enxuto e determinístico.

## Decisão

1. **Dependências:** Versões são fixadas via `package-lock.json`; `npm ci` é obrigatório no CI. Atualizações major só ocorrem mediante verificação de compatibilidade e registro em ADR/relatório.
2. **Assets de cenário:** 100% gerados por código (texturas, vegetação, rochas, estruturas, terrenos, VFX e áudio procedural). Nenhum asset manual de cenário é obrigatório em runtime.
3. **Commit e Qualidade:** Conventional Commits validados via Husky + commitlint, ESLint, Prettier, typecheck e testes automatizados.

## Consequências

- **Positivas:** Builds reproduzíveis, repositório leve, histórico limpo e pipeline 100% verificável.
- **Negativas:** Maior investimento inicial em ferramentas procedurais (Texture Lab, Asset Generator, Biome Editor).
