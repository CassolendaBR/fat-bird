# Fat Bird no site do CassolendaBR

O **Fat Bird** (na tela, *Flying Bird 3D — Flap And Fly*) é um jogo de **Murilo Carvalho**. Este é um fork do repositório original, [MuriloCarvalhoo/fat-bird](https://github.com/MuriloCarvalhoo/fat-bird), mantido pelo CassolendaBR para pôr o jogo no site do canal, com autorização do autor.

O jogo original fica intacto na raiz (`flying_bird_3d.html`). Esta pasta guarda só a versão do site.

## O que muda na versão do site

O modo online roda num servidor Supabase **próprio do CassolendaBR**, separado do servidor do autor. São três trechos do HTML, marcados com `[CassolendaBR]`:

1. O jogo carrega `online-config.js` antes do script principal.
2. O endereço e a chave do Supabase saem do código e vêm desse arquivo.
3. Se o arquivo estiver vazio, o botão "Jogar online" some e só o modo solo fica disponível.

O resto do jogo é o original.

## Arquivos

- `build/index.html`: o jogo para o site, gerado pelo script.
- `build/online-config.js`: a URL do projeto Supabase e a **publishable key**. Nunca colocar a secret key aqui, porque o arquivo é público. O projeto é o `fat-bird-online`, da organização CassolendaBR no Supabase, na região São Paulo.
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
