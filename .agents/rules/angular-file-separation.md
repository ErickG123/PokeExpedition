# Regras: Separação Obrigatória de Arquivos Angular (RULE-ANG-001 / 002)

- **RULE-ANG-001:** Proibido usar `template` inline em `@Component`, concatenar strings HTML ou usar `innerHTML` para contornar separação de arquivos. Todo componente deve usar `templateUrl: './<nome>.component.html'`.
- **RULE-ANG-002:** Proibido usar `styles` inline em `@Component` ou armazenar folhas CSS/SCSS em TypeScript. Todo componente deve usar `styleUrl: './<nome>.component.scss'`.
- Exceções válidas: APIs gráficas (Canvas, WebGL, Three.js), geração procedural e valores dinâmicos pontuais (transformações, variáveis CSS dinâmicas).
