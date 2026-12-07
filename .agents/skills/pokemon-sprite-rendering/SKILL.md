---
name: pokemon-sprite-rendering
description: >
  Renderização 2.5D de sprites Pokémon em Three.js ortográfico com billboard, NearestFilter,
  âncora nos pés, escala proporcional, direções e controlador de animações com fallback explícito.
---

# Skill: Renderização e Animação de Sprites Pokémon

## 1. Objetivo

Exibir e animar sprites importados no Sprite Lab e no mundo 3D ortográfico preservando proporções, pivô e cache.

## 2. Quando utilizar

Ao integrar sprites no Sprite Lab, seleção inicial, HUD, combate ou exploração.

## 3. Pré-requisitos

- Manifestos normalizados em `public/assets/pokemon/manifests/`.

## 4. Rules relacionadas

- `.agents/rules/sprite-animation.md`
- `.agents/rules/game-engine-boundaries.md`

## 5. Procedimento de execução

1. Resolva o manifesto via `PokemonAssetResolverService`.
2. Atualize frame/direção usando `SpriteAnimationController` na engine pura.
3. Projete em billboard Three.js via `PokemonSpriteBillboardAdapter` com `NearestFilter` e `ResourceCache`.

## 6. Exemplos corretos

- `src/app/game-engine/rendering/pokemon-sprite.adapter.ts`

## 7. Antipadrões

- Esticar sprites para dimensões fixas ignorando `frameWidth`/`frameHeight`.

## 8. Validações obrigatórias

- `npm run validate`
- `npm run test:e2e`

## 9. Critérios de conclusão

Sprites renderizados sem distorção, com direções/animações corretas e `dispose()` limpo.
