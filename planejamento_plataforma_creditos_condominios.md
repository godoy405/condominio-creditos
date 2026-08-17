# Plataforma de Benefícios e Créditos para Condomínios

## 1. Conceito da Plataforma

A plataforma será um marketplace voltado para condomínios, no qual moradores poderão comprar produtos e contratar serviços disponíveis dentro do ecossistema da plataforma.

Cada compra ou serviço realizado poderá gerar créditos para o condomínio. Esses créditos serão acumulados e posteriormente utilizados para amortizar parte do valor dos boletos/taxas condominiais.

### Exemplo de funcionamento

- Compra do morador: **R$ 500,00**
- Comissão da plataforma/parceiro: **10% = R$ 50,00**
- Percentual destinado ao condomínio: **60% = R$ 30,00**
- Receita da plataforma: **R$ 20,00**

Se o condomínio acumular R$ 2.000,00 em créditos em determinado período, esse valor poderá ser utilizado conforme as regras financeiras e jurídicas definidas para reduzir ou amortizar despesas/taxas condominiais.

> **Observação:** a regra de geração, contabilização e utilização dos créditos deverá ser definida juridicamente e contabilmente antes da operação comercial.

---

# 2. Tecnologias

## Frontend

- React
- TypeScript
- Vite
- TailwindCSS
- Shadcn/UI
- React Query
- React Router
- Axios

## Backend

Opção recomendada:

- NestJS
- TypeScript

Alternativa:

- Laravel

## Banco de Dados

- PostgreSQL

## Autenticação

- JWT
- Refresh Token
- MFA opcional
- Controle de permissões por perfil

## Pagamentos

Possíveis integrações:

- Asaas
- Mercado Pago
- Stripe

---

# 3. Perfis do Sistema

## 3.1 Super Admin

Responsável pela administração geral da plataforma.

Permissões:

- Aprovar condomínios
- Aprovar parceiros
- Gerenciar usuários
- Configurar regras de cashback/créditos
- Visualizar faturamento
- Visualizar todos os condomínios
- Gerenciar categorias
- Gerenciar campanhas
- Gerenciar configurações financeiras
- Gerar relatórios globais

---

## 3.2 Administradora

Responsável pela gestão dos condomínios vinculados à administradora.

Permissões:

- Cadastrar condomínios
- Gerenciar condomínios
- Gerenciar síndicos
- Visualizar moradores
- Visualizar créditos
- Gerar relatórios
- Acompanhar compras e serviços

---

## 3.3 Síndico

Permissões:

- Visualizar saldo de créditos
- Visualizar extrato
- Acompanhar compras dos moradores
- Aprovar ou administrar regras internas
- Visualizar relatórios
- Acompanhar utilização dos créditos
- Administrar informações do condomínio

---

## 3.4 Morador

Permissões:

- Criar conta
- Associar-se à unidade
- Comprar produtos
- Contratar serviços
- Acompanhar pedidos
- Consultar créditos gerados
- Consultar histórico de compras
- Visualizar benefícios
- Acompanhar impacto das compras no condomínio

---

## 3.5 Parceiro

Permissões:

- Cadastrar empresa
- Cadastrar produtos
- Cadastrar serviços
- Gerenciar preços
- Receber pedidos
- Atualizar status dos pedidos
- Visualizar vendas
- Visualizar comissões
- Consultar repasses

---

# 4. Módulos do Sistema

## 4.1 Dashboard

### Dashboard do Super Admin

Indicadores:

- Total de condomínios
- Total de moradores
- Total de parceiros
- Total de compras
- Total de serviços contratados
- Volume financeiro movimentado
- Créditos gerados
- Créditos utilizados
- Receita da plataforma

### Dashboard do Condomínio

Indicadores:

- Número de moradores
- Número de unidades
- Compras realizadas
- Serviços contratados
- Créditos acumulados
- Créditos utilizados
- Economia gerada
- Ranking de categorias

### Dashboard do Morador

Indicadores:

- Compras realizadas
- Serviços contratados
- Créditos gerados para o condomínio
- Histórico de pedidos
- Benefícios disponíveis

---

# 5. Marketplace

O marketplace deverá permitir que os moradores encontrem produtos e serviços oferecidos por parceiros homologados.

## Categorias de produtos

- Supermercado
- Farmácia
- Pet Shop
- Material de construção
- Móveis
- Decoração
- Eletrônicos
- Eletrodomésticos
- Informática
- Produtos para casa
- Produtos de limpeza
- Segurança
- Jardinagem

