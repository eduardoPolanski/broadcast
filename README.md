# Broadcast

Aplicação para gerenciamento de conexões, contatos e mensagens.

Frontend em React + TypeScript com Firebase Auth, Firestore e Cloud Functions.

## Stack

- React
- TypeScript
- Vite
- Firebase Auth
- Firestore
- Firebase Cloud Functions
- Material UI
- Tailwind CSS

## Estrutura

```text
.
├── web/        # frontend React + Vite
├── functions/  # Cloud Functions
├── firestore.rules
├── firestore.indexes.json
└── firebase.json
```

## Funcionalidades

- Login, cadastro e logout
- Rotas protegidas
- CRUD de conexões
- CRUD de contatos por conexão
- CRUD de mensagens
- Mensagens imediatas e agendadas
- Filtro por status
- Multi-tenant com isolamento por `tenantId`
- Atualização em tempo real com `onSnapshot`

## Acesso publicado

- App: `https://broadcast-381d4.web.app`
- Alternativa: `https://broadcast-381d4.firebaseapp.com`

## Acesso para avaliação

Preencha com a conta que será entregue ao avaliador:

- Usuário: `teste@broadcast.com`
- Senha: `Teste@123456`

## Rodando o projeto

Com as variáveis do Firebase configuradas, o frontend roda normalmente em ambiente local.

### 1. Instalar dependências

```bash
npm install --prefix web
npm install --prefix functions
```

### 2. Configurar variáveis do frontend

Crie o arquivo `web/.env` com base em `web/.env.example`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### 3. Rodar o frontend

```bash
npm run dev --prefix web
```

## Testes

```bash
npm test --prefix web
```

Modo watch:

```bash
npm run test:watch --prefix web
```

## Build

Frontend:

```bash
npm run build --prefix web
```

Functions:

```bash
npm run build --prefix functions
```

## Publicação

```bash
npx firebase-tools login
npx firebase-tools deploy --only hosting,functions,firestore:rules,firestore:indexes
```

## Agendamento de mensagens

O agendamento é processado pela `Cloud Function` em `functions/src/index.ts`.

No ambiente publicado, mensagens com status `scheduled` são verificadas periodicamente e atualizadas para `sent` quando o horário programado chega.
