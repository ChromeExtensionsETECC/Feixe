const test = require("node:test");
const assert = require("node:assert/strict");
const { Origem } = require("../extensao/nucleo/atualizador.js");
const chromeFalso = require("./apoio/chrome-falso.js");
const manifest = require("../extensao/manifest.json");
const github = (version, status = 200) => async () => new Response(JSON.stringify({ version }), { status });

test("só baixa do repositório da Feixe, com acesso já previsto no manifest", () => {
  for (const u of [Origem.MANIFEST, Origem.ZIP]) assert.ok(u.startsWith("https://raw.githubusercontent.com/ChromeExtensionsETECC/Feixe/main/"), u);
  assert.ok(manifest.host_permissions.includes("https://raw.githubusercontent.com/ChromeExtensionsETECC/*"));
});

test("conferir guarda a versão publicada e quando conferiu", async () => {
  const c = chromeFalso();
  await Origem.conferir(c, github("1.0.1"));
  assert.equal(c.dados["etecc:versao"].nova, "1.0.1");
  assert.ok(Math.abs(Date.now() - c.dados["etecc:versao"].conferidaEm) < 5000);
});

test("sem internet, sem acesso ou com resposta estranha: erro, e o último resultado fica", async () => {
  const antes = { nova: "1.0.1", conferidaEm: 1 };
  for (const f of [async () => { throw new TypeError("Failed to fetch"); }, github("1.0.2", 404), github("<b>x</b>"), github(undefined)]) {
    const c = chromeFalso({ storage: { "etecc:versao": antes } });
    await assert.rejects(Origem.conferir(c, f));
    assert.deepEqual(c.dados["etecc:versao"], antes);
  }
});

test("há versão nova só quando a publicada é maior que a instalada", () => {
  assert.equal(Origem.nova({ nova: "1.0.1" }, "1.0.0"), "1.0.1");
  assert.equal(Origem.nova({ nova: "1.0.1" }, "1.0.1"), null); // acabou de atualizar
  assert.equal(Origem.nova(undefined, "1.0.0"), null);
});
