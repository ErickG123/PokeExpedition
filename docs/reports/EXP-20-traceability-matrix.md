# EXP-20 — Traceability Matrix (`EXP-00` a `EXP-21`)

| Fase       | Área                               | Spec / Doc                         | Relatório                               | Testes Associados                                |
| :--------- | :--------------------------------- | :--------------------------------- | :-------------------------------------- | :----------------------------------------------- |
| EXP-00     | Baseline & WorldGen fix            | `world-state-map.md`               | `EXP-00-baseline-integration-report.md` | `world-generator.component.spec.ts`              |
| EXP-01     | WorldSnapshot & Coordenadas        | `SPEC-EXP-01-world-snapshot.md`    | `EXP-01-world-snapshot-report.md`       | `world-snapshot.spec.ts`                         |
| EXP-02     | Sprites, Pivôs & Sombras           | `SPEC-EXP-02-sprite-anchoring.md`  | `EXP-02-sprites-report.md`              | `sprite-anchoring.spec.ts`                       |
| EXP-03     | Controles, Joystick & Câmera       | `SPEC-EXP-03-controls-camera.md`   | `EXP-03-camera-controls-report.md`      | `input-mapper.spec.ts`, `camera-math.spec.ts`    |
| EXP-04     | Terrain Engine 2.0                 | `SPEC-EXP-04-terrain-engine.md`    | `EXP-04-terrain-report.md`              | `terrain-generator.spec.ts`                      |
| EXP-05     | Asset Factory 2.0                  | `SPEC-EXP-05-asset-factory.md`     | `EXP-05-assets-report.md`               | `vegetation-rocks.spec.ts`                       |
| EXP-06     | World Composition 2.0              | `SPEC-EXP-06-world-composition.md` | `EXP-06-composition-report.md`          | `world-composer.spec.ts`                         |
| EXP-07..09 | Biomas (`forest`, `cave`, `coast`) | `docs/game-design/biomes/*.md`     | `EXP-07..09-*-report.md`                | `terrain-generator.spec.ts`, `e2e/shell.spec.ts` |
| EXP-10     | Atmosfera & Partículas             | `SPEC-EXP-10-atmosphere.md`        | `EXP-10-atmosphere-report.md`           | `vfx-pool.spec.ts`                               |
| EXP-11..12 | Guilda 2.5D & NPCs                 | `SPEC-EXP-11/12-*.md`              | `EXP-11/12-*-report.md`                 | `guild-npc.spec.ts`, `guild-expedition.spec.ts`  |
| EXP-13..15 | HUD, Menu, Coleção & Líder         | `SPEC-EXP-13/14/15-*.md`           | `EXP-13/14/15-*-report.md`              | `menu.component.spec.ts`                         |
| EXP-16..18 | Combate, Idle & Dev Tools          | `SPEC-EXP-16/17/18-*.md`           | `EXP-16/17/18-*-report.md`              | `combat.spec.ts`, `idle-expedition.spec.ts`      |
| EXP-19..21 | Performance, QA & Release          | `SPEC-EXP-19/20-*.md`              | `EXP-19/20/21-*-report.md`              | `npm run validate`, `npm run test:e2e`           |
