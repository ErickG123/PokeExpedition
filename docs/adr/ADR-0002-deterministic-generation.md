# ADR-0002: Geração Determinística por Seed, Versão e Receitas

## Status

Aceito

## Contexto

Cenários, texturas, vegetação, estruturas, biomas e comportamento de IA precisam ser reproduzíveis entre sessões, testes automatizados e compartilhamento de seeds, sem depender de pacotes manuais de assets.

## Decisão

Toda geração procedural e simulação determinística deve utilizar um PRNG injetável (`SeedValue` + stream independente) e receitas versionadas. É proibido o uso de `Math.random()`, `Date.now()` ou `performance.now()` dentro do domínio determinístico.

## Consequências

- **Positivas:** Mesma seed + mesma versão + mesmos comandos produzem o mesmo resultado; depuração e validação automatizada de mapas e biomas.
- **Negativas:** Mudanças em algoritmos de geração exigem incremento de versão da receita/gerador para manter rastreabilidade.
