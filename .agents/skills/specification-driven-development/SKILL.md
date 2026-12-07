---
name: specification-driven-development
description: >
  Fluxo SDD obrigatório: especificar em docs/specifications/, registrar ADRs, implementar,
  validar e documentar evidências em docs/reports/.
---

# Skill: Specification-Driven Development (SDD)

## 1. Objetivo

Assegurar rastreabilidade completa entre especificação, arquitetura, código e evidências reais.

## 2. Quando utilizar

No início e no encerramento de toda fase ou atividade estrutural.

## 3. Pré-requisitos

- Leitura de `AGENTS.md`, `README.md` e `docs/TRACEABILITY-MATRIX.md`.

## 4. Rules relacionadas

- `.agents/rules/documentation-standards.md`
- `.agents/rules/definition-of-done.md`

## 5. Procedimento de execução

1. Crie/atualize `docs/specifications/PHASE-XX-SPEC.md` antes do código.
2. Registre decisões estruturais em `docs/adr/`.
3. Implemente e valide com `npm run validate`.
4. Registre evidências reais em `docs/reports/` e atualize `docs/TRACEABILITY-MATRIX.md`.

## 6. Exemplos corretos

- `docs/specifications/PHASE-04-SPEC.md`

## 7. Antipadrões

- Inventar resultados ou pular a especificação prévia.

## 8. Validações obrigatórias

- `npm run validate`

## 9. Critérios de conclusão

Especificação, relatório e matriz de rastreabilidade sincronizados com o código.
