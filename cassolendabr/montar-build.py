"""Monta o build do Fat Bird para o site do CassolendaBR.

Lê o HTML original do Murilo (../flying_bird_3d.html, na raiz do repositório) e grava
build/index.html com duas mudanças: (1) o servidor do modo online deixa de ser
o Supabase do Murilo e passa a vir de build/online-config.js (servidor próprio
do CassolendaBR), e sem servidor configurado o botão "Jogar online" some;
(2) cada pássaro ganha modelo próprio (passaros.js), não só outra cor.

Uso:  python cassolendabr/montar-build.py
"""
import pathlib
import sys

AQUI = pathlib.Path(__file__).resolve().parent
ORIGEM = AQUI.parent / "flying_bird_3d.html"
DESTINO = AQUI / "build" / "index.html"

html = ORIGEM.read_text(encoding="utf-8")


def trocar(antigo, novo):
    global html
    if html.count(antigo) != 1:
        sys.exit(f"ERRO: trecho não encontrado (o original mudou?): {antigo[:70]!r}")
    html = html.replace(antigo, novo)


# 1) carrega a configuração antes do script do jogo
trocar(
    '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/dist/umd/supabase.js"></script>\n',
    '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/dist/umd/supabase.js"></script>\n'
    '<script src="online-config.js"></script>\n',
)

# 2) servidor do online vem da configuração, não do projeto do Murilo
trocar(
    'const SUPA_URL = "https://gejlqapmimuooakmotsi.supabase.co";\n'
    'const SUPA_KEY = "sb_publishable_egnvMPGUaSxwIDRl5zpQUQ_5nhbaF5z";\n',
    '// [CassolendaBR] servidor próprio, definido em online-config.js\n'
    'const ONLINE_CFG = window.FB_ONLINE || {};\n'
    'const SUPA_URL = ONLINE_CFG.supabaseUrl || "";\n'
    'const SUPA_KEY = ONLINE_CFG.supabaseKey || "";\n',
)

# 3) sem servidor configurado, esconde o botão do online
trocar(
    'document.getElementById("onlineBtn").onclick = function () {',
    '// [CassolendaBR] sem servidor próprio, o modo online fica escondido\n'
    'if (!SUPA_URL || !SUPA_KEY) document.getElementById("onlineBtn").style.display = "none";\n'
    'document.getElementById("onlineBtn").onclick = function () {',
)

# 4) cada pássaro com modelo próprio (passaros.js), não só outra cor
#    pedido do criador em 29/11/2026
trocar(
    '{ id: 0, emoji: "🐤", name: "Amarelo", ',
    '{ id: 0, emoji: "🐤", name: "Pintinho", ',
)
trocar(
    '{ id: 1, emoji: "🦜", name: "Azul",     body: 0x4facfe, wing: 0x00c6fb, beak: 0xffd93d,',
    '{ id: 1, emoji: "🦜", name: "Arara-azul", body: 0x3d7fe0, wing: 0x1f5fc4, beak: 0x2b2b2b,',
)
trocar('{ id: 2, emoji: "🐦", name: "Vermelho", ', '{ id: 2, emoji: "🐦", name: "Cardeal", ')
trocar('{ id: 3, emoji: "🦚", name: "Verde",    ', '{ id: 3, emoji: "🦚", name: "Pavão", ')
trocar('{ id: 4, emoji: "🦄", name: "Roxo",     ', '{ id: 4, emoji: "🦄", name: "Unicórnio", ')
trocar(
    'const SKINS = FB.SKINS;\n',
    'const SKINS = FB.SKINS;\n' + (AQUI / "passaros.js").read_text(encoding="utf-8") + "\n",
)
trocar(
    '  shieldMesh = new THREE.Mesh(\n',
    '  // [CassolendaBR] detalhes do modelo de cada pássaro\n'
    '  enfeitarPassaro(bird, skin, function (c) { return new THREE.MeshLambertMaterial({ color: c }); }, true);\n\n'
    '  shieldMesh = new THREE.Mesh(\n',
)
trocar(
    '  const tag = makeNameTag(p.name || "?");\n',
    '  enfeitarPassaro(g, skin, mat, false);   // [CassolendaBR] mesmo modelo nos pássaros dos outros\n'
    '  const tag = makeNameTag(p.name || "?");\n',
)

if "gejlqapmimuooakmotsi" in html:
    sys.exit("ERRO: ainda sobrou referência ao servidor do Murilo")

DESTINO.write_text(html, encoding="utf-8", newline="\n")
print(f"build gravado: {DESTINO} ({DESTINO.stat().st_size} bytes)")
