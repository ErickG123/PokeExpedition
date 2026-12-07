# SPEC-EXP-19 — Performance e Qualidade Gráfica

- **Budgets de Bundle (`ng build`):** Initial total `300.10 kB` (`82.48 kB` transfer), `play-component` lazy `21.86 kB`, `world-gen-worker` `18.65 kB`, Three.js lazy chunk `602.52 kB`.
- **Orçamento de Renderização:** `ResourceCache` com `refCount` para geometrias/materiais/texturas, `InstancedMesh` para flora/minerais, emissor atmosférico único (`48` partículas, `1` draw call) desligado em `low` e `reducedMotion`, e `dispose()` explícito ao sair das rotas.
