# Collision Footprints Rule

- Colliders físicos de objetos procedurais (`buildWorldCircleColliders`) devem corresponder à ocupação física no solo (ex.: raio do tronco ~0.36, não a projeção da copa).
- Movimentação deve utilizar resolução sub-stepped com deslizamento tangencial (`resolveEntityCircleMovement`) para evitar jitter e tunneling independente do FPS.
