# SPEC-EXP-05 — Procedural Asset Factory 2.0

## 1. Requisitos Rastreáveis

- **EXP-05-R01..R02:** Pinheiros (`tree-pine` v2.0.0) e árvores frondosas (`tree-round` v2.0.0) evoluídos para troncos afunilados com raízes na base (`y = 0`), ramificações e copas multi-lóbulos assimétricas.
- **EXP-05-R03..R06:** Preservação de famílias existentes (arbustos, flores, cogumelos, samambaias, tufos, rochas facetadas, cristais), footprints determinísticos, cache por hash (`ResourceCache`) e geração 100% por código.
- **EXP-05-R07..R08:** Compartilhamento direto entre `AssetGeneratorComponent` e `ThreeWorldRendererAdapter` em `/play` e `/dev-tools/visual-lab`.

## 2. Gate de Aceite

- Árvores não se resumem a cones empilhados.
- Geometria determinística, vértices finitos e colisões preservadas.
