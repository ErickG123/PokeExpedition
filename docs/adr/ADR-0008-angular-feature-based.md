# ADR-0008: Arquitetura Feature-Based no Frontend Angular 22

## Status

Aceito

## Contexto

À medida que o projeto cresce (menus, viewport 3D, laboratórios procedurais, combate, guilda, coleção e configurações), uma organização horizontal global (`components/`, `services/`, `pages/`) gera alto acoplamento e dificulta o lazy loading.

## Decisão

Adotar organização **feature-based** em `src/app/features/`, mantendo `src/app/core/` estritamente para infraestrutura transversal e `src/app/shared/` apenas para componentes e utilitários genuinamente reutilizáveis, com rotas lazy-loaded por feature.

## Consequências

- **Positivas:** Baixo acoplamento, lazy loading natural (mantendo Three.js e Dev Tools fora do bundle inicial) e fronteiras claras verificáveis por análise estática.
- **Negativas:** Exige atenção para não duplicar utilitários nem promover prematuramente código específico para `shared/`.
