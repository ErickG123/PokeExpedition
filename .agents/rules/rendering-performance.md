# Regra: Performance de Renderização (`rendering-performance`)

- Reutilizar geometrias, materiais e texturas via `ResourceCache` com `refCount`, e usar `InstancedMesh` para vegetação/rochas em lote.
- Não executar geração procedural pesada ou alocações por frame dentro do loop de renderização.
- Presets gráficos (`low`, `medium`, `high`) devem degradar apenas DPR, sombras, neblina/partículas e densidade decorativa, sem alterar colisão ou regras determinísticas de gameplay.
