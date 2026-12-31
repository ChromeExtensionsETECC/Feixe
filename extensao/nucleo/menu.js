"use strict";
const $ = (id) => document.getElementById(id);
const { FERRAMENTAS } = Catalogo;
const registro = Registro.criar(chrome, FERRAMENTAS);
const mostrarLista = new URLSearchParams(location.search).has("lista");
let urlDaAba = "";
for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => document.documentElement.classList.add("pronta"), { once: true, capture: true }); // libera as animações (telas.css)
chrome.storage.local.set({ "etecc:pendente": null }); // pedido de acesso de uma abertura anterior

function criar(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

// As linhas são criadas uma vez e só atualizadas depois, para o teclado não perder o foco.
const linhas = new Map(FERRAMENTAS.map((f) => {
  const li = criar("li"), texto = criar("div", "texto"), chave = criar("button"), erro = criar("div", "erro", "Não foi possível ligar. Avise a Supervisão.");
  const nome = criar("span", "nome", f.nome), titulo = criar("div", "titulo"), simbolo = criar("img", "simbolo");
  simbolo.src = `../icons/ferramentas/${f.id}.svg`;
  simbolo.alt = "";
  nome.id = "nome-" + f.id;
  chave.type = "button";
  chave.id = "chave-" + f.id;
  chave.setAttribute("role", "switch");
  chave.setAttribute("aria-labelledby", nome.id);
  chave.addEventListener("click", () => alternar(f, chave.getAttribute("aria-checked") !== "true"));
  titulo.append(nome);
  texto.append(titulo, criar("div", "descricao", f.descricao));
  if (f.recurso && !(f.recurso.api in window)) texto.append(criar("div", "recurso", f.recurso.aviso));
  let opcoes = null;
  if (f.config) {
    opcoes = criar("a", "opcoes", "Opções");
    opcoes.href = "/" + f.config;
    opcoes.setAttribute("aria-label", "Opções de " + f.nome);
    titulo.append(opcoes);
  }
  texto.append(erro);
  li.append(simbolo, texto, chave);
  $("lista").append(li);
  return [f.id, { li, chave, erro, opcoes }];
}));

// Uma fibra por ferramenta, como no símbolo da marca. Redesenha quando a lista muda de altura.
const fibras = $("fibras");
fibras.innerHTML = `<defs><linearGradient id="luz" gradientUnits="userSpaceOnUse" x1="0" y1="100%" x2="0" y2="0"><stop offset="0" stop-color="#c20410"/><stop offset=".5" stop-color="#f0101e"/><stop offset="1" stop-color="#ff4a55"/></linearGradient></defs>`
  + FERRAMENTAS.map((f) => `<g data-id="${f.id}"><path class="cabo"/><path class="luz" pathLength="1"/><circle r="3.4"/></g>`).join("");
function tecer() {
  const base = fibras.getBoundingClientRect(), R = 12, PONTA = 58;
  [...linhas.values()].forEach(({ li }, i) => {
    const r = li.getBoundingClientRect(), x = 16 + i * 6.5, y = r.top + r.height / 2 - base.top, g = fibras.querySelectorAll("g")[i];
    for (const p of g.querySelectorAll("path")) p.setAttribute("d", `M${x} ${base.height + 4}V${y + R}A${R} ${R} 0 0 1 ${x + R} ${y}H${PONTA}`);
    g.querySelector("circle").setAttribute("cx", PONTA);
    g.querySelector("circle").setAttribute("cy", y);
  });
}
new ResizeObserver(tecer).observe(document.querySelector("main"));

async function desenhar() {
  const { ligadas, erros } = await registro.estado();
  for (const [id, { li, chave, erro, opcoes }] of linhas) {
    li.classList.toggle("ligada", !!ligadas[id]);
    fibras.querySelector(`[data-id="${id}"]`).classList.toggle("acesa", !!ligadas[id]);
    chave.setAttribute("aria-checked", String(!!ligadas[id]));
    erro.hidden = !(ligadas[id] && erros[id]);
    if (opcoes) opcoes.style.visibility = ligadas[id] ? "" : "hidden"; // guarda o espaço: a lista não pula ao clicar
  }
}

async function alternar(f, ligar) {
  if (ligar && f.acessoExtra) {
    // Sem "await" antes do pedido: o navegador só aceita se vier direto do clique.
    chrome.storage.local.set({ "etecc:pendente": f.id });
    const aceito = await chrome.permissions.request({ origins: f.acessoExtra }).catch(() => false);
    await chrome.storage.local.set({ "etecc:pendente": null });
    if (!aceito) {
      $("aviso").textContent = `${f.nome} continua desligada: ela precisa desse acesso para abrir no roteador.`;
      return;
    }
  }
  await registro.definir(f.id, ligar);
  linhas.get(f.id).chave.classList.toggle("acendeu", ligar);
  if (!ligar && f.acessoExtra) await chrome.permissions.remove({ origins: f.acessoExtra });
  $("aviso").textContent = Destino.casa(urlDaAba, f.sites)
    ? "Aperte F5 nesta página para valer."
    : "Vale para as próximas páginas. Nas que já estão abertas, aperte F5.";
}

// Rodapé: com versão nova, o botão abre a tela de atualização; sem ela, verifica na hora.
// No Brave, o acesso a pastas vem bloqueado: o aviso fica aqui desde a instalação, para não aparecer só na primeira atualização.
const bloqueada = typeof window.showDirectoryPicker !== "function";
let novaVersao = null;
async function desenharVersao() {
  const { "etecc:versao": info } = await chrome.storage.local.get("etecc:versao");
  novaVersao = Origem.nova(info, chrome.runtime.getManifest().version);
  $("situacao").textContent = novaVersao ? `Versão ${novaVersao} disponível` : info ? `Atualizada. Verificada em ${new Date(info.conferidaEm).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}` : "Versão ainda não verificada";
  $("verificar").textContent = novaVersao ? "Atualizar" : "Verificar agora";
  document.querySelector("footer").classList.toggle("nova", !!novaVersao || bloqueada);
  if (bloqueada) {
    $("situacao").textContent = "Falta liberar a atualização";
    $("verificar").textContent = "Ver como";
  }
}
$("verificar").addEventListener("click", async () => {
  // Em aba própria: o seletor de pasta fecharia o menu.
  if (novaVersao || bloqueada) { chrome.tabs.create({ url: chrome.runtime.getURL("nucleo/atualizar.html") }); return; }
  $("verificar").disabled = true;
  $("situacao").textContent = "Verificando…";
  try {
    await Origem.conferir(chrome);
    await desenharVersao();
  } catch (e) {
    $("situacao").textContent = "Não foi possível verificar. Confira a internet.";
  }
  $("verificar").disabled = false;
});

(async () => {
  const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
  urlDaAba = (aba && aba.url) || "";
  const { ligadas } = await registro.estado();
  const destino = mostrarLista ? null : Destino.para(urlDaAba, Object.keys(ligadas).filter((id) => ligadas[id]));
  if (destino) { location.replace("/" + destino); return; }

  const manifest = chrome.runtime.getManifest();
  document.title = manifest.name;
  $("versao").textContent = "v" + manifest.version;
  // getCurrent só responde quando o menu está em aba própria, não no do ícone.
  document.body.classList.toggle("aba", !!(await chrome.tabs.getCurrent()));
  chrome.storage.onChanged.addListener((c, area) => { if (area === "local" && (c["etecc:ligadas"] || c["etecc:erros"])) desenhar(); if (area === "local" && c["etecc:versao"]) desenharVersao(); });
  await desenhar();
  await desenharVersao();
})();
