# EXP-08 — Caverna Cristalina 2.0

**Prioridade:** P1  
**Dependências:** EXP-04, EXP-05, EXP-06, EXP-07  
**Projeto:** PokéExpedition — Game Experience & Visual Evolution

## Objetivo

Transformar a caverna de picos piramidais em um ambiente mineral orgânico e navegável.

## Protocolo obrigatório de execução

- Trabalhe no repositório existente do PokéExpedition. Leia `AGENTS.md`, `.agents/rules/`, skills aplicáveis, especificações SDD, ADRs, relatórios AUX-04 e relatórios EXP anteriores. Verifique a árvore e os comandos reais antes de alterar qualquer arquivo. Não recrie o projeto nem substitua implementações válidas.
- Preserve Angular 22, standalone, Signals, zoneless, arquitetura feature-based, TypeScript estrito e Three.js. Componentes com `.ts`, `.html` e `.scss` separados; nenhuma interface ou alias nomeado de produção fora de `.model.ts`. Não introduza HTML/SCSS inline, dependências circulares, imports Angular na engine pura ou dependências privadas entre features. Respeite ESLint, Prettier, Husky e Conventional Commits.
- Preserve a engine e o domínio independentes da UI, com simulação determinística e adapters de renderização. Use contratos tipados, funções puras quando adequadas e módulos por responsabilidade. Não introduza abstrações sem benefício concreto. Utilize o padrão existente de testes e documentação.
- Cenários, texturas, objetos, construções, efeitos e ícones originais de cenário devem ser gerados por código; não exigir desenhos manuais ou pacotes externos de modelos. Preserve sprites reais PMD SpriteCollab e catálogo PokéAPI local, seus créditos e proveniência. Não invente assets de Pokémon ausentes. Separe modo original de demonstração e perfil local com Pokémon; distribuição de propriedade intelectual de terceiros exige avaliação e autorização pertinentes.
- Preserve funcionamento offline-first (dados e assets locais durante gameplay), persistência IndexedDB e saves existentes. Não faça downloads massivos em install/build, não acrescente backend, conta ou multiplayer nesta expansão. Mantenha PT-BR/EN e acessibilidade; não exiba dados de debug nem valores fictícios no jogo normal.
- Antes de implementar: registre baseline, reproduza problemas, confirme dependências e atualize/crie especificação desta fase com requisitos rastreáveis (`EXP-08-R01`, etc.), invariantes, escopo, testes e critérios de aceite. Se dependência não estiver pronta, execute trabalho independente e registre impedimento; não declare a fase concluída.
- Implemente alterações efetivas, inclusive a integração na rota normal do jogo. Não aceite apenas laboratório, código não utilizado, mock, fixture ou captura conceitual como evidência de gameplay. Fixtures controladas são permitidas em testes identificados. Preserve regras de combate, economia e progressão existentes salvo mudança explicitamente especificada e testada.
- Execute os testes específicos desta fase e os comandos disponíveis de lint, format check, typecheck, architecture check/test, testes unitários e build. Execute E2E pertinente e valide os fluxos afetados. Não desabilite regras nem esconda falhas. Se um script não existir, use o equivalente real ou registre a lacuna. Evite mudanças destrutivas, alterações não relacionadas, commits/push/tag remotos sem autorização.
- Para alterações visuais, capture screenshots reais em `docs/reports/assets/exp-08/`, com seed, bioma, resolução e perfil gráfico registrados; compare com baseline em condições equivalentes. Priorize 1366×768 e 390×844; inclua 1280×720 e 1920×1080 quando pertinente. Separe evidências de gameplay e de Dev Tools. Registre métricas reais, ambiente e limitações; FPS headless não equivale a FPS em GPU real.

## Requisitos de implementação

1. **EXP-08-R01.** Inspecionar perfil atual, geração de terreno e limites; identificar picos regulares vistos no Visual Lab de AUX-04.
2. **EXP-08-R02.** Gerar paredes e massas rochosas contínuas a partir de máscara sólida do mundo, suavizar contornos, deformar cristas e criar diferentes alturas sem mudar colisão lógica.
3. **EXP-08-R03.** Produzir estalagmites, cristais facetados, veios minerais, rochas menores e fungos luminosos por código; garantir distribuição por regiões e escala.
4. **EXP-08-R04.** Criar piso com variações de rocha e sedimento, trilhas legíveis e áreas de cristal; usar paleta fria com destaques quentes ou turquesa.
5. **EXP-08-R05.** Implementar emissão visual em cristais, iluminação localizada limitada e ambientação, sem uma luz dinâmica por cristal; manter sprites e rotas legíveis.
6. **EXP-08-R06.** Representar entradas, saídas e POIs reais, manter corredores seguros; tratar oclusão de paredes pela câmera sem abrir buracos visuais estranhos.
7. **EXP-08-R07.** Aplicar perfis de qualidade que reduzam detalhes e luzes sem alterar navegação; reutilizar geometrias e materiais.
8. **EXP-08-R08.** Integrar o bioma ao fluxo real de expedição desbloqueado pela guilda e atualizar Visual Lab com o mesmo renderer.

## Testes e evidências específicos

- [ ] Conectividade e colisões nas paredes; cristais decorativos sem bloquear caminho.
- [ ] Testar três seeds, câmera perto da parede e sprites em baixa luz.
- [ ] Capturas comparáveis ao visual-lab-cave-1366x768.png; medir custo de luzes e materiais.
- [ ] E2E abrir caverna por fluxo permitido, explorar e retornar.

## Gate de aceite

- [ ] Sem predominância de pirâmides regulares.
- [ ] paredes, piso e cristais distinguíveis.
- [ ] caminhos transitáveis e personagens legíveis.
- [ ] versão nova presente na expedição real.

## Entregáveis desta fase

- `docs/game-design/biomes/cave-art-direction.md`
- `docs/reports/EXP-08-cave-report.md`

## Relatório e encerramento

Registre, nos entregáveis indicados acima e nas convenções reais do repositório:

1. Diagnóstico inicial e requisitos efetivamente atendidos (com IDs e caminhos de código).
2. Decisões técnicas e ADRs quando necessários, arquivos criados/modificados e impactos nos contratos/saves.
3. Evidências de integração no gameplay, screenshots reais quando aplicável, seed, hash e ambiente de execução.
4. Comandos efetivamente executados, resultados, testes novos, regressões e métricas mensuradas. Não invente resultados ou percentuais de cobertura.
5. Limitações, bugs remanescentes, riscos e itens fora do escopo; atualize o backlog e a documentação, incluindo Rules/Skills se houver nova regra transversal comprovada.
6. Checklist de aceite item a item e status `CONCLUÍDA`, `PARCIAL` ou `BLOQUEADA`, com justificativa. Só use `CONCLUÍDA` quando os critérios obrigatórios tiverem evidência suficiente; não declare sucesso apenas pela existência de arquivos ou testes isolados.

Ao terminar, apresente resumo técnico conciso e indique qual fase pode ser iniciada a seguir, sem executar fases futuras indiscriminadamente.
