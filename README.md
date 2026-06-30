# ⚽ Bolão Copa 2026

Plataforma web para bolão da Copa do Mundo 2026. Faça palpites, acompanhe pontuações e dispute posições no ranking geral.

---

## Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Firebase (Auth, Firestore, Cloud Functions, Hosting)
- **CI/CD**: GitHub Actions

---

## Funcionalidades

- Cadastro e login com e-mail/senha
- Palpites de placar para todos os 104 jogos da Copa
- Palpite especial: campeão, vice-campeão e artilheiro
- Ranking em tempo real
- Dashboard com posição e pontuação
- Painel admin para gerenciar jogos e resultados
- Cálculo automático de pontos via Cloud Functions
- Dark mode, mobile-first, responsivo

---

## Regras de pontuação

| Acerto | Pontos |
|---|---|
| Placar exato | 10 pts |
| Vencedor correto | 5 pts |
| Errou | 0 pts |
| Campeão correto | 30 pts |
| Vice-campeão correto | 20 pts |
| Artilheiro correto | 20 pts |

---

## Configuração local

### 1. Clonar e instalar

```bash
git clone <repo>
cd bolao-copa-2026
npm install
```

### 2. Configurar Firebase

Copie `.env.example` para `.env` e preencha com as credenciais do seu projeto Firebase:

```bash
cp .env.example .env
```

### 3. Rodar em desenvolvimento

```bash
npm run dev
```

---

## Importar jogos da Copa

Execute uma única vez para popular o Firestore com todos os 104 jogos:

```bash
# 1. Baixe a chave de serviço: Firebase Console → Configurações → Contas de serviço
# 2. Salve como scripts/serviceAccount.json
npm run import:matches
```

---

## Deploy

### Manual

```bash
# Frontend
npm run build
firebase deploy --only hosting

# Functions
cd functions && npm run build && cd ..
firebase deploy --only functions

# Regras e índices
firebase deploy --only firestore
```

### Automático (CI/CD)

Configure os seguintes secrets no repositório GitHub:

| Secret | Descrição |
|---|---|
| `VITE_FIREBASE_API_KEY` | API Key do Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage Bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging Sender ID |
| `VITE_FIREBASE_APP_ID` | App ID |
| `FIREBASE_SERVICE_ACCOUNT` | JSON da conta de serviço (conteúdo completo) |

Push para `main` → deploy automático.

---

## Painel admin

Para dar permissão de admin a um usuário, atualize o campo `role` no Firestore:

```
users/{uid} → role: "admin"
```

O item "Admin" aparece automaticamente na navegação para usuários com role admin.

---

## Encerrar o torneio

1. Quando a Copa terminar, crie o documento `tournament_result/main` no Firestore:

```json
{
  "campeao": "Brasil",
  "viceCampeao": "Argentina",
  "artilheiro": "Vini Jr",
  "encerrado": true
}
```

2. A Cloud Function `processTournamentResult` calcula os bônus automaticamente.
