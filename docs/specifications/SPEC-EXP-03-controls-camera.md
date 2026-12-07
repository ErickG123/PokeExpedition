# SPEC-EXP-03 — Câmera, Movimentação e Controles

## 1. Requisitos Rastreáveis

- **EXP-03-R01..R02:** Frustum ortográfico com aspect ratio preservado, follow amortecido (`dampFollow`) e clamp de limites do mapa (`clampCameraTarget`).
- **EXP-03-R03..R04:** `InputController` puro unificando teclado (WASD/setas), clique para navegar e joystick virtual por Pointer Events (`resolveVirtualJoystickVector` + `screenInputToWorldVector` com normalização diagonal e suporte a yaw da câmera).
- **EXP-03-R05..R08:** Navegação por `WorldSnapshot.grid`, safe areas no joystick mobile (`touch-action: none`), e limpeza automática de inputs em `window:blur`, `document:visibilitychange` e `togglePause()`.

## 2. Gate de Aceite

- Zero input preso após pausa, `blur` ou troca de aba.
- Movimentação funcional por teclado, clique e joystick virtual em desktop e mobile (`390x844`).
