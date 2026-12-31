# ADR-011: Auth.js (JWT) com Google OAuth, email/senha e vinculação de contas

- **Estado:** Aceita (com validação do loopback PKCE na PoC 2)
- **Data:** 31/12/2026

## Contexto

O acesso ao Negan precisa suportar entrada e criação de conta tanto por Google OAuth quanto por email e senha, sem gerar conflito ou erro quando o mesmo email for usado pelos dois métodos.

## Decisão

Usar **Auth.js (JWT)** permitindo entrar ou criar conta com **email/senha** (hash bcrypt) ou com **Google OAuth** (navegador do sistema com loopback + PKCE), com **vinculação de contas pelo email** para que ambos os métodos compartilhem o mesmo usuário sem mensagens de erro de cadastro duplicado por provedor diferente.

## Consequências

- **Positivas:** experiência unificada independente do método escolhido no primeiro acesso; evita bloqueios por "email já cadastrado com outro provedor".
- **Negativas:** exige cuidado de segurança na vinculação automática (garantir email verificado pelo Google antes de vincular a uma conta existente com senha) e atualização do RF22 na Fase 02.
