"use strict";
importScripts(
  "catalogo.js", "registro.js", "atualizador.js",
  "../ferramentas/os-rapido/background.js", "../ferramentas/sip-booster/background.js"
);
const registro = Registro.criar(chrome, Catalogo.FERRAMENTAS);

// Versão nova: confere ao iniciar e a cada 6 horas. O selo "1" no ícone é o aviso; sem internet, vale o último resultado.
async function pintarSelo() {
  const { "etecc:versao": info } = await chrome.storage.local.get("etecc:versao");
  const nova = Origem.nova(info, chrome.runtime.getManifest().version);
  if (nova) await chrome.action.setBadgeBackgroundColor({ color: "#e30613" });
  await chrome.action.setBadgeText({ text: nova ? "1" : "" });
}
// O computador pode abrir o navegador antes de ter rede: a falha é repetida em 30 minutos.
function conferirVersao() {
  Origem.conferir(chrome, fetch).catch(() => chrome.alarms.create("etecc:versao", { delayInMinutes: 30, periodInMinutes: 360 }));
}
function acompanharVersao() {
  chrome.alarms.create("etecc:versao", { periodInMinutes: 360 });
  pintarSelo();
  conferirVersao();
}
chrome.alarms.onAlarm.addListener(({ name }) => { if (name === "etecc:versao") conferirVersao(); });

// Ao se atualizar, a extensão recarrega e fecha a própria tela: reabre para mostrar o resultado.
async function mostrarResultado() {
  const { "etecc:atualizando": de } = await chrome.storage.local.get("etecc:atualizando");
  if (!de) return;
  await chrome.storage.local.set({ "etecc:atualizando": null });
  chrome.tabs.create({ url: chrome.runtime.getURL("nucleo/atualizar.html?feito=" + de) });
}

chrome.runtime.onInstalled.addListener(({ reason }) => {
  registro.aplicar(); // o navegador apaga os registros a cada atualização da extensão
  acompanharVersao();
  mostrarResultado();
  if (reason === "install") chrome.tabs.create({ url: chrome.runtime.getURL("nucleo/menu.html?lista=1") });
});
chrome.runtime.onStartup.addListener(() => { registro.aplicar(); acompanharVersao(); });
chrome.storage.onChanged.addListener((mudou, area) => {
  if (area === "local" && mudou["etecc:ligadas"]) registro.aplicar();
  if (area === "local" && mudou["etecc:versao"]) pintarSelo();
});

// O menu pode fechar enquanto o navegador pede o acesso: quem conclui é o background.
chrome.permissions.onAdded.addListener(async () => {
  const { "etecc:pendente": id } = await chrome.storage.local.get("etecc:pendente");
  if (!id) return;
  await chrome.storage.local.set({ "etecc:pendente": null });
  await registro.definir(id, true);
});
chrome.permissions.onRemoved.addListener(() => { registro.aplicar(); });
