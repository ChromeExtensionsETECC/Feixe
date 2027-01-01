// As ferramentas nasceram como extensões separadas. Aqui: o que muda por dividirem a mesma extensão.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const EXT = path.join(__dirname, "..", "extensao"), F = path.join(EXT, "ferramentas");
const { FERRAMENTAS } = require("../extensao/nucleo/catalogo.js");
const ler = (a) => fs.readFileSync(path.join(F, a), "utf8");
const arquivos = fs.readdirSync(F, { recursive: true }).map((a) => a.replaceAll("\\", "/")).filter((a) => /\.(js|css|html)$/.test(a));

function ponteDoMK() {
  const enviados = [], ouvintes = [];
  const window = { addEventListener() {}, postMessage: (m) => enviados.push(m) };
  const chrome = { storage: { local: { get: (d, f) => f(d), set() {} }, onChanged: { addListener: (f) => ouvintes.push(f) } } };
  vm.runInNewContext(ler("mk-atalhos/bridge.js"), { window, chrome });
  enviados.length = 0;
  return { enviados, mudar: (c, area) => ouvintes.forEach((f) => f(c, area)) };
}
test("MK Atalhos ignora o que outra ferramenta grava", () => {
  const p = ponteDoMK();
  p.mudar({ native: {} }, "local");
  p.mudar({ cor: {} }, "sync");
  assert.equal(p.enviados.length, 0);
});
test("MK Atalhos reage à própria opção", () => {
  const p = ponteDoMK();
  p.mudar({ cor: {} }, "local");
  assert.equal(p.enviados.length, 1);
});

test("SIP sem alerta devolve o selo geral à aba", () => {
  const selos = [], cores = []; let ouvir;
  const evento = { addListener: (f) => { ouvir ||= f; } };
  vm.runInNewContext(ler("sip-booster/background.js"), { chrome: {
    runtime: { onMessage: evento }, notifications: { onClicked: { addListener() {} } },
    action: { setBadgeText: (o) => selos.push(o), setBadgeBackgroundColor: (o) => cores.push(o) },
  } });
  ouvir({ type: "badge", text: "" }, { tab: { id: 7 } });
  ouvir({ type: "badge", text: "!", color: "#c62828" }, { tab: { id: 7 } });
  assert.deepEqual(selos.map((s) => s.text), [null, "!"]);
  assert.deepEqual(cores.map((c) => c.color), ["#c62828"]);
});

test("ouvintes do SIP só aceitam a área sync", () => {
  for (const a of ["content.js", "pip.js"]) {
    const trecho = ler("sip-booster/" + a).split("storage.onChanged.addListener(")[1].slice(0, 160);
    assert.match(trecho, /area === "sync"/, a);
  }
});

test("a versão mostrada em cada ferramenta é a do catálogo", () => {
  const onde = { "huggy-ui": ["login.js"], "sip-booster": ["login.js", "options.js"], "os-rapido": ["popup.js"], "topchannel": ["login.js"] };
  for (const [id, lista] of Object.entries(onde)) for (const a of lista) {
    const achou = ler(`${id}/${a}`).match(/VERSAO_FERRAMENTA = ["']([\d.]+)["']/);
    assert.equal(achou && achou[1], FERRAMENTAS.find((f) => f.id === id).versao, `${id}/${a}`);
  }
});
test("nenhuma ferramenta usa a versão da Feixe como sua nem procura atualização própria", () => {
  for (const a of arquivos) assert.doesNotMatch(ler(a), /getManifest|raw\.githubusercontent|abrirAtualizar|atualizar\.html/, a);
});

test("todo caminho interno citado existe", () => {
  const existe = (base, c, onde) => assert.ok(fs.existsSync(path.join(base, c.split(/[?#]/)[0])), `${onde} → ${c}`);
  for (const a of arquivos) {
    const t = ler(a), pasta = path.join(F, path.dirname(a));
    for (const m of t.matchAll(/getURL\("([^"]+)"/g)) existe(EXT, m[1], a);
    for (const m of t.matchAll(/__MSG_@@extension_id__\/([^')]+)/g)) existe(EXT, m[1], a);
    if (a.endsWith(".html")) for (const m of t.matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"]+)"/g)) existe(m[1].startsWith("/") ? EXT : pasta, m[1], a);
  }
});
test("toda tela de opções tem o caminho de volta para as ferramentas", () => {
  for (const f of FERRAMENTAS.filter((f) => f.config)) assert.match(fs.readFileSync(path.join(EXT, f.config), "utf8"), /src="\/nucleo\/voltar\.js"/, f.id);
});
