# Procedural Water Animation Rule

- Animações visuais de água nunca devem alterar dimensões horizontais, limites lógicos, altura de colisão ou posição das margens (`waterMesh.position.y` constante).
- Utilizar deslocamento contínuo de UV em textura procedural (`RepeatWrapping`), respeitando `reducedMotion` e perfil gráfico `low`.
