# Apresentação do Projeto — Modelo de Portal de Notícias Profissional

Este documento explica o funcionamento do nosso modelo de site de notícias em **duas partes**:
1. **Para clientes e leitores** (linguagem simples, focada no uso prático e nos benefícios).
2. **Visão técnica simplificada e próximos passos** (o que sustenta o modelo hoje e o que é conectado quando o site vai ao ar oficialmente).

---

# Parte 1 — O Site na Prática (Para Clientes e Gestores)

## O que é este projeto?
É um **portal de notícias profissional e totalmente personalizável**, pensado para quem quer ter o próprio jornal digital, blog editorial ou portal regional sem precisar entender de programação para manter o site funcionando no dia a dia.

O sistema é dividido em dois mundos que conversam entre si:
- **A Vitrine dos Leitores**: onde o público lê, curte, comenta, salva e compartilha as notícias.
- **O Painel do Dono**: uma área privada com senha onde você controla tudo o que aparece no site.

---

## O que o leitor encontra no site

### 1. Capa organizada e fácil de ler
- **Manchete Principal** em grande destaque no topo.
- **Barra de Plantão** opcional para avisos urgentes ou notícias ao vivo.
- **Destaques e Últimas Notícias** separados por editoria (Política, Economia, Tecnologia, Cultura, Mundo ou as que você criar), com **paginação** para o site continuar rápido mesmo com centenas de matérias.
- **Mais Lidas**: ranking automático com as matérias de maior audiência.

### 2. Leitura confortável no celular e no computador
- **Fotos na capa e no meio do texto**, com legenda automática.
- **Tempo estimado de leitura** e contador de visualizações.
- **Compartilhamento rápido** com um toque para WhatsApp, X, LinkedIn ou copiar link.
- **Chamarizes ao final da notícia**: blocos de *"Continue lendo"* e *"Mais notícias para você"* para manter o leitor navegando por mais tempo.

### 3. Engajamento e fidelização
- **Curtidas e Comentários** direto na matéria.
- **Salvar para ler depois**: o leitor guarda matérias favoritas para acessar depois na página *Salvos*.
- **Assinar Notificações**: caixa de cadastro por e-mail para construir uma base fiel de leitores.
- **Página de Contato, Pautas e Divulgação**: formulário pronto onde o público pode sugerir notícias e empresas locais podem pedir orçamento para anunciar.

### 4. Inclusão e conforto visual (Acessibilidade)
- **Modo Claro e Modo Escuro suave**: segue automaticamente a preferência do navegador do leitor, com botão manual se ele quiser trocar.
- **Leitor em Voz Alta ("Ouvir esta notícia")**: narra a matéria com controle de velocidade e escolha de voz — ideal para pessoas com deficiência visual ou quem prefere ouvir no caminho do trabalho.
- **Menu de Acessibilidade**: permite aumentar o tamanho da letra, ativar **Alto Contraste**, ampliar o espaçamento entre linhas, reduzir animações e navegar 100% pelo teclado.

---

## O que o dono do site consegue fazer (sem depender de programador)

Acessando o **Painel do Dono**, você tem controle total em poucos cliques:

- **Postar e editar notícias**: escreva com barra de formatação (subtítulos, negrito, citações, listas), suba fotos do computador, personalize o link da matéria, salve como rascunho ou **agende dia e hora** para a publicação ir ao ar sozinha.
- **Montar a capa do seu jeito**: escolha com um clique qual matéria vai para a Manchete Principal e quais entram nos Destaques.
- **Mudar a cara do portal**: troque nome, slogan, logomarca, cor principal, estilo do cabeçalho (*Clássico* ou *Moderno*) e layout dos destaques (*Editorial*, *Grade* ou *Revista*).
- **Gerenciar editorias**: crie, renomeie, troque cores ou remova categorias quando quiser.
- **Acompanhar resultados (Analytics)**: veja leituras totais, curtidas, comentários, assinantes e quais editorias dão mais retorno.
- **Moderação inteligente**: o sistema filtra comentários sozinho (aprova os saudáveis, retém suspeitos para você revisar e bloqueia spam óbvio), além de permitir exportar a lista de assinantes em planilha (CSV) e organizar mensagens de anunciantes.
- **Espaço pronto para anúncios**: já conta com simulação visual dos locais de banner (topo, lateral e meio da matéria), que você liga ou desliga com um clique.

