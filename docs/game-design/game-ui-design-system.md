# Game UI Design System — PokéExpedition v0.2.0 (`EXP-13`)

- **Identidade:** RPG 2.5D aconchegante com tokens CSS em `src/styles/_tokens.scss` (temas escuro florestal e claro pergaminho), sem rótulos de fase técnica (`Fase 01`) ou telemetria exposta fora do modo `?debug=1` / `/dev-tools`.
- **HUD de Gameplay (`PlayComponent`):** Card do Pokémon inicial com retrato real, nome, nível e barra de HP; badge de bioma; controles de zoom, pausa e joystick virtual em safe areas; telemetria visível somente com `?debug=1`.
- **Acessibilidade e i18n:** Contraste >= 4.5:1, foco visível, saída por `Escape` em modais, suporte integral PT-BR e EN.
