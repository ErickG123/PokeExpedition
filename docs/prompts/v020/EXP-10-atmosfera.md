# EXP-10 — Atmosfera e efeitos ambientais

**Prioridade:** P1  
**Dependências:** EXP-07, EXP-08, EXP-09  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Unificar iluminação, sombras e efeitos leves em perfis por bioma para criar profundidade sem sobrecarregar o renderer.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-10-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-10/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-10-R01.** Auditar luz direcional/hemisférica, ACESFilmic, color space, exposure, fog, shadow maps e recursos de pós-processamento existentes.
2. **EXP-10-R02.** Definir presets por bioma e qualidade, com luminância e contraste do personagem como critérios; calibrar cores sem comprometer pixel art.
3. **EXP-10-R03.** Configurar sombras suaves com frustum ajustado, bias/normalBias e resolução por qualidade; manter sombra de contato do sprite conforme EXP-02 sem duplicação.
4. **EXP-10-R04.** Implementar vento visual em vegetação, folhas/pólen na floresta, poeira/cristais na caverna, brisa/espuma na costa; usar pools e limites de emissão.
5. **EXP-10-R05.** Adicionar variações atmosféricas discretas (névoa, chuva leve ou mudanças de iluminação) se compatíveis com o escopo; separar efeitos decorativos de regras de clima futuras.
6. **EXP-10-R06.** Avaliar ambient occlusion ou bloom seletivo somente se benchmark e comparação visual justificarem; desativar por padrão em perfil baixo, não borrar sprites/HUD.
7. **EXP-10-R07.** Atualizar Visual Lab com presets, reset, exportação e comparação; usar os mesmos parâmetros no gameplay e manter override de dev separado de preferências do jogador.
8. **EXP-10-R08.** Garantir pausa, redução de movimento, persistência de qualidade, descarte de recursos e ausência de processamento pesado no loop.

## Testes e evidências específicos

- [ ] Testar presets, reset e troca de bioma sem duplicação de luzes/particles.
- [ ] Teste de qualidade gráfica sem alterar snapshot lógico.
- [ ] Capturas com efeitos ligados/desligados, zoom e baixa luminosidade.
- [ ] Benchmark controlado de cada efeito; registrar FPS e p95 de frame time com ambiente.

## Gate de aceite

- [ ] Biomas têm atmosfera própria e profundidade.
- [ ] sprites legíveis.
- [ ] efeitos limitados e configuráveis.
- [ ] nenhum custo novo não medido ou recurso vazando.

## Entregáveis desta fase

- `docs/specifications/SPEC-EXP-10-atmosphere.md`
- `docs/reports/EXP-10-atmosphere-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
