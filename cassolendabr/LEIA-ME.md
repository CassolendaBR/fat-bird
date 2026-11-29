# Fat Bird no site do CassolendaBR

O **Fat Bird** (na tela, *Flying Bird 3D — Flap And Fly*) é um jogo de **Murilo Carvalho**. Este é um fork do repositório original, [MuriloCarvalhoo/fat-bird](https://github.com/MuriloCarvalhoo/fat-bird), mantido pelo CassolendaBR para pôr o jogo no site do canal, com autorização do autor.

O jogo original fica intacto na raiz (`flying_bird_3d.html`). Esta pasta guarda só a versão do site.

## O que muda na versão do site

O modo online roda num servidor Supabase **próprio do CassolendaBR**, separado do servidor do autor. São três trechos do HTML, marcados com `[CassolendaBR]`:

1. O jogo carrega `online-config.js` antes do script principal.
2. O endereço e a chave do Supabase saem do código e vêm desse arquivo.
3. Se o arquivo estiver vazio, o botão "Jogar online" some e só o modo solo fica disponível.

Desde 29/11/2026, **cada pássaro tem modelo próprio**, não só outra cor. O código fica em `passaros.js` e entra no build pelo script:

| Ícone | Nome | Detalhe do modelo |
|---|---|---|
| 🐤 | Pintinho | penugem no alto da cabeça |
| 🦜 | Arara-azul | bico escuro e curvo, anel amarelo nos olhos, rabo comprido |
| 🐦 | Cardeal | topete alto e máscara preta em volta do bico |
| 🦚 | Pavão | coroa de três penas e leque de cauda aberto |
| 🦄 | Unicórnio | chifre dourado, crina e rabo de arco-íris |

Nos menus, os nomes mudaram de Amarelo/Azul/Vermelho/Verde/Roxo para os acima. Os pontos de desbloqueio são os mesmos (0, 10, 25, 50 e 100). Os detalhes são só visuais, e a colisão continua igual. No modo online, os pássaros dos outros jogadores também aparecem com o modelo.

Desde 29/11/2026, os **perfis ficam salvos online**, no mesmo Supabase (`nuvem.js` no jogo e `supabase-perfis.sql` no banco):

- **Mesmo nome, mesmo progresso:** recorde, moedas e pássaros liberados valem em qualquer aparelho.
- **Dono do nome:** quem salva um nome primeiro vira o dono. O jogo cria um **código secreto** de 16 caracteres para aquele nome e guarda no aparelho. No menu, o link "ver meu código" mostra esse código. Em outro aparelho, quem tenta usar o nome vê "🔒 já tem dono" e precisa digitar o código.
- **Ranking:** o menu mostra o **ranking geral** (os 5 maiores recordes). Sem conexão, volta para o ranking local, e o progresso fica salvo só no aparelho.
- **Banco:** a tabela `fb_perfis` tem RLS ligado e nenhuma política, então ninguém a lê direto pela API. O acesso é só pelas funções `fb_carregar`, `fb_salvar` e `fb_ranking`, que conferem o código; no banco fica só o hash dele. O recorde e as moedas nunca diminuem. O nome padrão "Jogador" não é salvo.
- **Limite conhecido:** como o jogo roda no navegador, alguém com conhecimento técnico consegue mandar um recorde falso para o próprio nome. Ele não consegue mexer no nome de outra pessoa. Para um jogo de fã, é aceitável. Se acontecer, apague a linha no painel do Supabase (Table Editor > fb_perfis).

O resto do jogo é o original.

## Arquivos

- `build/index.html`: o jogo para o site, gerado pelo script.
- `build/online-config.js`: a URL do projeto Supabase e a **publishable key**. Nunca colocar a secret key aqui, porque o arquivo é público. O projeto é o `fat-bird-online`, da organização CassolendaBR no Supabase, na região São Paulo.
- `passaros.js`: os modelos dos 5 pássaros (função `enfeitarPassaro`).
- `nuvem.js`: o salvamento online dos perfis e o ranking geral.
- `supabase-perfis.sql`: a tabela e as funções do banco. Já foi rodado no projeto em 29/11/2026; pode rodar de novo sem perder dados.
- `montar-build.py`: gera o `build/index.html` a partir do `flying_bird_3d.html` da raiz. Para com erro se o original mudar e as trocas não se encaixarem mais.

## Como atualizar quando o autor mudar o jogo

1. Trazer as mudanças do repositório do Murilo (botão **Sync fork** no GitHub ou `git pull` do upstream).
2. Ler o que mudou no `flying_bird_3d.html`.
3. Rodar `python cassolendabr/montar-build.py`.
4. Testar por HTTP local: `python -m http.server --directory cassolendabr/build`.

## Como roda

- É uma página estática: só o `index.html`, o `online-config.js` e duas bibliotecas de CDN, o Three.js r128 e o supabase-js 2.58.0. Não precisa de servidor próprio.
- Precisa ser aberto por HTTP. Aberto direto do arquivo (`file://`), pode não funcionar.
- No celular, joga-se melhor deitado. Em telas baixas, o menu fica cortado.

## Créditos

Jogo, código e arte de **Murilo Carvalho**. O repositório original não tem licença declarada: os direitos são do autor, e o uso no site do CassolendaBR foi autorizado por ele.