## Categorias de serviços

- Limpeza
- Pintura
- Eletricista
- Encanador
- Chaveiro
- Manutenção de ar-condicionado
- Dedetização
- Jardinagem
- Pequenos reparos
- Mudanças
- Instalação de equipamentos
- Manutenção predial
- Internet
- TV
- Seguro residencial

---

# 6. Clube de Benefícios

A plataforma poderá possuir um módulo específico de benefícios.

Possíveis parceiros:

- Academias
- Restaurantes
- Escolas
- Cursos
- Clínicas
- Salões de beleza
- Cinemas
- Lojas
- Serviços automotivos
- Pet shops
- Empresas de turismo

O benefício poderá funcionar por:

- Desconto direto
- Cashback
- Crédito para o condomínio
- Cupom
- Programa de fidelidade

---

# 7. Sistema de Créditos Condominiais

Este será um dos principais módulos da plataforma.

## Fluxo

1. Morador realiza uma compra.
2. Pedido é confirmado.
3. Sistema identifica o percentual de comissão.
4. Sistema calcula o valor destinado ao condomínio.
5. Crédito é lançado no extrato do condomínio.
6. O crédito fica com status de pendente.
7. Após confirmação do pagamento/cancelamento, o crédito é efetivado.
8. O saldo do condomínio é atualizado.
9. O crédito poderá posteriormente ser utilizado para amortização conforme as regras definidas.

## Status do crédito

- Pendente
- Disponível
- Reservado
- Utilizado
- Estornado
- Cancelado

---

# 8. Exemplo de Cálculo

Compra:

**R$ 1.000,00**

Comissão:

**10% = R$ 100,00**

Percentual destinado ao condomínio:

**60%**

Crédito:

**R$ 60,00**

Plataforma:

**R$ 40,00**

Esse cálculo deverá ser configurável por:

- Condomínio
- Parceiro
- Categoria
- Produto
- Serviço
- Campanha
- Período

---

# 9. Extrato de Créditos

Cada condomínio terá um extrato financeiro próprio.

Exemplo:

| Data | Descrição | Crédito | Débito | Saldo |
|---|---|---:|---:|---:|
| 10/08/2026 | Compra Supermercado | R$ 30,00 | - | R$ 30,00 |
| 11/08/2026 | Serviço de limpeza | R$ 50,00 | - | R$ 80,00 |
| 15/08/2026 | Compra de material | R$ 70,00 | - | R$ 150,00 |
| 30/08/2026 | Amortização | - | R$ 100,00 | R$ 50,00 |

---

# 10. Boleto Condominial

A plataforma poderá futuramente integrar-se aos sistemas utilizados pelas administradoras.

Possíveis integrações:

- Superlógica
- Group Software
- CondoConta
- Ahreas

O objetivo será permitir que o crédito acumulado seja considerado no processo de cobrança, conforme integração e regras financeiras adotadas.

---

# 11. Estrutura do Banco de Dados

## 11.1 Users

```sql
users
```

| Campo | Tipo |
|---|---|
| id | uuid |
| nome | varchar |
| email | varchar |
| telefone | varchar |
| senha_hash | varchar |
| tipo | varchar |
| status | boolean |
| created_at | timestamp |
| updated_at | timestamp |

---

## 11.2 Condomínios

```sql
condominios
```

| Campo | Tipo |
|---|---|
| id | uuid |
| nome | varchar |
| cnpj | varchar |
| endereco | text |
| sindico_id | uuid |
| saldo_creditos | decimal |
| status | varchar |
| created_at | timestamp |
| updated_at | timestamp |

---

## 11.3 Blocos

```sql
blocos
```

| Campo | Tipo |
|---|---|
| id | uuid |
| condominio_id | uuid |
| nome | varchar |
| status | boolean |

---

## 11.4 Unidades

```sql
unidades
```

| Campo | Tipo |
|---|---|
| id | uuid |
| bloco_id | uuid |
| numero | varchar |
| morador_id | uuid |
| status | varchar |

---

## 11.5 Parceiros

```sql
parceiros
```

| Campo | Tipo |
|---|---|
| id | uuid |
| nome_fantasia | varchar |
| razao_social | varchar |
| cnpj | varchar |
| categoria | varchar |
| percentual_comissao | decimal |
| status | varchar |

---

## 11.6 Produtos

```sql
produtos
```

| Campo | Tipo |
|---|---|
| id | uuid |
| parceiro_id | uuid |
| categoria_id | uuid |
| nome | varchar |
| descricao | text |
| preco | decimal |
| estoque | integer |
| status | varchar |

