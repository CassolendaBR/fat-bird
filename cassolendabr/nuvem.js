// [CassolendaBR] perfis salvos online (Supabase, ver supabase-perfis.sql).
// Mesmo nome = mesmo recorde, moedas e pássaros em qualquer aparelho.
// Quem usa um nome primeiro vira dono: cada nome tem um código secreto, guardado
// neste aparelho em localStorage "fb3d_tokens". Em outro aparelho, a pessoa
// digita o código. Sem internet ou sem servidor, o jogo segue só com o salvamento local.
// Entra no build pelo montar-build.py, no fim do script do jogo.
(function () {
  const nuvemEl = document.getElementById("nuvem");
  const codigoBox = document.getElementById("codigoBox");
  const codigoInput = document.getElementById("codigoInput");
  const codigoBtn = document.getElementById("codigoBtn");
  if (!SUPA_URL || !SUPA_KEY || !window.supabase) { nuvemEl.style.display = "none"; return; }

  function cliente() { return net.ensureClient(); }
  function chave(n) { return FB.normalizeName(n).toLowerCase(); }
  function nomePadrao() { return !String(playerName || "").trim() || chave(playerName) === "jogador"; }
  function lerTokens() {
    try { return JSON.parse(localStorage.getItem("fb3d_tokens") || "{}"); } catch (e) { return {}; }
  }
  function gravarTokens(t) { localStorage.setItem("fb3d_tokens", JSON.stringify(t)); }
  function novoToken() {
    const A = FB.ROOM_ALPHABET, b = new Uint32Array(16);
    crypto.getRandomValues(b);
    let s = "";
    for (let i = 0; i < 16; i++) s += A.charAt(b[i] % A.length);
    return s;
  }
  function tokenDoNome(criar) {
    const t = lerTokens(), k = chave(playerName);
    if (!t[k] && criar) { t[k] = novoToken(); gravarTokens(t); }
    return t[k] || null;
  }
  function esquecerToken() { const t = lerTokens(); delete t[chave(playerName)]; gravarTokens(t); }
  function formatar(t) { return (t.match(/.{1,4}/g) || []).join("-"); }

  let ocupado = false;     // o nome digitado é de outra pessoa
  let versao = 0;          // descarta respostas de nomes antigos
  let mostrandoCodigo = false;

  function status(html) { nuvemEl.innerHTML = html; }
  function link(id, texto) { return '<a href="#" id="' + id + '" style="color:#ffe259">' + texto + "</a>"; }

  function mostrarSeu() {
    ocupado = false;
    codigoBox.style.display = "none";
    status("☁️ Recorde salvo online · " + link("verCodigo", mostrandoCodigo ? "esconder código" : "ver meu código") +
      (mostrandoCodigo
        ? '<br>Seu código: <b style="letter-spacing:2px">' + formatar(tokenDoNome(false) || "") +
          "</b><br>Guarde: com ele você usa este nome em outro aparelho."
        : ""));
    const v = document.getElementById("verCodigo");
    if (v) v.onclick = function (e) { e.preventDefault(); mostrandoCodigo = !mostrandoCodigo; mostrarSeu(); };
  }
  function mostrarOcupado() {
    ocupado = true;
    status("🔒 O nome <b>" + escapeHtml(currentKey()) + "</b> já tem dono. Escolha outro ou " +
      link("usarCodigo", "use seu código") + ".");
    const u = document.getElementById("usarCodigo");
    if (u) u.onclick = function (e) { e.preventDefault(); codigoBox.style.display = "block"; codigoInput.focus(); };
  }
  function mostrarSemRede() {
    status("☁️ Sem conexão com o servidor: o recorde fica salvo só neste aparelho.");
  }

  // junta o que veio do servidor com o que está neste aparelho
  function aplicar(r) {
    const d = loadData(), k = currentKey();
    const p = d[k] || { best: 0, coins: 0, unlocked: [0], skin: 0 };
    const novoAqui = !(p.best > 0) && !(p.coins > 0);
    p.best = Math.max(p.best || 0, r.best || 0);
    p.coins = Math.max(p.coins || 0, r.coins || 0);
    p.unlocked = Array.from(new Set((p.unlocked || [0]).concat(r.unlocked || []))).sort();
    if (novoAqui && typeof r.skin === "number") p.skin = r.skin;
    d[k] = p;
    saveData(d);
    loadProfile();
    buildBird(SKINS[selectedSkin] || SKINS[0]);
    renderSkins();
    updateHUD();
  }

  function carregar() {
    const v = ++versao;
    codigoBox.style.display = "none";
    mostrandoCodigo = false;
    if (nomePadrao()) { ocupado = false; status("☁️ Digite seu nome para salvar o recorde online."); return; }
    status("☁️ Procurando seu recorde…");
    cliente().rpc("fb_carregar", { p_nome: currentKey(), p_token: tokenDoNome(false) }).then(function (res) {
      if (v !== versao) return;
      if (res.error || !res.data) { ocupado = false; mostrarSemRede(); return; }
      const r = res.data;
      if (r.status === "seu") { aplicar(r); mostrarSeu(); }
      else if (r.status === "ocupado") mostrarOcupado();
      else {
        ocupado = false;
        status("☁️ Nome livre: seu recorde vai ficar salvo online.");
        if (best > 0 || totalCoins > 0) salvar();   // já tinha progresso neste aparelho
      }
    }, function () { if (v === versao) { ocupado = false; mostrarSemRede(); } });
  }

  let timerSalvar = null;
  function agendarSalvar() { clearTimeout(timerSalvar); timerSalvar = setTimeout(salvar, 700); }
  function salvar() {
    if (ocupado || nomePadrao()) return;
    const v = versao;
    cliente().rpc("fb_salvar", {
      p_nome: currentKey(), p_token: tokenDoNome(true), p_best: best, p_coins: totalCoins,
      p_unlocked: unlocked, p_skin: selectedSkin
    }).then(function (res) {
      if (v !== versao) return;
      if (res.error || !res.data) { mostrarSemRede(); return; }
      if (res.data.status === "seu") { aplicar(res.data); mostrarSeu(); renderLeaderboard(); }
      else if (res.data.status === "ocupado") mostrarOcupado();
    }, function () { if (v === versao) mostrarSemRede(); });
  }

  // toda gravação local também vai para o servidor
  const gravarLocal = persistProfile;
  persistProfile = function () { gravarLocal(); agendarSalvar(); };

  // ranking geral do servidor; sem conexão, fica o local
  const rankingLocal = renderLeaderboard;
  let timerRanking = null;
  renderLeaderboard = function () {
    rankingLocal();
    clearTimeout(timerRanking);
    timerRanking = setTimeout(function () {
      cliente().rpc("fb_ranking", { p_n: 5 }).then(function (res) {
        if (res.error || !res.data || !res.data.length) return;
        const eu = currentKey().toLowerCase();
        leaderboardEl.innerHTML = "<h3>🏅 RANKING GERAL</h3>" + res.data.map(function (e, i) {
          return '<div class="lbRow' + (String(e.nome).toLowerCase() === eu ? " me" : "") + '">' + (i + 1) +
            ". <b>" + escapeHtml(e.nome) + "</b> — " + e.best + " pts</div>";
        }).join("");
      }, function () {});
    }, 300);
  };

  // usar o código em outro aparelho
  codigoBtn.onclick = function () {
    const c = String(codigoInput.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (c.length !== 16) { status("🔑 O código tem 16 letras e números (ex.: ABCD-EFGH-JKLM-NPQR)."); return; }
    const t = lerTokens(); t[chave(playerName)] = c; gravarTokens(t);
    const v = ++versao;
    cliente().rpc("fb_carregar", { p_nome: currentKey(), p_token: c }).then(function (res) {
      if (v !== versao) return;
      if (res.data && res.data.status === "seu") { codigoInput.value = ""; aplicar(res.data); mostrarSeu(); renderLeaderboard(); }
      else { esquecerToken(); mostrarOcupado(); codigoBox.style.display = "block"; status(nuvemEl.innerHTML + "<br>❌ Esse código não confere com este nome."); }
    }, function () { mostrarSemRede(); });
  };
  codigoInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); codigoBtn.click(); }
    e.stopPropagation();
  });

  // ao trocar o nome, procura o perfil online
  let timerNome = null;
  nameInput.addEventListener("input", function () { clearTimeout(timerNome); timerNome = setTimeout(carregar, 600); });

  carregar();
  renderLeaderboard();
})();
