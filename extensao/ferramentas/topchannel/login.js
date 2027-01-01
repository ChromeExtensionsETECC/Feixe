// Tela de login do TopChannel: novidades ao lado, Enter envia, "Mostrar" na senha, aviso de Caps Lock e cursor já no e-mail.
// Nunca lê, guarda nem envia o que é digitado.
(() => {
  "use strict";

  const VERSAO_FERRAMENTA = "1.0.0"; // igual à do catálogo (nucleo/catalogo.js)

  const criar = (tag, texto) => {
    const e = document.createElement(tag);
    if (texto) e.textContent = texto;
    return e;
  };

  // Metade esquerda: o logo que a própria página carrega e as novidades de changelog.js.
  function montarLado(form) {
    const tela = form.closest("#root > div");
    const logo = tela && tela.querySelector('img[alt="Sistema"]');
    if (!tela || tela.querySelector(":scope > .feixe-lado")) return;
    const lado = criar("aside");
    lado.className = "feixe-lado";
    if (logo) {
      const grande = criar("img");
      grande.src = logo.getAttribute("src") || "";
      grande.alt = "";
      lado.append(grande);
    }
    const novidades = criar("section");
    novidades.className = "feixe-novidades";
    novidades.append(criar("h2", "Novidades"));
    for (const v of globalThis.TC_CHANGELOG || []) {
      const titulo = criar("h3", "Versão " + v.version + (v.version === VERSAO_FERRAMENTA ? " (instalada)" : ""));
      titulo.append(criar("span", v.date));
      const lista = criar("ul");
      for (const item of v.items) lista.append(criar("li", item));
      novidades.append(titulo, lista);
    }
    lado.append(novidades);
    tela.append(lado);
  }

  function preparar() {
    const form = document.getElementById("formLogin");
    if (!form || form.dataset.feixe) return;
    const senha = form.querySelector('input[type="password"]');
    const entrar = form.querySelector("button.MuiButton-root");
    if (!senha || !entrar) return;
    form.dataset.feixe = "1";
    montarLado(form);

    // O site não envia o formulário com Enter.
    form.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.repeat || e.isComposing || e.target.tagName !== "INPUT") return;
      e.preventDefault();
      entrar.click();
    });

    const ver = document.createElement("button");
    ver.type = "button";
    ver.className = "feixe-ver";
    ver.textContent = "Mostrar";
    ver.setAttribute("aria-label", "Mostrar a senha");
    ver.addEventListener("click", () => {
      const mostrar = senha.type === "password";
      senha.type = mostrar ? "text" : "password";
      ver.textContent = mostrar ? "Ocultar" : "Mostrar";
      ver.setAttribute("aria-label", mostrar ? "Ocultar a senha" : "Mostrar a senha");
    });
    senha.parentElement.append(ver);

    const caps = document.createElement("p");
    caps.className = "feixe-caps";
    caps.setAttribute("role", "status");
    caps.textContent = "Caps Lock está ligado.";
    caps.hidden = true;
    senha.closest(".MuiTextField-root").after(caps);
    const conferirCaps = (e) => { if (e.getModifierState) caps.hidden = !e.getModifierState("CapsLock"); };
    for (const tipo of ["keydown", "keyup", "mousedown"]) senha.addEventListener(tipo, conferirCaps);
    senha.addEventListener("blur", () => { caps.hidden = true; });

    if (document.activeElement === document.body) form.querySelector("input").focus();
  }

  // O site é montado depois pelo próprio TopChannel, e o login volta ao sair da conta.
  new MutationObserver(preparar).observe(document.documentElement, { childList: true, subtree: true });
  preparar();
})();
