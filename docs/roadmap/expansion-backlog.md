# Expansion Backlog — PokéExpedition v0.2.0

Atualizado em **EXP-00** (`docs/prompts/v020/`).

| ID          | Origem           | Gravidade | Descrição                                                                                                                                                             | Dependência | Status                       |
| :---------- | :--------------- | :-------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------- | :--------------------------- |
| `EXP-BL-01` | `EXP-00-R03`     |    P0     | `WorldGeneratorComponent`: `exportedJson` e `inspectedSummary` ficavam obsoletos após trocar seed (`4040`/`7777`) ou clicar em Regenerar.                             | Nenhuma     | **Concluído em EXP-00**      |
| `EXP-BL-02` | `EXP-00-R01/R02` |    P0     | Unificar produtor de `WorldSnapshot` entre `/play`, `WorldGenerator`, `VisualLab` e Worker (`EXP-01`).                                                                | EXP-00      | Pendente (`EXP-01`)          |
| `EXP-BL-03` | `EXP-00-R06`     |    P1     | Strings EN residuais em pt-BR (`Telemetry` em `visual-lab.component.html:90`, `World ${hash}` em `world-generator.component.ts:128`, títulos técnicos em `pt-br.ts`). | EXP-00      | Pendente (`EXP-13`/`EXP-18`) |
| `EXP-BL-04` | `EXP-00-R06`     |    P1     | Controles nativos (`<input type="range">` em `VisualLabComponent`, `<input type="number">` em `WorldGeneratorComponent`) sem estilização do Design System.            | EXP-00      | Pendente (`EXP-13`/`EXP-18`) |
| `EXP-BL-05` | `EXP-00-R06`     |    P1     | Sombra direcional + sombra de contato radial podem gerar sombra dupla visual nos Pokémon; revisar pivôs e ancoragem (`EXP-02`).                                       | EXP-01      | Pendente (`EXP-02`)          |
| `EXP-BL-06` | `EXP-00-R07`     |    P1     | `npm run test:coverage` bloqueado por ausência de `@vitest/coverage-v8` no ambiente offline.                                                                          | EXP-00      | Pendente (`EXP-20`)          |
