# PokéExpedition — pacote de implementação da base (v0.1.0)

22 prompts em português, em ordem de execução, para Codex ou agente de código. Os arquivos são instruções de implementação, não código executado. Cada prompt contém requisitos, critérios de aceite e regras transversais. Nome provisório; disponibilidade não verificada.

## Como usar

1. Abra a pasta do repositório no agente (se vazio, comece na fase 00).
2. Envie o conteúdo integral de cada arquivo Markdown, na ordem, um por vez. Não execute todos juntos.
3. Confira o relatório em `docs/reports/PHASE-XX-REPORT.md`, testes e critérios de aceite antes da próxima fase. Em caso de bloqueio, resolva-o primeiro; não aceite testes inventados ou telas simuladas como implementação.
4. A fase 09 entrega cenários procedurais inspecionáveis; a 13 permite caminhar no mundo; a 15 entrega combate; a 18 fecha o primeiro fluxo jogável; a 19 inclui idle; a 21 prepara release estática.

## Decisões propostas

- Angular 22 + Three.js + TypeScript; Angular somente UI, engine pura; WebGL2 com fallback explícito; sem Phaser/Pixi simultaneamente.
- Mundo 3D low-poly 2.5D, câmera ortográfica e personagens 2D. Terreno, construções, objetos, texturas e VFX gerados por código; nenhum pacote manual de cenário obrigatório. Bake PNG/atlas opcional para quem preferir sprites de cenário, não requisito de runtime.
- Três biomas iniciais (floresta, caverna, costa), 30 espécies selecionáveis no catálogo, três iniciais, equipe até três, hub procedural, um slot idle. Metas de conteúdo ajustáveis após validar a base.
- PRNG/seed + versão + receitas; mundo finito chunked, testes headless, dados offline, saves IndexedDB. GitHub Pages, sem backend/multiplayer.
- O modo padrão com criaturas geométricas originais permite desenvolver/testar mesmo sem importar sprites. PMD/PokéAPI são adaptadores opcionais; distribuição de assets protegidos exige autorização apropriada. Créditos dos artistas não substituem direitos de propriedade intelectual.
- Escopo pós-base: expansão e customização da guilda, upgrades roguelite aprofundados, crafting, profissões, mais espécies/biomas, eventos e multiplayer (se desejado).

## Ordem dos prompts

