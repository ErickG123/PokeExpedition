# Regras: Animações de Sprites 2.5D

- O controlador de animações é puro (sem DOM/Angular) e consome `AnimData` normalizado (`frameWidth`, `frameHeight`, `durations` em ticks de 60Hz, direções disponíveis).
- Quando uma animação lógica (`run`, `victory`, etc.) não existir na espécie, aplicar a cadeia de fallback documentada (`idle` / `walk`) sem inventar frames inexistentes.
