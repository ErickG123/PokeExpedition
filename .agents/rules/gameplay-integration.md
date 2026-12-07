# Gameplay Integration Rule

- Funcionalidades de gameplay (spawn selvagem, combate, colisões, água, progressão) devem operar na jornada normal do jogador (`/play`, `/guild`, `/collection`).
- Developer Tools (`/dev-tools/*`) reutilizam os mesmos serviços e módulos da `game-engine/`, nunca substituindo a integração real no gameplay.
