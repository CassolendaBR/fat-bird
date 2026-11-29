// Servidor do modo online do Fat Bird no site do CassolendaBR.
// Projeto Supabase PRÓPRIO do CassolendaBR (não o do Murilo).
// Enquanto os dois campos estiverem vazios, o botão "Jogar online" fica escondido
// e o jogo funciona só no modo solo.
//
// Para ligar: criar um projeto no Supabase e copiar daqui:
//   Project Settings > API > Project URL           -> supabaseUrl
//   Project Settings > API Keys > Publishable key   -> supabaseKey (a "publishable", NUNCA a secret)
// O jogo só usa Realtime (broadcast + presence); não precisa criar tabela.
window.FB_ONLINE = {
  supabaseUrl: "https://okfpmtgujmaxfwawmzmu.supabase.co",
  supabaseKey: "sb_publishable_0djKm1Ec63Iv633_EqMeTg_SZk3DO_Q"
};
