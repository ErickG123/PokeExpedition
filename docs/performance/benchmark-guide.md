# Benchmark Guide — PokéExpedition v0.2.0 (`EXP-19`)

- **Worker & Composição:** `/dev-tools/performance-lab` mede tempo de geração em Web Worker (`64x64`, `128x128`) com cancelamento concorrente.
- **Renderização Headless vs GPU:** Leituras de FPS em Chromium headless (SwiftShader software rendering) são válidas para contagem de Draw Calls (`32–35 DC`) e Triângulos (`26k–30k TRI`), não devendo ser confundidas com FPS em GPU nativa.
