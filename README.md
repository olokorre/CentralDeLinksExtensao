# Central de Links — Extensão de navegador

Salve a página atual na sua [Central de Links](https://centraldelinks.xyz) **em um clique**,
sem abrir o site. Também lista os seus links e copia o seu link público.

## O que faz

- **Salvar esta página** — pega a URL (e o título) da aba ativa e adiciona como link na Central.
- **Meus links** — lista os links da sua conta.
- **Copiar link público** — copia `https://centraldelinks.xyz/u/<seu-nick>`.
- **Login** — entra com o **nick e senha** da Central (o token fica no `chrome.storage.local`).

## Instalar (modo desenvolvedor)

1. Baixe/clone este repositório.
2. Abra `chrome://extensions`.
3. Ligue o **Modo do desenvolvedor**.
4. **Carregar sem compactação** e aponte para a pasta do projeto.

## Contrato da API

- `POST /auth/login` com `{ nick, password }` → `{ accessToken }`.
- `POST /links/add` com `{ url, description }` → salva na conta autenticada.
- `GET /links/get` → `{ links: [{ id, description, url, isPublic }] }`.
- Autenticação pelo header **`access-token`** (JWT), não `Bearer`.
- Base da API: `https://api.centraldelinks.xyz` (CORS libera `*` e o header `access-token`).

## Estrutura

```
manifest.json   Manifest V3
config.js       API_BASE / SITE_BASE
popup.html      popup
popup.js        lógica (login, salvar, listar, copiar)
popup.css       estilos (tema violeta da Central)
icons/          ícone novo da Central (fundo transparente)
```

Publicar na Chrome Web Store é decisão do Andrei.
