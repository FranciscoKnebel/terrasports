# Terra Sports

Site do Centro de Treinamento Terra Sports, em Ijuí, RS. A página apresenta as modalidades, os horários e os canais de contato. A solicitação de aula experimental abre uma conversa no WhatsApp. A equipe combina a data e confirma a vaga.

## Execução local

Com Node.js e npm, execute `npm start` e abra http://localhost:4173. O comando baixa o servidor estático na primeira execução. Também é possível servir o diretório `public/` diretamente, sem etapa de compilação.

- `public/index.html` contém o conteúdo, os links e os dados estruturados do tipo `ExerciseGym`. Ao mudar telefone, endereço ou horários, revise também o bloco JSON-LD.
- `public/style.css` define a apresentação responsiva. As modalidades usam os elementos nativos `details` e `summary`.
- `public/site.js` controla o menu compacto e indica a seção selecionada. As informações e os links continuam disponíveis se o JavaScript estiver desativado.
- `public/assets/` reúne as imagens e fontes locais. A grade de publicações e as fotos nela exibidas vêm do Instagram. O carregamento do feed e do mapa faz requisições à Meta e ao Google. O WhatsApp abre quando o visitante segue um link. O mapa usa as coordenadas das rotas para evitar exibir o CEP antigo da ficha comercial.

## Atualizações pelo Instagram

