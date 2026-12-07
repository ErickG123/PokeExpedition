# Especificação da Fase 00 — Fundação, SDD e Governança

## 1. Objetivo

Estabelecer a fundação técnica, arquitetural e de governança do projeto **PokéExpedition** no repositório atual, adotando Spec-Driven Development (SDD), aplicação Angular 22 zoneless com TypeScript estrito, estrutura de engine pura desacoplada da UI, automação de qualidade (lint, formatação, testes unitários e E2E, CI/CD) e shell mínimo navegável em PT-BR e EN.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                                                          | Critério de Aceite                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F00-REQ-01 | Inicializar aplicação Angular 22 standalone, zoneless, SCSS, TypeScript strict e roteamento lazy sobre o repositório existente, preservando `README.md` e `docs/`.                                                 | `package.json`, `angular.json` e `tsconfig.json` válidos; `provideZonelessChangeDetection()` ativo; `strict: true` no TypeScript; instalação limpa com `npm ci` reproduzível. |
| F00-REQ-02 | Confirmar compatibilidade real de Node, npm, Angular, Three.js, Dexie, i18n, Vitest e Playwright e fixar versões com lockfile.                                                                                     | `package-lock.json` gerado; matriz de compatibilidade documentada no relatório da fase.                                                                                       |
| F00-REQ-03 | Criar `AGENTS.md` e `.agents/` com regras de arquitetura, frontend, engine, testes, assets procedurais, acessibilidade, Git e fluxo SDD, incluindo critérios de revisão de tamanho/responsabilidade de módulos.    | Arquivos presentes e consistentes com as regras do projeto.                                                                                                                   |
| F00-REQ-04 | Configurar ESLint, Prettier, Husky, commitlint (Conventional Commits), Vitest e Playwright, com scripts `lint`, `format:check`, `typecheck`, `test`, `test:e2e` e `build`.                                         | Todos os scripts executam com código de saída 0.                                                                                                                              |
| F00-REQ-05 | Configurar workflows de CI (`.github/workflows/ci.yml`) e release (`.github/workflows/release.yml`) com `npm ci`, cache npm, permissões mínimas e sem publicação automática nesta fase.                            | Workflows válidos sintaticamente e sem duplicação de jobs.                                                                                                                    |
| F00-REQ-06 | Criar estrutura `src/app/{core,shared,features,game-engine}`, `tools/`, `public/{game-data,assets}`, `docs/{specifications,reports,adr,game-design}`.                                                              | Diretórios e arquivos base presentes.                                                                                                                                         |
| F00-REQ-07 | Estruturar `game-engine` em `domain`, `simulation`, `procedural`, `rendering`, `input` e `audio` com dependências unidirecionais e contratos iniciais em `.model.ts` (IDs, seed, vetores, tempo).                  | Contratos tipados sem `any`, sem imports de Angular, Three.js, DOM ou IndexedDB em `domain`/`simulation`/`procedural`.                                                        |
| F00-REQ-08 | Criar GDD de visão e MVP, ADRs obrigatórios (6), matriz de rastreabilidade e roadmap.                                                                                                                              | Documentos criados em `docs/game-design/`, `docs/adr/` e `docs/`.                                                                                                             |
| F00-REQ-09 | Implementar shell mínimo com menu (Jogar, Laboratório, Configurações), estados de carregamento/erro, troca de idioma PT-BR/EN (PT-BR padrão) e troca de tema, comunicando claramente recursos ainda indisponíveis. | Rotas lazy funcionais, zero emojis na UI, templates/estilos externos, alternância PT-BR/EN e tema testados em Vitest e Playwright sem erros de rede.                          |

## 3. Contratos Iniciais (`.model.ts`)

- `EntityId`, `SpeciesId`, `BiomeId`, `SeedValue` (branded/explicit types em `src/app/game-engine/domain/models/identifiers.model.ts`)
- `Vec2`, `Vec3`, `Bounds2D` (`src/app/game-engine/domain/models/math.model.ts`)
- `TickCount`, `Seconds`, `SimulationClockState` (`src/app/game-engine/domain/models/time.model.ts`)
- `PrngState`, `RandomStream` (`src/app/game-engine/domain/models/random.model.ts`)

## 4. Exclusões (Não implementar nesta fase)

- Renderização 3D Three.js ativa (Fase 03).
- Geração procedural de texturas, biomas ou mapas (Fases 04–09).
- Importação PokéAPI ou sprites PMD (Fases 11–12).
- Loop de simulação/combate/persistência Dexie completa (Fases 02, 15, 17).

## 5. Estratégia de Testes

- **Unitários (Vitest):** validação dos contratos de domínio (`identifiers`, `math`, `time`), estado do shell e troca de idioma/tema.
- **E2E (Playwright):** renderização do shell em PT-BR e EN, navegação entre Jogar/Laboratório/Configurações, comunicação de recursos indisponíveis, navegação por teclado, ausência de erros de console e ausência de requisições externas em runtime.
- **Qualidade estática:** `eslint`, `prettier --check`, `tsc --noEmit` (`typecheck`) e `ng build`.
