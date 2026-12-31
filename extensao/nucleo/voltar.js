// Barra "Ferramentas" no topo das telas de cada ferramenta e animação das chaves (ver telas.css).
// Fica fora das janelas avulsas de O.S. (?aba=).
(() => {
  "use strict";
  const raiz = document.documentElement;
  for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => raiz.classList.add("pronta"), { once: true, capture: true });
  addEventListener("change", (e) => { if (e.target.type === "checkbox") e.target.classList.toggle("acendeu", e.target.checked); });

  if (new URLSearchParams(location.search).has("aba")) return;
  // getCurrent só responde quando a tela está em aba própria, não no ícone.
  chrome.tabs.getCurrent().then((aba) => raiz.classList.toggle("em-aba", !!aba));
  const a = document.createElement("a");
  a.id = "feixe-voltar";
  a.href = "/nucleo/menu.html?lista=1";
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Ferramentas';
  document.body.prepend(a);
  // Quem usa o ícone no MK cai direto na ferramenta e não vê o rodapé do menu: o aviso aparece aqui também.
  chrome.action.getBadgeText({}).then((selo) => { if (selo) a.append(Object.assign(document.createElement("span"), { textContent: "Há versão nova disponível" })); });
})();