| Fase                                                                                                | Entregável                                                                                                                                               | Dependências                |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| [00 — Fundação, SDD e governança](docs/prompts/00-fundacao-sdd.md)                                  | Instalação limpa reproduzível, build e testes mínimos verdes                                                                                             | Nenhuma; executar primeiro. |
| [01 — Shell, design system e navegação](docs/prompts/01-design-system-shell.md)                     | Rotas funcionam, não há overflow em 360×800, 768×1024 e 1366×768, teclado e tradução funcionam, menu comunica corretamente recursos ainda indisponíveis. | 00                          |
| [02 — Engine pura, relógio e contratos](docs/prompts/02-engine-simulacao.md)                        | Mesma seed e comandos produzem mesmo snapshot em execuções repetidas                                                                                     | 00–01                       |
| [03 — Renderer Three.js e câmera ortográfica](docs/prompts/03-renderer-camera.md)                   | Cena visível e centralizada, zoom/resize corretos, 3 entidades geométricas originais, rotas sem vazamento óbvio                                          | 02                          |
| [04 — Núcleo procedural e contratos de assets](docs/prompts/04-procedural-core.md)                  | Receita repetida gera descritor idêntico                                                                                                                 | 02–03                       |
| [05 — Texturas automáticas e direção artística](docs/prompts/05-texture-lab.md)                     | Pelo menos 9 receitas visíveis, sem emendas evidentes, export/import de receita reproduzível e zero download externo para cenários.                      | 04                          |
| [06 — Asset Generator: vegetação, rochas e recursos](docs/prompts/06-vegetacao-rochas.md)           | Galeria com pelo menos 10 famílias/variantes relevantes, geração e edição visíveis, bounds/colliders corretos, nenhuma textura/modelo externo            | 04–05                       |
| [07 — Construções, pontes e objetos interativos gerados](docs/prompts/07-estruturas-procedurais.md) | Mínimo casa, ponte, cerca, baú e portal funcionando em preview                                                                                           | 06                          |
| [08 — Biome Editor e geração de terreno](docs/prompts/08-biomas-terreno.md)                         | Três biomas visualmente distintos gerados de zero, mini-map coerente, mapa e hash estáveis e parâmetros editáveis.                                       | 04–07                       |
| [09 — Composição do mapa, caminhos e validação](docs/prompts/09-world-generator.md)                 | Todos os seeds de teste têm spawn/saída conectados ou fallback explícito válido                                                                          | 08                          |
| [10 — Workers, chunks, qualidade e performance](docs/prompts/10-otimizacao-worker.md)               | Geração longa não bloqueia continuamente UI, troca rápida de seed não exibe mundo antigo, relatórios de benchmark reais e testes de ciclo de vida.       | 09                          |
| [11 — Importação PokéAPI e catálogo local](docs/prompts/11-pokemon-importer.md)                     | Importação seletiva repetível, catálogo validado, testes offline e falha de rede explícita                                                               | 00, 02                      |
| [12 — Importador PMD e Sprite Lab](docs/prompts/12-sprite-importer-lab.md)                          | Manifesto correto e Sprite Lab funcional com fixtures                                                                                                    | 03, 11                      |
| [13 — Personagens 2.5D, controles e colisão](docs/prompts/13-personagens-movimento.md)              | Jogador percorre mapa, respeita água/obstáculos, sprite não flutua nem inverte direção, câmera estável                                                   | 03, 09, 12                  |
| [14 — Entidades selvagens, IA e equipe](docs/prompts/14-ia-equipe-spawn.md)                         | Mundo vivo com encontros coerentes, equipe acompanha jogador sem atravessar objetos, IA previsível por seed e sem excesso de path requests.              | 09, 13                      |
| [15 — Combate ativo mínimo e Battle Sandbox](docs/prompts/15-combate-vertical-slice.md)             | Loop jogável de movimentação, ataque, dano, vitória/derrota/reset em um mapa gerado                                                                      | 14                          |
| [16 — Coleção, experiência, captura e evolução mínima](docs/prompts/16-progressao-captura.md)       | Jornada do inicial até captura, XP e evolução suportada funciona                                                                                         | 11, 15                      |
| [17 — Persistência local, versionamento e exportação](docs/prompts/17-save-offline.md)              | Reload restaura personagem, equipe, mundo e progresso                                                                                                    | 02, 09, 16                  |
| [18 — Base da guilda e expedição ativa mínima](docs/prompts/18-guilda-expedicao.md)                 | Vertical slice completo do menu até retorno ao hub, três biomas disponíveis por desbloqueio, sem assets manuais de cenário e sem duplicar recompensa.    | 07, 09, 15–17               |
| [19 — Expedições idle e progresso offline inicial](docs/prompts/19-idle-basico.md)                  | É possível enviar equipe, fechar/reabrir, receber resultado uma única vez                                                                                | 17–18                       |
| [20 — Áudio procedural, efeitos e polimento visual](docs/prompts/20-audio-polimento.md)             | Efeitos e áudio funcionam após interação, opções persistem e reduced motion atua                                                                         | 18–19                       |
| [21 — Auditoria da base, testes e publicação estática](docs/prompts/21-auditoria-release.md)        | Build de produção e smoke em subpath funcionam, fluxo end-to-end e modo sem rede após carregar validados                                                 | 00–20                       |

## Fontes técnicas para validar durante a implementação

- Angular Signals: https://angular.dev/guide/signals
- Angular zoneless: https://angular.dev/guide/zoneless
- Three.js: https://threejs.org/docs/ (OrthographicCamera, CanvasTexture, InstancedMesh, WebGLRenderer)
- PokéAPI: https://pokeapi.co/v2
- PMD Sprite Repository: https://sprites.pmdcollab.org/
- SpriteCollab upstream: https://github.com/PMDCollab/SpriteCollab (verifique tracker.json, AnimData.xml, licenças e créditos na revisão importada)
- Dexie: https://dexie.org/ ; Transloco: https://jsverse.github.io/transloco/ ; Vitest: https://vitest.dev/ ; Playwright: https://playwright.dev/

Versões exatas das dependências devem ser conferidas pelo agente no ambiente real. Não houve execução do projeto ou dos benchmarks na criação deste pacote.
