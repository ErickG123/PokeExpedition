# Regras: Geração Procedural de Cenários e Assets

- Cenários, texturas, vegetação, rochas, construções, terreno, VFX e áudio são 100% gerados por código a partir de `SeedValue` + receita versionada.
- Nenhuma imagem, tile ou modelo externo é obrigatório para cenários.
- Hash canônico (`descriptorHash`) é calculado sobre descritores determinísticos, nunca sobre pixels GPU.
- Receitas inválidas (`NaN`, `Infinity`, limites excedidos) devem falhar explicitamente na validação.
