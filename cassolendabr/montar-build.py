"""Monta o build do Fat Bird para o site do CassolendaBR.

Lê o HTML original do Murilo (../flying_bird_3d.html, na raiz do repositório) e grava
build/index.html com duas mudanças: (1) o servidor do modo online deixa de ser
o Supabase do Murilo e passa a vir de build/online-config.js (servidor próprio
do CassolendaBR), e sem servidor configurado o botão "Jogar online" some;
(2) cada pássaro ganha modelo próprio (passaros.js), não só outra cor;
(3) perfis salvos online (nuvem.js + supabase-perfis.sql).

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

# 5) perfis salvos online (nuvem.js + supabase-perfis.sql): mesmo nome = mesmo
#    recorde em qualquer aparelho. Pedido do criador em 29/11/2026
trocar(
    '    <input id="nameInput" type="text" maxlength="12" placeholder="Jogador" autocomplete="off">\n',
    '    <input id="nameInput" type="text" maxlength="12" placeholder="Jogador" autocomplete="off">\n'
    '    <!-- [CassolendaBR] perfil salvo online -->\n'
    '    <div id="nuvem" class="hint" style="pointer-events:auto; margin-top:8px; max-width:320px; margin-left:auto; margin-right:auto"></div>\n'
    '    <div id="codigoBox" style="display:none; margin-top:8px">\n'
    '      <input id="codigoInput" type="text" maxlength="19" placeholder="ABCD-EFGH-JKLM-NPQR" autocomplete="off"\n'
    '             style="pointer-events:auto; font-size:16px; font-weight:700; text-align:center; padding:8px 12px; width:240px;\n'
    '                    border-radius:20px; border:2px solid rgba(255,226,89,.7); outline:none; background:rgba(255,255,255,.15);\n'
    '                    color:#fff; text-transform:uppercase; letter-spacing:2px">\n'
    '      <button class="btn blue small" id="codigoBtn" style="margin-top:6px">USAR CÓDIGO</button>\n'
    '    </div>\n',
)
trocar(
    '</script>\n</body>',
    (AQUI / "nuvem.js").read_text(encoding="utf-8") + '</script>\n</body>',
)

trocar('<label for="nameInput">👤 Seu nome (salva seu recorde local)</label>',
       '<label for="nameInput">👤 Seu nome (salva seu recorde)</label>')

if "gejlqapmimuooakmotsi" in html:
    sys.exit("ERRO: ainda sobrou referência ao servidor do Murilo")

DESTINO.write_text(html, encoding="utf-8", newline="\n")
print(f"build gravado: {DESTINO} ({DESTINO.stat().st_size} bytes)")
