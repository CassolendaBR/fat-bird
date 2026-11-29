"""Monta o build do Fat Bird para o site do CassolendaBR.

Lê o HTML original do Murilo (../flying_bird_3d.html, na raiz do repositório) e grava
build/index.html com uma única mudança: o servidor do modo online deixa de ser
o Supabase do Murilo e passa a vir de build/online-config.js (servidor próprio
do CassolendaBR). Sem servidor configurado, o botão "Jogar online" some.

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

if "gejlqapmimuooakmotsi" in html:
    sys.exit("ERRO: ainda sobrou referência ao servidor do Murilo")

DESTINO.write_text(html, encoding="utf-8", newline="\n")
print(f"build gravado: {DESTINO} ({DESTINO.stat().st_size} bytes)")