---

## 11.7 Serviços

```sql
servicos
```

| Campo | Tipo |
|---|---|
| id | uuid |
| parceiro_id | uuid |
| categoria_id | uuid |
| nome | varchar |
| descricao | text |
| valor | decimal |
| status | varchar |

---

## 11.8 Pedidos

```sql
pedidos
```

| Campo | Tipo |
|---|---|
| id | uuid |
| usuario_id | uuid |
| condominio_id | uuid |
| parceiro_id | uuid |
| valor_total | decimal |
| valor_comissao | decimal |
| status | varchar |
| payment_status | varchar |
| created_at | timestamp |

---

## 11.9 Itens do Pedido

```sql
pedido_itens
```

| Campo | Tipo |
|---|---|
| id | uuid |
| pedido_id | uuid |
| produto_id | uuid |
| quantidade | integer |
| valor_unitario | decimal |
| valor_total | decimal |

---

## 11.10 Solicitações de Serviços

```sql
solicitacoes_servicos
```

| Campo | Tipo |
|---|---|
| id | uuid |
| usuario_id | uuid |
| condominio_id | uuid |
| servico_id | uuid |
| parceiro_id | uuid |
| valor | decimal |
| status | varchar |
| scheduled_at | timestamp |

---

## 11.11 Créditos

```sql
cashbacks
```

| Campo | Tipo |
|---|---|
| id | uuid |
| pedido_id | uuid |
| condominio_id | uuid |
| valor_base | decimal |
| percentual | decimal |
| valor_credito | decimal |
| status | varchar |
| available_at | timestamp |

---

## 11.12 Extrato de Créditos

```sql
extrato_creditos
```

| Campo | Tipo |
|---|---|
| id | uuid |
| condominio_id | uuid |
| tipo | varchar |
| origem | varchar |
| referencia_id | uuid |
| valor | decimal |
| saldo_anterior | decimal |
| saldo_posterior | decimal |
| descricao | text |
| created_at | timestamp |

---

# 12. Modelagem de Relacionamentos

Relação principal:

```text
ADMINISTRADORA
      |
      └── CONDOMÍNIOS
              |
              ├── BLOCOS
              │     └── UNIDADES
              │            └── MORADORES
              |
              └── CRÉDITOS
                     ↑
                     |
                  PEDIDOS
                     |
                  PARCEIROS
                     |
              ┌──────┴──────┐
              ↓             ↓
           PRODUTOS       SERVIÇOS
```

---

# 13. Estrutura do Projeto React

```text
src/
│
├── assets/
│
├── components/
│   ├── Header/
│   ├── Sidebar/
│   ├── Cards/
│   ├── Tables/
│   ├── Charts/
│   ├── Forms/
│   └── Modals/
│
├── pages/
│   ├── Login/
│   ├── Dashboard/
│   ├── Condominios/
│   ├── Moradores/
│   ├── Unidades/
│   ├── Marketplace/
│   ├── Produtos/
│   ├── Servicos/
│   ├── Parceiros/
│   ├── Pedidos/
│   ├── Cashback/
│   ├── Extrato/
│   ├── Boletos/
│   └── Relatorios/
│
├── services/
│   ├── api.ts
│   ├── auth.ts
│   ├── condominios.ts
│   ├── moradores.ts
│   ├── pedidos.ts
│   ├── parceiros.ts
│   └── cashback.ts
│
├── hooks/
│
├── contexts/
│
├── routes/
│
├── types/
│
├── utils/
│
└── App.tsx
```

---

# 14. Arquitetura Recomendada

```text
                    INTERNET
                       |
                       ↓
                  CLOUDFLARE
                       |
                       ↓
                  REVERSE PROXY
                       |
              ┌────────┴────────┐
              ↓                 ↓
          FRONTEND            BACKEND
           React              NestJS
              |                 |
              |                 |
              └────────┬────────┘
                       ↓
                  PostgreSQL
                       |
          ┌────────────┼────────────┐
          ↓            ↓            ↓
      Pagamentos    WhatsApp      Storage
        Asaas       Evolution      S3
```

---

# 15. API Principal

## Autenticação

```text
POST /auth/login
POST /auth/register
POST /auth/refresh
POST /auth/logout
```

## Condomínios

```text
GET    /condominios
POST   /condominios
GET    /condominios/:id
PUT    /condominios/:id
DELETE /condominios/:id
```

## Moradores

```text
GET    /moradores
POST   /moradores
GET    /moradores/:id
PUT    /moradores/:id
```

