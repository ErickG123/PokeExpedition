# SPEC-EXP-06 — World Composition 2.0

## 1. Requisitos Rastreáveis

- **EXP-06-R01..R04:** `WorldComposer` reserva raios completos de clareira em torno de cada POI (`spawn`, `clearing`, `exit`, `chest`), preserva corredores A* e mantém conectividade 100% determinística.
- **EXP-06-R03..R05:** Modulação macro de densidade por `fbm2D` cria bolsões densos e clareiras naturais em vez de espalhamento uniforme; paletas enriquecidas com `flower`, `fern` e variação orgânica por bioma.
- **EXP-06-R06..R08:** Qualidade gráfica não altera `logicalHash` nem conectividade.

## 2. Gate de Aceite

- 100% dos POIs alcançáveis em 300 mundos (100 seeds × 3 biomas).
- Clareiras e bolsões visíveis sem bloqueio de corredores.
