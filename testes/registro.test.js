const test = require("node:test");
const assert = require("node:assert/strict");
const chromeFalso = require("./apoio/chrome-falso.js");
const { FERRAMENTAS } = require("../extensao/nucleo/catalogo.js");
const Registro = require("../extensao/nucleo/registro.js");

const idsDe = (...nomes) => FERRAMENTAS.filter((f) => nomes.includes(f.id)).flatMap((f) => f.scripts.map((s) => s.id)).sort();
const montar = (op) => { const c = chromeFalso(op); return { c, r: Registro.criar(c, FERRAMENTAS) }; };
const ligadas = (...ids) => ({ "etecc:ligadas": Object.fromEntries(ids.map((i) => [i, true])) });

test("nada ligado: nada registrado", async () => {
  const { c, r } = montar();
  await r.aplicar();
  assert.deepEqual(c.ids(), []);
  assert.deepEqual(await r.estado(), { ligadas: {}, erros: {} });
});

test("ligar registra só os scripts daquela ferramenta", async () => {
  const { c, r } = montar();
  await r.definir("mk-atalhos", true);
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("mk-atalhos"));
  const pagina = c.registrados.get("mk-atalhos-pagina");
  assert.equal(pagina.world, "MAIN");
  assert.equal(pagina.allFrames, true);
});

test("desligar remove só os daquela ferramenta e mantém as configurações dela", async () => {
  const { c, r } = montar({ storage: { ...ligadas("mk-atalhos", "huggy-ui"), cor: "#ff8800" } });
  await r.aplicar();
  await r.definir("mk-atalhos", false);
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("huggy-ui"));
  assert.equal(c.dados.cor, "#ff8800");
});

test("o que já está registrado é atualizado, sem remover antes", async () => {
  const { c, r } = montar({ storage: ligadas("mk-atalhos") });
  await r.aplicar();
  c.chamadas.length = 0;
  await r.aplicar();
  assert.deepEqual(c.chamadas, ["atualizar"]);
});

test("depois de atualizar a extensão, refaz os registros sem mudar as escolhas", async () => {
  const { c, r } = montar({ storage: ligadas("sip-booster") });
  await r.aplicar();
  c.registrados.clear();
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("sip-booster"));
  assert.deepEqual((await r.estado()).ligadas, { "sip-booster": true });
});

test("script que saiu do catálogo é removido", async () => {
  const { c, r } = montar({ storage: ligadas("mk-atalhos") });
  c.registrados.set("mk-atalhos-antigo", { id: "mk-atalhos-antigo" });
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("mk-atalhos"));
});

test("falha em uma ferramenta não impede as outras, e o erro some quando ela volta", async () => {
  let quebrada = true;
  const { c, r } = montar({ storage: ligadas("huggy-ui", "mk-atalhos"), falha: (s) => quebrada && s.id.startsWith("huggy-ui") });
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("mk-atalhos"));
  assert.deepEqual((await r.estado()).erros, { "huggy-ui": "arquivo não carregou" });
  quebrada = false;
  await r.aplicar();
  assert.deepEqual((await r.estado()).erros, {});
  assert.deepEqual(c.ids(), idsDe("huggy-ui", "mk-atalhos"));
});

test("ligar e desligar em seguida termina desligado", async () => {
  const { c, r } = montar();
  await Promise.all([r.definir("mk-atalhos", true), r.aplicar(), r.definir("mk-atalhos", false), r.aplicar()]);
  assert.deepEqual(c.ids(), []);
});

test("ligar duas ferramentas ao mesmo tempo mantém as duas", async () => {
  const { r } = montar();
  await Promise.all([r.definir("mk-atalhos", true), r.definir("huggy-ui", true)]);
  assert.deepEqual((await r.estado()).ligadas, { "mk-atalhos": true, "huggy-ui": true });
});

test("ferramenta com acesso extra só registra com a permissão concedida", async () => {
  const { c, r } = montar({ permitidos: ["http://*/*"] });
  await r.definir("huawei", true);
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("huawei"));
});

test("permissão retirada desliga a ferramenta", async () => {
  const { c, r } = montar({ storage: ligadas("huawei", "mk-atalhos"), permitidos: ["http://*/*"] });
  await r.aplicar();
  c.acesso.clear();
  await r.aplicar();
  assert.deepEqual(c.ids(), idsDe("mk-atalhos"));
  assert.equal((await r.estado()).ligadas.huawei, false);
});
