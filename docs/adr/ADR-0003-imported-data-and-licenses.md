# ADR-0003: Dados Importados, Direitos Autorais e Licenças

## Status

Aceito

## Contexto

O projeto prevê suporte opcional a catálogos e sprites via PokéAPI e PMD SpriteCollab, mas o runtime padrão deve funcionar 100% offline e sem violar direitos de propriedade intelectual na distribuição.

## Decisão

- O modo padrão utiliza criaturas geométricas originais geradas por código, funcionando sem nenhum download externo.
- Adaptadores para PokéAPI e PMD SpriteCollab são ferramentas/importadores opcionais que geram catálogos/manifestos locais versionados, preservando créditos, licenças e proveniência.
- Assets protegidos de terceiros não são redistribuídos por padrão no repositório sem autorização explícita.

## Consequências

- **Positivas:** Conformidade legal, desenvolvimento e testes offline imediatos, zero dependência de APIs externas em runtime.
- **Negativas:** Pipeline de importação precisa de validação rigorosa de manifesto, fallback para placeholders geométricos e testes com fixtures locais.
