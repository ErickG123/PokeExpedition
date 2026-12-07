# ADV-26 — Animações, Efeitos e Áudio

- **Bloco:** F — Experiência Visual, Ferramentas e Qualidade
- **Dependências:** `ADV-25`

## Objetivo

Aprimorar feedback audiovisual com VFX procedurais diferenciados por tipo elemental, camera shake opcional (desativado quando `reducedMotion` ativo), trilha/SFX procedurais via Web Audio com mixer configurável e controle de animações de ataque/dano/captura.

## Escopo Obrigatório

1. **VFX e Áudio (`src/app/game-engine/rendering/vfx/`, `src/app/game-engine/audio/`):**
   - Efeitos por tipo (`fire`, `water`, `grass`, `electric`, `status`, `crit`, `capture`).
   - Camera shake suave configurável respeitando `reducedMotion`.
   - Eventos de áudio distintos para captura, evolução, vitória, chefe e ambiente por bioma/clima.
2. **Testes e Validação:**
   - Testes unitários de pool VFX e áudio procedural + `npm run validate`.