## Produtos

```text
GET    /produtos
POST   /produtos
GET    /produtos/:id
PUT    /produtos/:id
DELETE /produtos/:id
```

## Serviços

```text
GET    /servicos
POST   /servicos
GET    /servicos/:id
PUT    /servicos/:id
```

## Pedidos

```text
GET    /pedidos
POST   /pedidos
GET    /pedidos/:id
PUT    /pedidos/:id/status
```

## Créditos

```text
GET /condominios/:id/creditos
GET /condominios/:id/extrato
POST /creditos/:id/utilizar
POST /creditos/:id/estornar
```

---

# 16. Regras Importantes do Sistema

## Regra 1 — Crédito não deve ser simplesmente alterado

O sistema deve trabalhar com **livro razão/ledger**, registrando cada movimentação.

Nunca alterar apenas:

```text
saldo_creditos = saldo_creditos + 100
```

O ideal é registrar uma transação:

```text
CRÉDITO
+ R$ 100,00
Origem: Pedido #123
Condomínio: XYZ
```

E posteriormente calcular/atualizar o saldo.

---

## Regra 2 — Estorno

Se um pedido for cancelado depois de gerar crédito:

```text
Crédito original: + R$ 50,00

Estorno: - R$ 50,00
```

Nunca apagar o lançamento original.

---

## Regra 3 — Auditoria

Todas as operações financeiras devem possuir:

- Usuário responsável
- Data
- Hora
- IP
- Origem
- Identificador da operação
- Valor anterior
- Valor novo

---

# 17. Segurança

Implementar:

- RBAC
- JWT
- Refresh Token
- Hash de senha com Argon2 ou bcrypt
- Rate limiting
- Validação de dados
- Logs
- Auditoria
- Controle de acesso por condomínio
- Proteção contra SQL Injection
- Proteção XSS
- Proteção CSRF quando aplicável
- LGPD
- Criptografia de dados sensíveis

---

# 18. LGPD

A plataforma trabalhará com dados pessoais de:

- Moradores
- Síndicos
- Administradoras
- Parceiros

Portanto deverá possuir:

- Política de privacidade
- Termos de uso
- Consentimentos quando necessários
- Controle de acesso
- Registro de tratamento de dados
- Política de retenção
- Mecanismo para solicitação de dados
- Mecanismo para exclusão quando legalmente possível

---

# 19. Sistema de Notificações

Notificações poderão ocorrer por:

- E-mail
- WhatsApp
- Push
- Notificação interna

Eventos:

- Pedido realizado
- Pedido aprovado
- Pedido enviado
- Pedido concluído
- Serviço agendado
- Crédito gerado
- Crédito disponibilizado
- Crédito utilizado
- Boleto disponibilizado
- Campanha nova

---

# 20. WhatsApp

Uma futura integração poderá utilizar Evolution API ou outro provedor.

Exemplos:

```text
"Olá João, seu pedido #125 foi confirmado."

"Você gerou R$ 15,00 em créditos para seu condomínio."

"Seu condomínio já acumulou R$ 2.350,00 em créditos."
```

---

# 21. Inteligência Artificial

A plataforma poderá futuramente utilizar IA para:

- Atendimento aos moradores
- Atendimento aos síndicos
- Atendimento aos parceiros
- Recomendação de serviços
- Recomendação de produtos
- Análise de consumo
- Identificação de oportunidades
- Geração de relatórios
- Análise de reclamações
- Assistente para administradoras

---

# 22. Programa de Indicação

O sistema poderá permitir:

```text
Morador
   ↓
Indica amigo
   ↓
Amigo realiza compra
   ↓
Morador recebe benefício
   ↓
Condomínio também recebe créditos
```

Também poderá existir indicação de novos condomínios:

```text
Morador/Síndico
       ↓
Indica condomínio
       ↓
Condomínio entra na plataforma
       ↓
Benefício para o indicador
```

---

# 23. Ranking e Gamificação

Criar rankings como:

- Morador que mais compra
- Condomínio que mais gera créditos
- Parceiro mais utilizado
- Categoria mais utilizada

Exemplo:

```text
🏆 Condomínios que mais economizaram

1º Condomínio A — R$ 8.250
2º Condomínio B — R$ 7.430
3º Condomínio C — R$ 6.900
```

---

# 24. Relatórios

## Relatórios do condomínio

- Créditos gerados
- Créditos utilizados
- Compras
- Serviços
- Economia
- Moradores participantes
- Parceiros utilizados

