# Explorando Laravel for Rust — LojaRust

Projeto prático explorando **Laravel for Rust** (`laravel-rust` v0.2) em uma loja virtual completa com **MySQL 8.4**, **Inertia.js + React 19 + TypeScript + Tailwind CSS v4**, painel administrativo, sistema de cupons e experiência mobile-first com **PWA**.

---

## O que foi construído

### Loja & Checkout Transacional
- **Vitrine e Busca (`/`, `/products/{slug}`):** listagem de produtos ativos, filtro por categoria, busca textual e banners promocionais.
- **Carrinho Persistente (`/cart`):** suporte a visitantes (token em sessão) e usuários autenticados, com mesclagem automática do carrinho ao fazer login.
- **Cálculo de Frete por CEP (`/cart/shipping`):** simulação de **PAC**, **SEDEX** e **Retirada na Loja**, respeitando piso configurável de frete grátis e cupons de frete grátis.
- **Endereços e Pedidos (`/addresses`, `/orders`):** gerenciamento de endereços por usuário e histórico detalhado de pedidos.
- **Checkout com Verificação Atômica (`/checkout`):** transação no MySQL com `lock_for_update` no estoque dos produtos e no cupom aplicado, desconto automático de **5% no Pix** e baixa segura de estoque.

### Painel Admin & Campanhas (`/admin`)
- Protegido pelo middleware `require_admin`.
- **Produtos (`/admin/products`):** cadastro, edição, controle de estoque e desativação segura quando um produto já possui pedidos.
- **Cupons (`/admin/coupons`):** suporte a desconto percentual (`percentage`), valor fixo (`fixed`) ou frete grátis (`free_shipping`), valor mínimo, limite de usos e exibição em banners (seeds iniciais: `NATAL15`, `SETUP50` e `FRETENATAL`).
- **Aparência e Campanhas (`/admin/appearance`):** customização ao vivo do tema (`natal`, `black_friday`, `padrao`), barra promocional superior, texto da vitrine, piso de frete grátis e efeito de neve animada.

### Experiência Mobile-First, Micro-interações & PWA
- **Modo Dark** com alternância no cabeçalho/sheet e script anti-flash em `localStorage`.
- **Menu Flutuante Mobile (`< 768px`):** barra estilo app posicionada acima da área segura de gestos (`env(safe-area-inset-bottom)`), com **Vitrine**, **Pedidos**, **Checkout central em destaque**, **Carrinho** e **Conta** (Bottom Sheet com fechamento por gesto de deslize).
- **Animação Fly-to-Cart:** ao adicionar um item ao carrinho, uma ficha animada via Web Animations API percorre um arco até o ícone visível do carrinho (barra mobile ou cabeçalho desktop) com pulso de confirmação.
- **PWA Instalável:** inclui `manifest.json`, ícones `192x192` / `512x512` (incluindo `maskable`), Service Worker (`sw.js`) e página de fallback `offline.html`.
- **Scroll to Top:** botão flutuante adaptado para não sobrepor a barra inferior no celular.

---

## Stack Principal

- **Backend:** Rust (`laravel-rust` 0.2), ORM/Query Builder, Migrations em Rust, Validação tipada, Auth por sessão e Testes HTTP/Inertia.
- **Banco de Dados:** MySQL 8.4 (via Docker Compose na porta `3308`).
- **Frontend:** Inertia React v3, React 19, TypeScript, Tailwind CSS v4 e Vite+ (`vp`).

---

## Como rodar localmente

### 1. Subir o MySQL 8.4
```bash
docker compose up -d
```

### 2. Configurar ambiente e dependências
```bash
cp .env.example .env
npm install
```

Crie também `.env.testing` caso queira isolar os testes automatizados:
```env
DB_CONNECTION=mysql
DATABASE_URL=mysql://loja:secret@127.0.0.1:3308/loja_test
```

### 3. Gerar chave, rodar migrations e popular o banco
```bash
laravel key:generate
laravel migrate
laravel db:seed
```

### 4. Iniciar servidor + Vite
```bash
laravel dev
```

Acesse: **http://localhost:8000**

### Contas de demonstração (seed)
| Perfil | E-mail | Senha |
| --- | --- | --- |
| **Admin** | `admin@lojarust.com.br` | `password` |
| **Cliente** | `cliente@lojarust.com.br` | `password` |

---

## Testes e Qualidade

```bash
# Backend Rust
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test

# Frontend TypeScript / Vite+
npm run types:check
npm run check
npm run build
```

---

## Licença

MIT — consulte [LICENSE.md](LICENSE.md).
