// Link "Ferramentas" no topo das telas de cada ferramenta. Fica fora das janelas avulsas de O.S. (?aba=).
(() => {
  "use strict";
  if (new URLSearchParams(location.search).has("aba")) return;
  const a = document.createElement("a");
  a.id = "feixe-voltar";
  a.href = "/nucleo/menu.html?lista=1";
  a.textContent = "‹ Ferramentas";
  a.style.cssText = "display:block;padding:8px 14px;background:#0a0a0b;color:#fff;font:600 13px/1.4 'Segoe UI',system-ui,sans-serif;text-decoration:none";
  document.body.prepend(a);
  // Quem usa o ícone no MK cai direto na ferramenta e não vê o rodapé do menu: o aviso aparece aqui também.
  chrome.action.getBadgeText({}).then((selo) => { if (selo) a.textContent += " · versão nova disponível"; });
})();
