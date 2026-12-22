# 📚 Review Cards

Um app de flashcards direto ao ponto, feito para quem precisa revisar rápido antes de uma prova — sem questionários longos de onboarding, sem configuração burocrática e sem travar no primeiro acesso.

> 🔗 **Demo:** [Acesse o Review Cards na Vercel](https://review-cards-mu.vercel.app/)

---

## 💡 Motivação

A ideia do projeto nasceu de dois objetivos bem claros:

1. **Explorar novas ferramentas na prática:** queria sair da minha stack habitual e testar um fluxo moderno com **React**, **Vite**, **Supabase** (Auth com Google OAuth) e deploy contínuo na **Vercel**.
2. **Resolver um problema real de estudo:** quando você tem uma prova em uma hora e só quer fazer uma revisão rápida, a maioria dos apps desanima pedindo mil perguntas sobre perfil, metas diárias e configurações antes de mostrar um único card. O **Review Cards** foi pensado para você abrir o site e já começar a revisar — inclusive no modo visitante, sem precisar criar conta logo de cara.

---

## ✨ Funcionalidades

- **Acesso sem fricção (Modo Visitante):** use o app imediatamente com dados salvos no navegador (`localStorage`), sem obrigação de login prévio.
- **Autenticação com Google (Supabase Auth):** botão compacto no topo para entrar com sua conta Google quando quiser (primeiro acesso cria a conta automaticamente).
- **Organização por matérias/pastas:** separe seus decks de revisão de forma simples e visual.
- **Flashcards com efeito flip 3D:** clique para virar o card e testar sua memória de forma rápida.
- **Mini agenda e calendário:** acompanhe tarefas e datas de prova no mesmo lugar.
- **Exclusão de conta (privacidade):** remoção segura do usuário via função RPC no Supabase (`SECURITY DEFINER`) *(em implementação / disponível conforme seu deploy)*.

---

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologia |
| :--- | :--- |
| **Front-end** | React, Vite, JavaScript (ES6+), CSS customizado |
| **Autenticação / Backend** | Supabase (`@supabase/supabase-js`, Google OAuth) |
| **Deploy & Hosting** | Vercel (CI/CD integrado ao GitHub) |
| **Controle de Versão** | Git & GitHub |
