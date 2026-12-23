# Modelo de Site de Notícias Profissional

Modelo completo, acessível e personalizável para portais de notícias, construído com **Next.js (App Router)**, **React**, **TypeScript** e **Tailwind CSS**, com persistência local em arquivo (`data/db.json`) e upload de imagens (`public/uploads/`).

## Funcionalidades

### Portal dos Leitores (`/`)
- **Capa editorial configurável**: Manchete Principal (Hero), seção de Destaques (em 3 layouts: *Editorial*, *Grade 4 Colunas* ou *Revista*), Últimas Notícias com **paginação**, ranking de Mais Lidas e caixa de assinatura de notificações.
- **Barra de Plantão (Última Hora)** e **Simulação de Espaços Publicitários** (ligável/desligável no painel).
- **Leitura de Notícia (`/noticia/[slug]`)**:
  - Foto de capa com legenda, tempo de leitura, contador de visualizações por sessão e compartilhamento rápido (WhatsApp, X, LinkedIn, Copiar link e menu nativo).
  - **Leitor em Voz Alta** (Web Speech API) com controle de velocidade (`0.85x` a `1.5x`) e seleção de voz em português.
  - **Curtidas**, **Comentários** com proteção anti-spam e **Moderação Autônoma**, **Salvar para ler depois** (`/salvos`) e chamarizes de próximas leituras (*Continue lendo* + *Mais notícias*).
- **Acessibilidade e Tema**:
  - **Modo Escuro** (grafite editorial suave, seguindo o padrão do navegador ou configurável pelo usuário).
  - **Menu de Acessibilidade**: aumento de fonte (`A`, `A+`, `A++`), **Alto Contraste**, espaçamento ampliado, redução de animações, navegação por teclado (`Tab`/`Esc`) e link *"Pular para o conteúdo principal"*.
- **Páginas extras**: Editorias (`/categoria/[slug]`), Busca (`/buscar`), Salvos (`/salvos`) e Contato / Pautas / Divulgação (`/contato`).

### Painel do Dono (`/admin`)
- **Acesso protegido por senha** via cookie HMAC (`httpOnly`; senha padrão inicial: `admin` — alterável em *Personalizar Site*).
- **Gerenciamento de Notícias**: busca e filtro por status (*Publicadas*, *Agendadas*, *Rascunhos*) e editoria; cadastro/edição com título, `slug` editável, agendamento por data/hora local, upload de capa, barra de formatação (com fotos no meio do texto) e pré-visualização ao vivo.
- **Capa & Destaques**: escolha em 1 clique o que vai para a Manchete Principal, Destaques ou Feed Normal.
- **Analytics**: visualizações, curtidas, comentários, assinantes, ranking de matérias e desempenho por editoria.
- **Mensagens & Inscritos** (com contador de pendências): caixa de entrada de pautas/divulgação, exportação de assinantes em **CSV** e moderação de comentários (**Autônoma**, **Manual** ou **Aberta**).
- **Editorias**: crie, edite (nome e cor) e remova categorias.
- **Personalizar Site**: nome, slogan, logo, cor principal, cabeçalho (*Clássico* ou *Moderno*), layout da capa, barra de plantão, simulação de anúncios, redes sociais, rodapé e senha.

## Como rodar

```bash
npm install
npm run dev
```

Acesse:
- **Portal dos Leitores**: `http://localhost:3000`
- **Painel do Dono**: `http://localhost:3000/admin` (senha padrão: `admin`)
