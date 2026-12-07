# Definition of Done (DoD)

Uma alteração só está concluída quando:

1. Respeita a arquitetura feature-based e os limites da Game Engine.
2. Todo componente usa `.html` e `.scss` externos (`templateUrl` / `styleUrl`) e `OnPush`.
3. Toda `interface` e `type` alias de produção está em `*.model.ts`.
4. `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) passa com saída 0.
5. `npm run architecture:test` e `npm run test:e2e` (quando houver impacto de UI) passam com saída 0.
6. Documentação e relatório da fase/atividade estão atualizados com evidências reais.