---

# Parte 2 — Visão Técnica Simplificada e O Que Falta Para Ir ao Ar

## Como o projeto funciona por baixo dos panos (sem termos pesados)

Este modelo foi construído com tecnologias modernas muito usadas em grandes portais (**Next.js, React e TypeScript**), o que garante páginas rápidas, estrutura organizada e ótima adaptação para telas de celular e computador.

Para que o modelo seja **fácil de testar e demonstrar em qualquer computador**, hoje ele funciona de forma autônoma:
- **Salvamento local**: notícias, comentários, assinantes, mensagens e configurações ficam gravados em um arquivo interno do projeto, e as fotos enviadas ficam salvas em uma pasta local.
- **Segurança de base**: o painel já usa sessão assinada por cookie, bloqueio contra códigos maliciosos em links/imagens e limite de envios repetidos para evitar spam nos formulários.
- **Moderação autônoma embutida**: regras automáticas analisam os comentários na hora do envio sem depender de serviços pagos externos.

---

## O que precisa ser implementado quando o site for publicado de verdade

Como este projeto é um **modelo demonstrativo**, algumas peças dependem da infraestrutura e das informações reais do cliente na hora de colocar o site online:

### 1. Banco de dados e armazenamento de fotos na nuvem
- **Por quê**: o arquivo local atual é ótimo para testes e demonstrações, mas em servidores online modernos (como Vercel) arquivos locais são apagados quando o site reinicia ou atualiza.
- **O que fazer**: conectar um banco de dados na nuvem (como PostgreSQL/Supabase) e um local próprio para guardar as fotos (como Cloudinary ou Supabase Storage).

### 2. Domínio próprio e hospedagem
- **O que fazer**: registrar o endereço do portal (ex.: `www.nomedoportal.com.br`), publicar o sistema em um servidor de produção e ativar certificado de segurança (HTTPS).

### 3. Visibilidade no Google e compartilhamento com foto (SEO)
- **O que fazer**: configurar os cartões de pré-visualização (para que, ao mandar um link no WhatsApp ou Instagram, apareça a foto e o título da matéria certinhos), criar o mapa automático de páginas para o Google (`sitemap`) e estruturar os dados no padrão do Google Notícias.

### 4. Envio real de e-mails para assinantes
- **Por quê**: hoje o site já coleta e guarda os e-mails dos leitores interessados (e permite exportar em CSV), mas ainda não dispara e-mails sozinho.
- **O que fazer**: ligar um serviço de envio (como Resend ou Brevo) autenticado com o domínio do cliente para enviar alertas automáticos sempre que sair uma matéria nova.

### 5. Monetização real e páginas legais
- **Anúncios**: substituir a simulação de banners pelo código oficial do **Google AdSense** do cliente ou por um cadastro real de patrocinadores locais (com imagem, link e contagem de cliques).
- **Páginas obrigatórias (LGPD)**: criar as páginas *Sobre o Portal / Expediente*, *Política de Privacidade* e *Termos de Uso* com os dados reais da empresa — item obrigatório para aprovação no Google AdSense.

### 6. Contas individuais (se houver equipe)
- **O que fazer**: se o cliente tiver vários jornalistas ou editores trabalhando juntos, adicionar login individual por e-mail e senha para cada membro da redação, com registro de quem publicou ou editou cada matéria.

---

## Resumo em uma frase
O **modelo já entrega a experiência completa de um portal moderno pronto para encantar e personalizar**, faltando apenas conectar a **infraestrutura de nuvem, e-mail, SEO e dados legais da marca** quando o projeto for fechado e colocado no ar para o público final.
