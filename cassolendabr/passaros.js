// [CassolendaBR] cada pássaro tem um modelo próprio, não só outra cor.
// Entra no build pelo montar-build.py, logo depois de "const SKINS = FB.SKINS;".
// Só muda o visual: a colisão continua sendo o raio do pássaro (CFG.birdRadius).
// O pássaro olha para +x. O corpo fica em (0,0), a cabeça em (0.75, 0.45),
// os olhos em (1.0, 0.6, ±0.42), o bico aponta +x a partir de (1.45, 0.45)
// e o rabo fica em (-1.1, 0.2).
function enfeitarPassaro(g, skin, mat, sombra) {
  function peca(geo, cor, x, y, z, rz, escala) {
    const m = new THREE.Mesh(geo, mat(cor));
    m.position.set(x, y, z);
    m.rotation.z = rz || 0;
    if (escala) m.scale.set(escala[0], escala[1], escala[2]);
    m.castShadow = !!sombra;
    g.add(m);
    return m;
  }

  if (skin.id === 0) {
    // Pintinho: dois fiapos de penugem no alto da cabeça
    peca(new THREE.ConeGeometry(0.08, 0.38, 6), skin.wing, 0.68, 1.1, 0, 0.35);
    peca(new THREE.ConeGeometry(0.07, 0.3, 6), skin.wing, 0.82, 1.06, 0, -0.2);

  } else if (skin.id === 1) {
    // Arara-azul: bico escuro e curvo, anel amarelo nos olhos, rabo comprido
    peca(new THREE.ConeGeometry(0.11, 0.32, 8), skin.beak, 1.66, 0.3, 0, Math.PI);       // gancho do bico
    [-1, 1].forEach(function (s) {
      peca(new THREE.TorusGeometry(0.2, 0.05, 6, 14), 0xffd93d, 1.0, 0.6, s * 0.47, 0);  // anel do olho
    });
    peca(new THREE.BoxGeometry(1.9, 0.1, 0.3), skin.wing, -1.95, -0.05, 0.08, 0.22);
    peca(new THREE.BoxGeometry(1.6, 0.1, 0.26), skin.body, -1.8, 0.05, -0.08, 0.12);

  } else if (skin.id === 2) {
    // Cardeal: topete alto e pontudo, inclinado para trás, e máscara preta em volta do bico
    peca(new THREE.ConeGeometry(0.3, 1.05, 6), skin.body, 0.42, 1.22, 0, 1.0);
    peca(new THREE.ConeGeometry(0.22, 0.7, 6), skin.body, 0.7, 1.12, 0, 0.75);
    peca(new THREE.SphereGeometry(0.28, 10, 8), 0x1a1a1a, 1.27, 0.4, 0, 0, [0.6, 0.95, 1.5]);

  } else if (skin.id === 3) {
    // Pavão: coroa de três penas e o leque de cauda aberto
    [0.55, 0.7, 0.85].forEach(function (x, i) {
      peca(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 5), skin.wing, x, 1.17, 0, (1 - i) * 0.25);
      peca(new THREE.SphereGeometry(0.075, 8, 6), 0x1e6fd9, x - (1 - i) * 0.1, 1.38, 0);
    });
    const px = -0.75, py = 0.25, pz = -0.35, L = 2.0;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.6 + (i - 4) * 0.21;
      const dx = Math.cos(a), dy = Math.sin(a);
      peca(new THREE.BoxGeometry(0.05, L, 0.04), skin.wing,
           px + dx * L / 2, py + dy * L / 2, pz, a - Math.PI / 2);                       // haste
      peca(new THREE.SphereGeometry(0.42, 10, 8), skin.body,
           px + dx * (L - 0.3), py + dy * (L - 0.3), pz - 0.02, a - Math.PI / 2, [0.62, 1, 0.12]); // pena
      peca(new THREE.SphereGeometry(0.2, 10, 8), 0xffc93c,
           px + dx * (L - 0.22), py + dy * (L - 0.22), pz + 0.04, 0, [1, 1, 0.2]);        // anel dourado
      peca(new THREE.SphereGeometry(0.12, 10, 8), 0x1e4fd9,
           px + dx * (L - 0.22), py + dy * (L - 0.22), pz + 0.08, 0, [1, 1, 0.2]);        // "olho" azul
    }

  } else if (skin.id === 4) {
    // Unicórnio: chifre dourado e crina de arco-íris
    peca(new THREE.ConeGeometry(0.12, 0.8, 8), 0xfff1a8, 1.0, 1.2, 0, -0.55);
    [0xff6b6b, 0xffb020, 0xffe259, 0x43e97b, 0x4facfe].forEach(function (cor, i) {
      peca(new THREE.SphereGeometry(0.21, 10, 8), cor, 0.52 - i * 0.2, 1.08 - i * 0.1, 0.12);
    });
    [0xff6b6b, 0xffe259, 0x4facfe].forEach(function (cor, i) {
      peca(new THREE.ConeGeometry(0.12, 0.9, 6), cor, -1.45, 0.4 - i * 0.22, 0, Math.PI / 2 + 0.15 - i * 0.15);
    });
  }
}