A primeira seção depois da abertura incorpora o [perfil da Terra Sports](https://www.instagram.com/terra_sports_ct/). A grade é atualizada pelo próprio Instagram e dispensa tokens ou novas publicações do site. O perfil precisa continuar público e permitir incorporação. O Instagram controla a seleção das publicações e pode exigir login ao abri-las.

O link do perfil e os dois destaques em texto ficam disponíveis mesmo com JavaScript desativado ou com a incorporação bloqueada. Os destaques são escolhidos manualmente em `public/index.html`. Para alterá-los, troque o texto e o endereço de cada link em `#destaques`.

Os horários seguem sempre o Instagram quando houver divergência. O feed atualiza automaticamente, mas a grade de horários é manual. Ao mudar a bio, atualize a seção `#horarios` e o campo `openingHours` do JSON-LD no mesmo commit.

## Publicação

O comando `npm run build` gera a versão de produção em `dist/` com URL canônica, metadados de compartilhamento e `sitemap.xml`. Para conferir esses arquivos localmente, abra a pasta gerada. O comando `npm start` serve apenas o conteúdo de `public/`.

Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions**. O fluxo `.github/workflows/static.yml` publica `dist/` ao enviar mudanças para `main` ou ao executar o fluxo manualmente pela aba **Actions**.

O comando `npm run build -- --staging` substitui o conteúdo de `dist/` pela [homologação](https://franciscoknebel.github.io/terrasports/homologacao/), com `noindex, nofollow`, sem sitemap, URL canônica ou código de verificação. O deploy do Pages substitui o site inteiro. Use um destino separado para homologação depois de lançar a produção.

## Domínio e Google Search Console

Enquanto a academia não tiver domínio, deixe a variável `SITE_URL` vazia. A produção usará `https://franciscoknebel.github.io/terrasports/`. O endereço `https://terra-sports.example/` serve apenas de exemplo de preenchimento. O processo de publicação rejeita domínios terminados em `.example`.

1. Depois de registrar o domínio, configure o DNS, o domínio personalizado do GitHub Pages e o HTTPS.
2. Em **Settings → Secrets and variables → Actions → Variables**, preencha `SITE_URL` com a URL pública completa, incluindo `https://` e o `www` se fizer parte do endereço escolhido. Execute o fluxo de publicação na `main`.
3. Adicione uma propriedade de domínio no [Search Console](https://support.google.com/webmasters/answer/9008080?hl=pt-BR) e valide o registro DNS fornecido pelo Google. Para uma propriedade de prefixo de URL com verificação pela tag HTML, grave apenas o valor de `content` em `GOOGLE_SITE_VERIFICATION` e publique novamente. A verificação por DNS dispensa essa variável.
4. Confira a URL canônica e o [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=pt-br) em produção. Envie a URL completa de `sitemap.xml` no Search Console e use a inspeção de URL para solicitar a indexação da página inicial. Quando o site ocupa a raiz do domínio, a publicação também gera [robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt?hl=pt-br) com o endereço do sitemap.

## Pesquisa e critérios editoriais

Fontes públicas consultadas em 20 de dezembro de 2026. O [perfil compartilhado no Google](https://share.google/lOXatu2ItsDbOhszO) corresponde à unidade da Rua Sete de Setembro, no Centro de Ijuí.

| Informação | Evidência e decisão |
| --- | --- |
| Identidade | O [perfil do Instagram](https://www.instagram.com/terra_sports_ct/) e a [apresentação da academia](https://www.instagram.com/terra_sports_ct/reel/DZLbouNB5Ww/) descrevem um centro de treinamento personalizado. O Google classifica a empresa como loja de artigos esportivos, mas a descrição da própria empresa no Google também anuncia as aulas. |
| Endereço | O [Google Maps](https://www.google.com/maps?cid=1135786096957018699) informa rua, bairro e o ponto usado para as rotas. O [cadastro da empresa](https://cnpj.biz/42846366000126) e o [GuiaPJ](https://guiapj.com.br/consulta-cnpj/42846366000126) complementam o número 55 e confirmam o CNPJ 42.846.366/0001-26. O CEP atualizado informado para o site é 98700-115. A abertura cadastral foi em 23/07/2021. |
| Modalidades | A apresentação oficial divulga funcional, spinning, boxe, reabilitação física e preparação esportiva. As publicações sobre [funcional](https://www.instagram.com/terra_sports_ct/p/Dg0tIPCExz5/), [spinning](https://www.instagram.com/terra_sports_ct/p/Dgzn9hEjpbi/), [boxe e outras aulas](https://www.instagram.com/terra_sports_ct/reel/Dg5vL4SpJCX/) e [preparação esportiva](https://www.instagram.com/terra_sports_ct/reel/Db9Ei0JB6C1/) orientaram os textos. A oferta de Funcional Kids, presente nos destaques do Instagram, foi confirmada pelo responsável pelo pedido. A seção própria direciona dúvidas sobre idades e turmas à equipe pelo WhatsApp. |
| Horários | A bio do Instagram anuncia segunda a sexta das 6h às 10h e das 17h às 21h, sábado das 8h às 10h. O Maps informa término às 9h30 nas manhãs de semana e início às 7h30 no sábado. A página segue a bio para esses períodos. O Maps complementa apenas o domingo, indicado como fechado. |
| WhatsApp | O [link da bio para aula experimental](https://bit.ly/terrasportsct) leva a [Terra Sports no WhatsApp](https://wa.me/555531950556). A tela da conversa exibiu o nome da academia. Uma publicação de agosto menciona um dígito adicional. Os botões usam o destino atual da bio, sem o encurtador. Nenhuma mensagem foi enviada. |
| Ligações | O número (55) 98118-3206 consta no Maps e no cadastro empresarial. O site o mantém separado do WhatsApp. |
| Atendimento | A [publicação sobre acompanhamento](https://www.instagram.com/terra_sports_ct/reel/Dd4SpVbxLuf/) e a bio convidam a marcar uma aula experimental. Os materiais consultados não confirmam preços, gratuidade, agenda de cada turma nem regras de matrícula. Esses detalhes ficam para a conversa com a equipe. |

### Identidade visual e créditos

O símbolo em SVG e a assinatura horizontal foram desenhados para o site a partir da marca pública do Instagram. As ilustrações esportivas foram geradas por IA para esta proposta. Para novas imagens de pessoas, prefira formas abstratas, silhuetas estilizadas e rostos simplificados. Evite o fotorrealismo. Validar a marca e as imagens com a academia antes de publicar.

Manrope Variable 5.3.2, Barlow Condensed 5.3.1 e Orbitron 5.3.1 foram obtidas via Fontsource. As licenças SIL Open Font License ficam em `public/assets/`.

## Testes

Para executar a suíte com Node.js 22.12 ou mais recente, instale as dependências de desenvolvimento e os navegadores do Playwright.

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
npm test
```

O fluxo `.github/workflows/accessibility.yml` executa a suíte em pull requests, envios à `main` e execuções manuais. Os testes de publicação verificam o Pages, o domínio próprio e a homologação.

A suíte usa Chromium e Firefox no desktop e simula Pixel 7 e iPhone 13. Verifica navegação, toque, teclado, largura, dados de contato e acessibilidade com axe. Cobre 23 larguras de 320 a 1920 px, texto ampliado, Funcional Kids e o atalho para pular o mapa. Os testes isolam os conteúdos externos do Google e do Instagram e simulam o ajuste de altura do feed.

Verifique também a página com o feed real. Na validação de 20/12/2026 o axe detectou uma imagem sem texto alternativo dentro da incorporação. O site não pode alterar o HTML de outro domínio. Há um atalho por teclado para pular o feed e acessar os destaques.

## Conferência antes de publicar

1. Testar o menu com teclado, incluindo Tab, Enter e Escape, e os links para cada seção.
2. Abrir cada modalidade, conferir o texto e verificar a mensagem preparada no WhatsApp sem enviá-la.
3. Conferir o destino das rotas, da ligação e do Instagram, além dos horários visíveis e do JSON-LD.
4. Verificar em celular e desktop se imagens e fontes carregam e se a página cabe na largura disponível.
