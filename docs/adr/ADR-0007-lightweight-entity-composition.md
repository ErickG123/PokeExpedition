# ADR-0007: Composição Leve de Entidades em vez de Biblioteca ECS Externa

## Status

Aceito

## Contexto

A engine de simulação precisa representar entidades com `Transform`, `Velocity`, `Collider` e futuros componentes (IA, combate, equipe) mantendo serialização trivial, ordenação determinística por `EntityId` e zero dependências externas.

## Decisão

Adotar **composição leve de entidades** usando registros tipados (`EntityRecord`) armazenados em mapa/índice ordenado dentro de `WorldState`, com componentes opcionais explícitos (`transform`, `velocity`, `collider`) em vez de adotar uma biblioteca ECS externa (como `bitecs` ou `ecsy`).

## Consequências

- **Positivas:** Serialização direta para JSON e IndexedDB, ordenação determinística garantida por `EntityId`, zero overhead de aprendizado/dependência externa e tipagem estrita em TypeScript.
- **Negativas:** Se no futuro houver dezenas de milhares de entidades simultâneas, pode exigir índices especializados por componente (não necessário para o escopo de mundo chunked com dezenas de entidades ativas).
