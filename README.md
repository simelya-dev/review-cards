# 📚 Review Cards

Aplicação web SPA (Single Page Application) de flashcards focada em revisão rápida pré-prova, sem fricção de onboarding. Construída com **React**, **Vite** e **Supabase**, com deploy contínuo na **Vercel**.

> 🔗 **Produção:** [review-cards-mu.vercel.app](https://review-cards-mu.vercel.app/)

---

## 🎯 Objetivo & Decisões de Arquitetura

O projeto foi desenhado para atender a dois objetivos principais:
1. **Praticidade de UX:** permitir que o usuário abra o site e comece a revisar imediatamente (modo visitante via `localStorage`), evitando formulários burocráticos de perfil ou login obrigatório na entrada.
2. **Exploração de Stack Moderna:** sair de arquiteturas tradicionais baseadas em templates/servidor e aplicar na prática um fluxo **SPA + BaaS (Backend as a Service)** com autenticação OAuth e CI/CD automatizado.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia | Uso no Projeto |
| :--- | :--- | :--- |
| **Front-end** | React, Vite, JavaScript (ES6+), CSS3 | Componentização, gerenciamento de estado, build otimizado e interface responsiva (cápsula de conta compacta e dropdown). |
| **Autenticação (BaaS)** | Supabase Auth (`@supabase/supabase-js`) | Autenticação via **Google OAuth 2.0**, persistência de sessão e controle de estado (`user` / visitante). |
| **Segurança / Banco** | PostgreSQL (Supabase RPC) | Função `SECURITY DEFINER` para exclusão segura da própria conta (`public.delete_user()`). |
| **Persistência Local** | Web Storage API (`localStorage`) | Armazenamento imediato no navegador para uso sem conta (modo visitante). |
| **Deploy & CI/CD** | Vercel + GitHub | Build e publicação automáticos a cada `git push` na branch `main`. |

---

## 🏗️ Detalhes Técnicos Implementados

### 1. Fluxo de Autenticação (Google OAuth + Redirecionamento Dinâmico)
- A autenticação utiliza `supabase.auth.signInWithOAuth` com o provedor Google.
- O redirecionamento pós-login é configurado dinamicamente com `redirectTo: window.location.origin`.
- No painel do Supabase (`Authentication > URL Configuration`), a `Site URL` aponta para produção e as `Redirect URLs` liberam tanto `https://review-cards-mu.vercel.app/**` quanto `http://localhost:5173/**`, garantindo que o mesmo código funcione em desenvolvimento e em produção.

### 2. Exclusão Segura de Conta (RPC com `SECURITY DEFINER`)
Por segurança, o front-end (que utiliza apenas a chave pública `VITE_SUPABASE_ANON_KEY`) **não possui permissão direta** para excluir registros na tabela interna `auth.users`.

Para resolver isso respeitando o princípio do menor privilégio e a privacidade (LGPD):
- Foi criada a função PostgreSQL `public.delete_user()` com `SECURITY DEFINER` e `search_path` fixo (`public, auth`).
- A função valida se existe uma sessão ativa (`auth.uid() is not null`) e executa `delete from auth.users where id = auth.uid()`.
- As permissões foram restringidas explicitamente com `revoke all ... from public` e `grant execute ... to authenticated`.
- Na UI, a ação fica isolada dentro de um menu **dropdown** no avatar do usuário (separada do botão **Sair**) e exige confirmação antes da chamada `supabase.rpc('delete_user')`.

### 3. Gestão de Variáveis de Ambiente & Segurança
- As credenciais do Supabase (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`) são isoladas em um arquivo `.env` local.
- O `.gitignore` está configurado para ignorar `.env` e `.env.*`, evitando o vazamento de configurações no repositório público.
- Em produção e preview, as variáveis são injetadas diretamente pelo painel de **Environment Variables** da Vercel em tempo de build.

### 4. Pipeline CI/CD (GitHub → Vercel)
- **CI (Continuous Integration):** a cada push na branch `main`, a Vercel dispara automaticamente a instalação de dependências e executa `npm run build` via Vite para validar a integridade da aplicação.
- **CD (Continuous Deployment):** se o build for concluído sem erros, a nova versão é publicada automaticamente em `https://review-cards-mu.vercel.app/`.

---

## 🚀 Como executar localmente

```bash
# 1. Clone o repositório
git clone [https://github.com/Simelya01/review-cards.git](https://github.com/Simelya01/review-cards.git)

# 2. Acesse a pasta do projeto
cd review-cards

# 3. Instale as dependências
npm install

# 4. Crie o arquivo .env na raiz com as credenciais do seu projeto Supabase
VITE_SUPABASE_URL=[https://seu-projeto.supabase.co](https://seu-projeto.supabase.co)
VITE_SUPABASE_ANON_KEY=sua_chave_publicavel_aqui

# 5. Inicie o servidor de desenvolvimento
npm run dev