## Relatórios da administradora

- Condomínios ativos
- Volume financeiro
- Créditos por condomínio
- Performance

## Relatórios do parceiro

- Vendas
- Comissão
- Pedidos
- Clientes
- Repasses

---

# 25. MVP — Primeira Versão

Para evitar um projeto excessivamente grande inicialmente, recomenda-se começar com:

### Fase 1

- Cadastro/login
- Perfis de usuário
- Cadastro de administradoras
- Cadastro de condomínios
- Cadastro de blocos
- Cadastro de unidades
- Cadastro de moradores
- Cadastro de parceiros
- Produtos
- Serviços
- Marketplace
- Pedidos
- Sistema de créditos
- Extrato
- Dashboard
- Relatórios básicos

### Fase 2

- Pagamentos
- WhatsApp
- Notificações
- Cupons
- Clube de benefícios
- Programa de indicação

### Fase 3

- Integração com boletos
- Aplicação automática de créditos
- Aplicativo mobile
- IA
- Gamificação
- BI avançado

---

# 26. Evolução para SaaS

A arquitetura deve ser preparada desde o início para **multi-tenancy**.

Exemplo:

```text
PLATAFORMA
│
├── Administradora A
│     ├── Condomínio 01
│     ├── Condomínio 02
│     └── Condomínio 03
│
├── Administradora B
│     ├── Condomínio 04
│     └── Condomínio 05
│
└── Administradora C
      ├── Condomínio 06
      └── Condomínio 07
```

Isso permitirá que a mesma aplicação atenda centenas ou milhares de condomínios.

---

# 27. Modelo de Negócio

Possíveis fontes de receita:

## Comissão das vendas

A plataforma recebe percentual sobre vendas.

## Mensalidade SaaS

A administradora paga uma mensalidade por condomínio.

## Comissão de serviços

Percentual sobre serviços contratados.

## Publicidade

Parceiros podem pagar para aparecer em destaque.

## Plano Premium

Recursos adicionais para condomínios.

---

# 28. Diferencial Estratégico

O principal diferencial da plataforma não deve ser apenas vender produtos.

O conceito é:

> **"Quanto mais o morador utiliza a plataforma, mais benefícios o condomínio recebe."**

Isso cria um ciclo:

```text
Morador compra
       ↓
Parceiro vende
       ↓
Plataforma recebe comissão
       ↓
Condomínio recebe créditos
       ↓
Taxa condominial pode ser amortizada
       ↓
Morador percebe benefício
       ↓
Morador volta a comprar
```

Esse ciclo pode aumentar significativamente a retenção dos usuários.

---

# 29. Roadmap

## Etapa 1 — Fundação

- Arquitetura
- Banco de dados
- Autenticação
- RBAC
- Multi-tenancy

## Etapa 2 — Condomínios

- Administradoras
- Condomínios
- Blocos
- Unidades
- Moradores

## Etapa 3 — Marketplace

- Parceiros
- Categorias
- Produtos
- Serviços
- Carrinho
- Pedidos

## Etapa 4 — Créditos

- Motor de cálculo
- Ledger
- Extrato
- Regras de comissão
- Estornos

## Etapa 5 — Financeiro

- Pagamentos
- Repasses
- Relatórios
- Integração com boletos

## Etapa 6 — Comunicação

- WhatsApp
- E-mail
- Push
- Notificações

## Etapa 7 — Inteligência

- IA
- Recomendações
- BI
- Analytics

---

# 30. Próximo Passo Recomendado

A próxima etapa do projeto deve ser transformar este planejamento em uma **especificação técnica completa**, contendo:

1. Diagrama ER do PostgreSQL
2. SQL completo para criação das tabelas
3. Chaves primárias e estrangeiras
4. Índices
5. Constraints
6. Triggers
7. Enums
8. Estrutura completa do backend NestJS
9. Estrutura completa do frontend React
10. API REST
11. Autenticação
12. RBAC
13. Multi-tenancy
14. Motor de cálculo dos créditos
15. Ledger financeiro
16. Fluxo de pedidos
17. Fluxo de serviços
18. Fluxo de utilização dos créditos
19. Dashboard
20. Wireframes das telas
21. Regras de negócio
22. Plano de implantação

Essa especificação servirá como base para desenvolver a plataforma de forma organizada e também poderá ser utilizada como **contexto/skill para agentes de IA de programação**, permitindo que ferramentas como Cursor, Claude Code, Gemini CLI ou outros agentes consigam entender a arquitetura e implementar o projeto por etapas.
