# 📱 Sender

Aplicação web minimalista para digitar textos no PC e acessá-los no celular, com sincronização em tempo real.

## 🚀 Tecnologias

- **Frontend:** Next.js 14 com TypeScript
- **Backend:** API Routes do Next.js
- **Banco de Dados:** SQLite (better-sqlite3)
- **Autenticação:** NextAuth.js
- **Estilo:** CSS puro com tema dark (inspirado no GitHub)

## ✨ Funcionalidades

- ✅ Sistema de autenticação com login e cadastro
- ✅ Criação de mensagens com Enter
- ✅ Edição de mensagens existentes
- ✅ Exclusão de mensagens
- ✅ Cópia rápida para área de transferência
- ✅ Interface responsiva (PC e mobile)
- ✅ Tema dark minimalista
- ✅ Sincronização em tempo real
- ✅ Banco de dados local (SQLite)

## 🔧 Instalação

1. **Instalar dependências:**

```bash
npm install
```

2. **Configurar variáveis de ambiente:**
   Edite o arquivo `.env.local` e altere a chave secreta:

```
NEXTAUTH_SECRET=sua-chave-super-secreta-aqui
NEXTAUTH_URL=http://localhost:666
```

3. **Iniciar o servidor de desenvolvimento:**

```bash
npm run dev
```

4. **Acessar a aplicação:**

- No PC: http://localhost:666
- No celular: http://[SEU_IP_LOCAL]:666
  - Para descobrir seu IP local no Windows, execute: `ipconfig` e procure por "IPv4"

## 📝 Como Usar

1. **Criar uma conta:**

   - Acesse http://localhost:666
   - Clique em "Cadastre-se"
   - Escolha um username e senha

2. **Enviar mensagens:**

   - Digite sua mensagem na área central
   - Pressione Enter ou clique em "Enviar"
   - A mensagem aparecerá na lista lateral

3. **Gerenciar mensagens:**

   - 📋 Copiar: clique no ícone de clipboard
   - ✏️ Editar: clique no ícone de lápis
   - 🗑️ Deletar: clique no ícone de lixeira

4. **Acessar no celular:**
   - Conecte o celular na mesma rede Wi-Fi
   - Acesse http://[IP_DO_PC]:666
   - Faça login com sua conta

## 🗂️ Estrutura do Projeto

```
sender/
├── src/
│   ├── lib/
│   │   └── db.ts              # Configuração do SQLite
│   ├── pages/
│   │   ├── api/
│   │   │   ├── auth/          # Autenticação (NextAuth + registro)
│   │   │   └── messages/      # CRUD de mensagens
│   │   ├── auth/
│   │   │   ├── login.tsx      # Página de login
│   │   │   └── register.tsx   # Página de cadastro
│   │   ├── _app.tsx           # App wrapper
│   │   └── index.tsx          # Página principal
│   ├── styles/
│   │   └── globals.css        # Estilos globais (tema dark)
│   └── types/
│       └── next-auth.d.ts     # Types do NextAuth
├── .env.local                 # Variáveis de ambiente
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 Segurança

- Senhas criptografadas com bcrypt
- Autenticação via JWT
- Sessões seguras com NextAuth.js
- Validação de dados no backend

## 🌐 Porta Personalizada

A aplicação roda na porta **666** conforme especificado. Para alterar:

1. Edite `package.json`:

```json
"dev": "next dev -p NOVA_PORTA"
```

2. Atualize `.env.local`:

```
NEXTAUTH_URL=http://localhost:NOVA_PORTA
```

## 📱 Acesso Mobile

Para acessar do celular:

1. Certifique-se de que PC e celular estão na mesma rede
2. No Windows PowerShell, execute: `ipconfig`
3. Encontre seu IPv4 (ex: 192.168.1.100)
4. No celular, acesse: `http://192.168.1.100:666`

## 🛠️ Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento (porta 666)
- `npm run build` - Gera build de produção
- `npm start` - Inicia servidor de produção (porta 666)
- `npm run lint` - Executa linter

## 💾 Banco de Dados

O arquivo `sender.db` (SQLite) será criado automaticamente na raiz do projeto na primeira execução.

**Tabelas:**

- `users` - Usuários cadastrados
- `messages` - Mensagens dos usuários

## 🎨 Tema

Tema dark inspirado no GitHub com as seguintes cores:

- Background: #0d1117
- Secundário: #161b22
- Terciário: #21262d
- Bordas: #30363d
- Texto: #c9d1d9
- Accent: #58a6ff

## 📄 Licença

Projeto livre para uso pessoal e educacional.

## 🤝 Contribuindo

Sinta-se à vontade para abrir issues e pull requests!

---

Desenvolvido com ❤️ usando Next.js
