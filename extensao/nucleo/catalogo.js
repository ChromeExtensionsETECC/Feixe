// Lista das ferramentas: única fonte para o menu, o registro na página e os testes.
// Para incluir uma ferramenta, acrescente um item aqui e os endereços dela em host_permissions no manifest.
(function (g) {
  "use strict";
  const MK = ["https://sac.eteccnet.com.br/*"];
  const MK_ATENDIMENTOS = ["https://sac.eteccnet.com.br/mk/*"];
  const NATIVE = ["https://eteccnet.native-infinity.com.br/*"];
  const AUTOISP = ["https://autoisp.eteccnet.com.br/*"];
  const SERVICE_DESK = ["https://etecc-os.vercel.app/*", "https://service-desk-atualizado.vercel.app/*"]; // o segundo é o endereço antigo
  const TOPCHANNEL = ["https://topchannel.etecc.com.br/*"];
  const HUGGY = ["https://www.huggy.app/*", "https://*.huggy.app/*", "https://*.huggy.io/*"];

  const ferramenta = (id, dados, scripts) => {
    const pasta = (a) => `ferramentas/${id}/${a}`;
    return {
      id, config: null, abreEm: null, acessoExtra: null, recurso: null, ...dados,
      ...(dados.config ? { config: pasta(dados.config) } : {}),
      sites: [...new Set(scripts.flatMap((s) => s.matches))],
      scripts: scripts.map((s) => ({
        runAt: "document_idle", world: "ISOLATED", allFrames: false, ...s,
        id: `${id}-${s.id}`, js: s.js.map(pasta), css: (s.css || []).map(pasta),
      })),
    };
  };

  const FERRAMENTAS = [
    ferramenta("os-rapido", {
      nome: "O.S. Rápido", versao: "0.23.0", config: "popup.html",
      descricao: "Texto da O.S. e técnico da região",
      abreEm: [...MK, ...AUTOISP, ...SERVICE_DESK], // páginas em que o ícone abre direto a tela da ferramenta
    }, [
      { id: "mk-pagina", matches: MK, js: ["checklist-ui.js", "mk-os.js", "mk-main.js"], world: "MAIN" },
      { id: "mk-ponte", matches: MK, js: ["rota-lib.js", "mk-bridge.js"], runAt: "document_start" },
      { id: "autoisp", matches: AUTOISP, js: ["checklist-ui.js", "autoisp.js"] },
      { id: "huggy", matches: ["https://www.huggy.app/*", "https://huggy.app/*"], js: ["checklist-ui.js", "huggy.js"] },
      { id: "native", matches: NATIVE, js: ["checklist-ui.js", "native.js"] },
      { id: "servicedesk", matches: SERVICE_DESK, js: ["servicedesk.js"] },
    ]),
    ferramenta("mk-atalhos", {
      nome: "MK Atalhos", versao: "1.0.0", config: "popup.html",
      descricao: "Filtros na tela de atendimentos",
      abreEm: MK_ATENDIMENTOS,
    }, [
      { id: "ponte", matches: MK_ATENDIMENTOS, js: ["bridge.js"], runAt: "document_start", allFrames: true },
      { id: "pagina", matches: MK_ATENDIMENTOS, js: ["presets.js", "style.js", "content.js"], world: "MAIN", allFrames: true },
    ]),
    ferramenta("huggy-ui", {
      nome: "Huggy Modern UI", versao: "1.2.0",
      descricao: "Tema claro e escuro, e onda nos áudios",
    }, [
      { id: "tema", matches: HUGGY, js: ["theme.js"], css: ["fonts.css", "content.css", "login.css", "motion.css"], runAt: "document_start" },
      { id: "recursos", matches: HUGGY, js: ["contacts.js", "audio-wave.js", "motion.js"] },
      { id: "login", matches: ["https://*.huggy.app/*"], js: ["changelog.js", "login.js"] },
    ]),
    ferramenta("sip-booster", {
      nome: "SIP Agent Booster", versao: "0.8.1", config: "options.html",
      descricao: "Qualidade da chamada, atalhos e mini-telefone",
      abreEm: NATIVE,
      recurso: { api: "documentPictureInPicture", aviso: "Mini-telefone indisponível neste navegador" },
    }, [
      { id: "chamada", matches: NATIVE, js: ["inject.js"], runAt: "document_start", world: "MAIN", allFrames: true },
      { id: "painel", matches: NATIVE, js: ["content.js", "pip.js"], css: ["content.css"], allFrames: true },
      { id: "login", matches: NATIVE, js: ["changelog.js", "login.js"], css: ["login.css"] },
      { id: "filas", matches: NATIVE, js: ["queues.js"], css: ["queues.css"] },
      { id: "listas", matches: NATIVE, js: ["lists.js"], css: ["lists.css"] },
    ]),
    ferramenta("huawei", {
      nome: "Limpeza de roteador Huawei", versao: "0.22.0",
      descricao: "Apaga os aparelhos off-line no AX2, AX3 e WS",
      acessoExtra: ["http://*/*"], // o roteador pode estar em qualquer IP. Só http: não pode cobrir os sites fixos (https), senão devolver este acesso tira o deles também
    }, [
      { id: "aparelhos", matches: ["http://*/html/index.html*"], js: ["huawei.js"] },
    ]),
    ferramenta("topchannel", {
      nome: "TopChannel", versao: "1.0.0",
      descricao: "Visual novo, player de áudio e medidor de senha",
    }, [
      { id: "tela", matches: TOPCHANNEL, js: ["changelog.js", "login.js", "chat.js", "menus.js", "senha.js"], css: ["login.css", "painel.css", "chat.css", "dialogos.css", "lista.css", "lateral.css", "compositor.css", "transferir.css", "contato.css", "volume.css", "encerrar.css", "faturas.css", "menus.css", "senha.css", "encerrando.css", "audio.css"], runAt: "document_start" },
      { id: "audio", matches: TOPCHANNEL, js: ["audio.js"], world: "MAIN" },
    ]),
  ];

  g.Catalogo = { FERRAMENTAS };
  if (typeof module !== "undefined") module.exports = g.Catalogo;
})(globalThis);
