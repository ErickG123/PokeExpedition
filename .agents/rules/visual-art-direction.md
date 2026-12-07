# Regra: Direção Artística Visual (`visual-art-direction`)

- Todo ambiente 3D de gameplay deve seguir `docs/game-design/art-direction.md` e utilizar perfis tipados (`VisualArtProfile` em `.model.ts`).
- O terreno de gameplay não deve exibir `GridHelper`, eixos de depuração ou emendas quadriculadas visíveis fora do modo dev.
- Sprites Pokémon devem manter `NearestFilter`, âncora nos pés, sombra de contato suave e altura sincronizada com o terreno.
- A câmera ortográfica deve manter o jogador enquadrado dentro dos limites do cenário, evitando áreas vazias externas desnecessárias.
