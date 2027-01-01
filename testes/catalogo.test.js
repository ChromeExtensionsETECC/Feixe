const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const EXT = path.join(__dirname, "..", "extensao");
const { FERRAMENTAS } = require("../extensao/nucleo/catalogo.js");
const manifest = JSON.parse(fs.readFileSync(path.join(EXT, "manifest.json"), "utf8"));

test("seis ferramentas, na ordem do menu", () =>
  assert.deepEqual(FERRAMENTAS.map((f) => f.id), ["os-rapido", "mk-atalhos", "huggy-ui", "sip-booster", "huawei", "topchannel"]));

test("todo arquivo citado existe", () => {
  for (const f of FERRAMENTAS) {
    for (const s of f.scripts) for (const a of [...s.js, ...(s.css || [])]) assert.ok(fs.existsSync(path.join(EXT, a)), a);
    if (f.config) assert.ok(fs.existsSync(path.join(EXT, f.config)), f.config);
  }
  for (const a of [manifest.background.service_worker, ...Object.values(manifest.icons), ...manifest.web_accessible_resources[0].resources])
    assert.ok(fs.existsSync(path.join(EXT, a)), a);
});

test("ids de script são únicos e começam com o id da ferramenta", () => {
  const ids = FERRAMENTAS.flatMap((f) => f.scripts.map((s) => { assert.ok(s.id.startsWith(f.id + "-"), s.id); return s.id; }));
  assert.equal(new Set(ids).size, ids.length);
});

test("sites reúne os endereços dos scripts, sem repetição", () => {
  for (const f of FERRAMENTAS) assert.deepEqual([...f.sites].sort(), [...new Set(f.scripts.flatMap((s) => s.matches))].sort());
});

test("todo site, menos o da Huawei, está em host_permissions", () => {
  for (const f of FERRAMENTAS.filter((f) => !f.acessoExtra)) for (const m of f.sites) assert.ok(manifest.host_permissions.includes(m), m);
});

test("acesso a todos os sites é só opcional", () => {
  assert.deepEqual(manifest.optional_host_permissions, ["http://*/*"]);
  // Devolver um acesso extra tira do navegador tudo o que ele cobre. Se cobrisse um site fixo, desligar a Huawei derrubaria as outras.
  assert.ok(manifest.host_permissions.every((h) => h.startsWith("https://")));
  for (const f of FERRAMENTAS) assert.deepEqual(f.acessoExtra || ["http://*/*"], ["http://*/*"]);
  assert.equal(manifest.content_scripts, undefined);
});

test("permissões são exatamente as aprovadas", () => {
  assert.deepEqual([...manifest.permissions].sort(), ["activeTab", "alarms", "clipboardWrite", "notifications", "scripting", "storage"]);
  assert.equal(manifest.minimum_chrome_version, "116");
});
