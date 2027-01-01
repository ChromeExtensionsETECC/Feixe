const test = require("node:test");
const assert = require("node:assert/strict");
const { para, casa } = require("../extensao/nucleo/destino.js");
const P = "ferramentas/os-rapido/popup.html", M = "ferramentas/mk-atalhos/popup.html", S = "ferramentas/sip-booster/options.html";

for (const [url, ligadas, esperado] of [
  ["https://sac.eteccnet.com.br/mk/x", ["os-rapido", "mk-atalhos"], P],
  ["https://sac.eteccnet.com.br/mk/x", ["mk-atalhos"], M],
  ["https://autoisp.eteccnet.com.br/", ["os-rapido"], P],
  ["https://service-desk-atualizado.vercel.app/", ["os-rapido"], P],
  ["https://etecc-os.vercel.app/", ["os-rapido"], P],
  ["https://eteccnet.native-infinity.com.br/a", ["os-rapido", "sip-booster"], S],
  ["https://eteccnet.native-infinity.com.br/a", ["os-rapido"], null],
  ["https://www.huggy.app/a", ["os-rapido", "huggy-ui"], null],
  ["https://exemplo.com/", ["os-rapido"], null],
  [undefined, ["os-rapido"], null],
  ["https://sac.eteccnet.com.br/mk/x", [], null],
]) test(`ícone em ${url} com [${ligadas}]`, () => assert.equal(para(url, ligadas), esperado));

test("casa aceita subdomínio e domínio puro, e recusa domínio parecido", () => {
  assert.ok(casa("https://huggy.app/x", ["https://*.huggy.app/*"]));
  assert.ok(casa("https://www.huggy.app/x", ["https://*.huggy.app/*"]));
  assert.ok(!casa("https://nao-huggy.app/x", ["https://*.huggy.app/*"]));
  assert.ok(!casa("http://huggy.app/x", ["https://*.huggy.app/*"]));
});
test("casa confere o caminho em qualquer IP", () => {
  assert.ok(casa("http://192.168.3.1/html/index.html#/home", ["*://*/html/index.html*"]));
  assert.ok(!casa("http://192.168.3.1/outra", ["*://*/html/index.html*"]));
  assert.ok(!casa("chrome://extensions/", ["*://*/*"]));
});
