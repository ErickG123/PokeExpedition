# Game Design Document (GDD) — PokéExpedition (Visão & MVP)

## 1. Visão do Projeto

**PokéExpedition** é um jogo web 2.5D offline-first de exploração e guilda de expedições, construído com cenários 3D low-poly procedurais em câmera ortográfica e personagens 2D. O jogador gerencia uma pequena guilda, monta uma equipe de até 3 criaturas e explora biomas gerados deterministicamente por seed, evoluindo sua equipe e desbloqueando expedições.

> _Nota:_ "PokéExpedition" é um nome provisório; disponibilidade de marca não verificada.

## 2. Pilares de Design

1. **100% Offline & Estático:** Roda no navegador (GitHub Pages), sem backend, sem chaves de API em runtime, com saves locais em IndexedDB.
2. **Cenários Procedurais por Código:** Texturas, vegetação, rochas, construções, terrenos, VFX e áudio são gerados deterministicamente por código a partir de seeds e receitas.
3. **Respeito a IP e Modularidade Visual:** Criaturas geométricas originais funcionam nativamente sem downloads; adaptadores opcionais (PokéAPI / PMD SpriteCollab) são separados e sujeitos a validação de direitos/créditos.
4. **Simulação Pura e Reproduzível:** A lógica de mundo, movimento, combate e progressão vive em uma engine TypeScript pura, desacoplada da UI Angular e do renderer Three.js.

## 3. Escopo do MVP (Base Jogável — Fases 00 a 21)

- **Hub da Guilda:** Base procedural pequena para organizar equipe, iniciar expedições ativas e gerenciar 1 slot de expedição idle.
- **Exploração Ativa:** Movimentação em mundo chunked finito com colisão, água, obstáculos e caminhos validados.
- **Equipe & Catálogo:** 30 espécies selecionáveis no catálogo local, 3 iniciais, equipe ativa de até 3 criaturas.
- **Biomas Alvo (3):** Floresta, Caverna e Costa — visualmente distintos e desbloqueáveis em sequência.
- **Combate Ativo Mínimo:** Loop em tempo real/ativo com movimentação, ataque, dano, vitória, derrota e reset.
- **Progressão:** Captura, experiência (XP), evolução mínima e 1 slot de expedição idle com cálculo offline ao reabrir o jogo.
- **Idiomas & Acessibilidade:** PT-BR (padrão) e EN, navegação por teclado, opção de _reduced motion_ e áudio procedural configurável.

## 4. Escopo Pós-MVP (Expansão Futura — Fora da Base)

- Expansão visual e customização avançada da guilda.
- Upgrades roguelite aprofundados e árvores de talentos.
- Crafting, profissões e economia complexa.
- Mais espécies, biomas adicionais e eventos sazonais.
- Multiplayer ou sincronização em nuvem (não incluídos na base).
