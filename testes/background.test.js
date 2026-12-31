const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const chromeFalso = require("./apoio/chrome-falso.js");
const NUCLEO = path.join(__dirname, "..", "extensao", "nucleo");

// Roda o background real, com os arquivos que ele importa, e devolve como disparar os eventos.
function ligar(op) {
  const chrome = chromeFalso(op), ouvintes = {}, abas = [], selo = {}, alarmes = [];
  const evento = (nome) => ({ addListener: (f) => (ouvintes[nome] ||= []).push(f) });
  chrome.runtime = { onInstalled: evento("instalar"), onStartup: evento("iniciar"), onMessage: evento("mensagem"), getURL: (a) => "chrome-extension://x/" + a, getManifest: () => ({ version: "1.0.0" }) };
  chrome.alarms = { create: (nome, o) => alarmes.push([nome, o]), onAlarm: evento("alarme") };
  chrome.action = { setBadgeText: async (o) => { selo.texto = o.text; }, setBadgeBackgroundColor: async (o) => { selo.cor = o.color; } };
  const fetch = op?.rede || (async () => { throw new TypeError("sem rede"); });
  chrome.storage.onChanged = evento("storage");
  chrome.permissions.onAdded = evento("permitir");
  chrome.permissions.onRemoved = evento("retirar");
  chrome.notifications = { onClicked: evento("notificacao") };
  chrome.tabs = { create: ({ url }) => abas.push(url) };
  const ctx = vm.createContext({ chrome, fetch, console, structuredClone, AbortSignal });
  ctx.self = ctx;
  ctx.importScripts = (...l) => l.forEach((a) => vm.runInContext(fs.readFileSync(path.resolve(NUCLEO, a), "utf8"), ctx));
  vm.runInContext(fs.readFileSync(path.join(NUCLEO, "background.js"), "utf8"), ctx);
  const disparar = async (nome, ...args) => { for (const f of ouvintes[nome]) f(...args); await chrome.quieto(); };
  return { chrome, abas, selo, alarmes, disparar };
}

test("primeira instalação abre a lista de ferramentas", async () => {
  const b = ligar();
  await b.disparar("instalar", { reason: "install" });
  assert.deepEqual(b.abas, ["chrome-extension://x/nucleo/menu.html?lista=1"]);
});

test("atualização refaz os registros e não abre nada", async () => {
  const b = ligar({ storage: { "etecc:ligadas": { "mk-atalhos": true } } });
  await b.disparar("instalar", { reason: "update" });
  assert.deepEqual(b.chrome.ids(), ["mk-atalhos-pagina", "mk-atalhos-ponte"]);
  assert.deepEqual(b.abas, []);
});

test("mudar a escolha no menu aplica na hora; outras gravações são ignoradas", async () => {
  const b = ligar();
  b.chrome.dados["etecc:ligadas"] = { "mk-atalhos": true };
  await b.disparar("storage", { huggy: {} }, "local");
  assert.deepEqual(b.chrome.ids(), []);
  await b.disparar("storage", { "etecc:ligadas": {} }, "local");
  assert.equal(b.chrome.ids().length, 2);
});

test("acesso concedido com o menu já fechado liga a Huawei", async () => {
  const b = ligar({ storage: { "etecc:pendente": "huawei" }, permitidos: ["http://*/*"] });
  await b.disparar("permitir", {});
  assert.equal(b.chrome.dados["etecc:ligadas"].huawei, true);
  assert.equal(b.chrome.dados["etecc:pendente"], null);
});

test("acesso concedido sem pedido pendente não liga nada", async () => {
  const b = ligar({ permitidos: ["http://*/*"] });
  await b.disparar("permitir", {});
  assert.equal(b.chrome.dados["etecc:ligadas"], undefined);
});

test("acesso retirado desliga a Huawei", async () => {
  const b = ligar({ storage: { "etecc:ligadas": { huawei: true } } });
  await b.disparar("retirar", {});
  assert.equal(b.chrome.dados["etecc:ligadas"].huawei, false);
});

const publicada = (version) => async () => new Response(JSON.stringify({ version }));
test("confere a versão ao instalar, ao abrir o navegador e a cada 6 horas", async () => {
  for (const ev of [["instalar", { reason: "update" }], ["iniciar"]]) {
    const b = ligar({ rede: publicada("1.0.1") });
    await b.disparar(...ev);
    assert.equal(b.chrome.dados["etecc:versao"].nova, "1.0.1");
    assert.equal(b.alarmes.length, 1);
    assert.equal(b.alarmes[0][1].periodInMinutes, 360);
  }
  const b = ligar({ rede: publicada("1.0.1") });
  await b.disparar("alarme", { name: "etecc:versao" });
  assert.equal(b.chrome.dados["etecc:versao"].nova, "1.0.1");
});
test("versão nova acende o selo vermelho; igual à instalada apaga", async () => {
  const b = ligar();
  b.chrome.dados["etecc:versao"] = { nova: "1.0.1", conferidaEm: 1 };
  await b.disparar("storage", { "etecc:versao": {} }, "local");
  assert.deepEqual(b.selo, { texto: "1", cor: "#e30613" });
  b.chrome.dados["etecc:versao"].nova = "1.0.0";
  await b.disparar("storage", { "etecc:versao": {} }, "local");
  assert.equal(b.selo.texto, "");
});
test("sem internet, o selo volta com o último resultado conhecido", async () => {
  const b = ligar({ storage: { "etecc:versao": { nova: "1.0.1", conferidaEm: 1 } } });
  await b.disparar("iniciar");
  assert.equal(b.selo.texto, "1");
});
test("depois de atualizar, reabre a tela com o resultado uma vez só", async () => {
  const b = ligar({ storage: { "etecc:atualizando": "1.0.0" } });
  await b.disparar("instalar", { reason: "update" });
  await b.disparar("instalar", { reason: "update" });
  assert.deepEqual(b.abas, ["chrome-extension://x/nucleo/atualizar.html?feito=1.0.0"]);
});
test("conferência que falha é repetida em 30 minutos, não em 6 horas", async () => {
  const b = ligar();
  await b.disparar("iniciar");
  assert.equal(JSON.stringify(b.alarmes.at(-1)), JSON.stringify(["etecc:versao", { delayInMinutes: 30, periodInMinutes: 360 }]));
});
