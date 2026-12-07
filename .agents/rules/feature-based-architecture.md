# Regras: Organização Interna de Features

- Cada feature pode conter `pages/`, `components/`, `models/`, `services/`, `stores/`, `repositories/`, `adapters/`, `utils/`, `constants/`, `config/` e `<feature>.routes.ts` conforme sua complexidade real.
- Não crie diretórios vazios ou abstrações sem necessidade concreta.
- Integrações entre features devem usar contratos públicos (`*.model.ts` ou `index.ts`), nunca imports profundos privados.
