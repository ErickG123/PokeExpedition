# AUX-04 — Pokémon Asset Coverage Report

## 1. Métricas Reais (`npm run pokemon:assets:report`)

- **Espécies cobertas no manifesto:** `30 / 30` (`100%` do conjunto curado do manifesto).
- **Arquivos de sprite:** `1168` arquivos (`6.92 MB`).
- **Arquivos de game-data (PokéAPI offline-first):** `8` arquivos (`45.7 KB`).
- **Tamanho total combinado (`public/assets/pokemon` + `public/game-data`):** `1176` arquivos, `7.305.585` bytes (`~6.97 MB`).

## 2. Integração e Carregamento Offline

- `PokemonAssetResolverService` (`pokemon-asset-resolver.service.spec.ts`) resolve caminhos locais de spritesheets, `AnimData`, retratos e fallbacks sem chamadas externas.
- `e2e/shell.spec.ts` validou navegação completa com interceptação de rede confirmando `externalRequests.length === 0`.

## 3. Licenciamento e Distribuição Pública

- Dados textuais/numéricos baseados na **PokéAPI v2** e sprites animados do **PMDCollab SpriteCollab** mantêm rastreabilidade e créditos individuais nos manifestos em `public/assets/pokemon/`.
- Antes de qualquer distribuição pública comercial ou aberta fora de protótipo/estudo, é obrigatório revisar os termos de atribuição dos autores individuais do SpriteCollab e a política de propriedade intelectual aplicável à franquia Pokémon.
