export const INTELLEAD_KNOWLEDGE_BASE = `
Base de Conhecimento - Central de Ajuda

Bem-vindo à central de documentação da plataforma. Abaixo você encontra as respostas para as principais dúvidas sobre o funcionamento do nosso sistema.

---

### 1. Como criar um link?
A criação de um link é feita através de um assistente (Wizard) muito simples de 4 etapas:
1. No seu Painel (Dashboard), acesse o menu **Links** e clique em **Novo Link**.
2. **Identificação & Destino:** Defina o nome interno da campanha, personalize a URL (ex: seu-dominio.com/promo) e insira o número de WhatsApp que receberá as mensagens.
3. **Experiência do Lead:** Configure a mensagem automática que o cliente enviará para você. Aqui você pode ativar a **Mensagem Inteligente** (que anexa a origem e o score do lead na mensagem do WhatsApp) e a **Página de Captura**.
4. **SEO & Aparência:** Se ativou a página de captura, personalize a logo, título, textos e a cor do botão.
5. **Métricas & Revisão:** Insira seus Pixels (Meta/Google), revise como o link ficará no WhatsApp e clique em Finalizar.

### 2. Como conectar um domínio?
Para utilizar o sistema com a sua própria marca, você precisa conectar o seu domínio:
1. Acesse **Configurações da Agência** (ou Configurações do Cliente) no menu lateral.
2. No campo **Domínio Personalizado**, digite a sua URL (ex: links.minhaagencia.com.br) e clique em Salvar.
3. O sistema gerará automaticamente os apontamentos de DNS necessários que você precisará configurar na sua provedora de hospedagem (Hostinger, Cloudflare, Registro.br, etc.).
4. Após configurar no seu provedor, aguarde alguns minutos e o status mudará para "Verificado".

### 3. Como configurar o apontamento DNS do meu domínio?
Para que o sistema reconheça seu domínio existem **duas formas** de configurar. Você precisa usar obrigatoriamente a primeira opção:

**Opção 1 — Apontamento via Registros A e CNAME (domínio continua no seu provedor):**
1. Acesse a seção "Zonas de DNS" ou "Gerenciar DNS" no seu provedor (Registro.br, Hostinger, Cloudflare, etc.).
2. **Registro Tipo A:** Crie um registro do tipo **A**, coloque "@" (ou deixe em branco) no Nome/Host, e no valor insira **76.76.21.21**.
3. **Registro Tipo CNAME:** Crie um registro do tipo **CNAME**, coloque "*" no Nome/Host, e no valor insira **cname.vercel-dns.com**.
4. Salve. A propagação pode levar de minutos a algumas horas.

> ⚠️ **ATENÇÃO IMPORTANTE:** Ao criar um registro do tipo A com o valor 76.76.21.21 no domínio raiz (@), qualquer outro serviço vinculado a esse domínio (site, e-mail, sistema anterior) **será afetado ou ficará fora do ar**. Isso é normal: é o processo de migração do domínio. Oriente seu cliente a fazer isso com ciência desse impacto.

**Opção 2 — Troca de Nameservers (NS) para a Vercel (recomendado para quem vai usar o domínio exclusivamente aqui):**
1. No painel onde o domínio foi **registrado** (Registro.br, GoDaddy, etc.), encontre a opção "Nameservers" ou "Servidores DNS".
2. Substitua os nameservers atuais pelos dois abaixo:
   - **ns1.vercel-dns.com**
   - **ns2.vercel-dns.com**
3. Salve e aguarde a propagação (pode levar até 24h).
4. Após isso, todos os registros DNS do domínio passam a ser gerenciados aqui.

> ⚠️ **ATENÇÃO:** Trocar os nameservers faz com que **todos** os registros DNS anteriores (e-mail, outros sistemas, etc.) parem de funcionar até que sejam recriados na Vercel. Certifique-se de que seu cliente está ciente disso antes de prosseguir.

*(Nota: Apague outros registros do tipo A conflitantes para evitar erros na validação).*

### 4. Como funciona o score?
O **Intention Score** (Score de Intenção) é uma inteligência exclusiva da nossa plataforma que mede o quão "quente" está o visitante.
- Quando o visitante acessa a sua página de redirecionamento/captura, nosso algoritmo avalia diversos fatores como: tempo de permanência na página, velocidade de clique, rolagem de tela e interações.
- Ele gera uma nota de **0 a 100**.
- **Acima de 70:** Lead de Alta Intenção (muito propenso a fechar negócio).
- A plataforma cruza esses scores para te mostrar (via IA) quais os melhores canais e horários que atraem clientes mais decididos.

### 5. Como compartilhar um relatório?
Você não precisa dar a senha do seu painel para os seus clientes verem os resultados:
1. Acesse os detalhes do link desejado.
2. No topo da tela de Estatísticas, clique no botão **Compartilhar Relatório**.
3. O sistema gerará uma URL pública, única e segura (ex: suaagencia.com/relatorio/abc123xyz).
4. Basta enviar esse link para o seu cliente. Ele verá todos os gráficos, contagem de leads, conversões e funil, tudo com a identidade visual (White Label) da sua agência.

### 6. Como criar um QR Code?
Os QR Codes são gerados automaticamente para todos os links criados na plataforma:
1. Na lista de links do seu Dashboard, encontre a campanha desejada.
2. Clique no ícone de **QR Code** ao lado da URL.
3. O código será exibido na tela. Você pode fazer o download em alta resolução (PNG) para usar em mídias físicas, panfletos, cartões de visita ou posts no Instagram.

### 7. Como funciona o rastreamento?
Quando um visitante clica no seu link inteligente, a mágica acontece em milissegundos:
1. O sistema captura instantaneamente dados do dispositivo, localização geográfica (Cidade/Estado), navegador, e parâmetros **UTM** (origem do clique, termo da campanha).
2. Os **Pixels do Meta (Facebook/Instagram) e Google Ads** que você configurou são disparados no servidor.
3. Se a página de captura intermediária estiver ativa, o lead preenche os dados que vão direto para o seu painel de Leads.
4. Por fim, o cliente é redirecionado para o WhatsApp com a mensagem personalizada, e todos esses dados formam os gráficos da sua dashboard.

### 8. Como funciona o White Label?
O White Label (Marca Branca) permite que a nossa tecnologia opere 100% invisível, assumindo a identidade da sua Agência.
- O seu cliente fará login através do seu domínio (ex: app.suaagencia.com.br).
- Ele não verá nenhuma menção ao nosso nome original (Intel Lead/Zapfunil).
- As cores da interface, o logotipo no topo, o nome da plataforma e os relatórios gerados terão a cara da sua empresa. 
- É como se você tivesse gasto milhares de reais desenvolvendo o seu próprio software B2B.

### 9. Como funciona o plano de agência?
O Plano de Agência é voltado para gestores de tráfego e agências de marketing que gerenciam múltiplos negócios.
- **Gestão de Clientes:** Você cadastra seus clientes dentro do painel e organiza os links por cliente.
- **Isolamento de Dados:** Cada cliente tem acesso apenas aos seus próprios links e leads (caso você dê acesso a ele via White Label).
- **Múltiplos Domínios:** Permite conectar diversos domínios diferentes (um para cada cliente, se desejar).
- O plano foi desenhado para escalar o seu serviço, gerando mais percepção de valor aos seus contratos ao fornecer relatórios precisos sob a sua própria marca.
`;
