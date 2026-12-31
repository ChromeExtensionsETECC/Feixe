const test = require("node:test");
const assert = require("node:assert/strict");
const { Gravador } = require("../extensao/nucleo/atualizador.js");
const pastaFalsa = require("./apoio/pasta-falsa.js");
const manifest = (version, name = "Feixe") => JSON.stringify({ name, version });
const ANTIGOS = { "manifest.json": manifest("1.0.0"), "nucleo/a.js": "a velho", "nucleo/b.js": "b velho" };
const NOVOS = [["manifest.json", manifest("1.0.1")], ["nucleo/a.js", "a novo"], ["nucleo/b.js", "b novo"], ["c.js", "c novo"]].map(([name, t]) => ({ name, data: new TextEncoder().encode(t) }));
const gravar = (p, op = {}) => Gravador.gravar({ pasta: p.raiz, arquivos: NOVOS, versao: "1.0.1", nome: "Feixe", lerInstalado: async (c) => p.arquivos.get(c), aoProgresso() {}, ...op });

test("grava tudo, com o manifest.json por último, e informa o progresso", async () => {
  const p = pastaFalsa(ANTIGOS), progresso = [];
  await gravar(p, { aoProgresso: (v) => progresso.push(v) });
  assert.equal(p.gravados.at(-1), "manifest.json");
  assert.equal(p.arquivos.get("nucleo/b.js"), "b novo");
  assert.equal(p.arquivos.get("manifest.json"), manifest("1.0.1"));
  assert.equal(progresso.at(-1), 1);
  assert.deepEqual(progresso, [...progresso].sort((a, b) => a - b));
});

test("falha ao preparar: nenhum arquivo instalado muda e o erro pede para tentar de novo", async () => {
  let n = 0;
  const p = pastaFalsa(ANTIGOS, (acao) => { if (acao === "abrir" && ++n === 3) throw new Error("disco cheio"); });
  await assert.rejects(gravar(p), /de novo/);
  for (const [c, t] of Object.entries(ANTIGOS)) assert.equal(p.arquivos.get(c), t, c);
});

test("falha ao concluir: manifest antigo intacto, e a segunda tentativa termina", async () => {
  let falhar = true;
  const p = pastaFalsa(ANTIGOS, (acao, c) => { if (falhar && acao === "fechar" && c === "nucleo/b.js") throw new Error("caiu"); });
  await assert.rejects(gravar(p), /de novo/);
  assert.equal(p.arquivos.get("manifest.json"), manifest("1.0.0"));
  falhar = false;
  await gravar(p);
  assert.equal(p.arquivos.get("manifest.json"), manifest("1.0.1"));
});

test("ordem da troca: ferramentas, núcleo, atualizador e, por último, o manifest", async () => {
  const p = pastaFalsa(ANTIGOS), nomes = ["nucleo/atualizador.js", "manifest.json", "nucleo/z.js", "ferramentas/x.js", "icons/i.png"];
  await gravar(p, { arquivos: nomes.map((name) => ({ name, data: NOVOS[0].data })) });
  assert.deepEqual(p.gravados.slice(1), ["ferramentas/x.js", "icons/i.png", "nucleo/z.js", "nucleo/atualizador.js", "manifest.json"]);
});
test("permissão perdida no meio da troca avisa que a gravação parou", async () => {
  const p = pastaFalsa(ANTIGOS, (acao, c) => { if (acao === "fechar" && c === "nucleo/b.js") throw Object.assign(new Error("x"), { name: "NotAllowedError" }); });
  await assert.rejects(gravar(p), /interrompida.*Não aperte F5/s);
});

test("cópia da pasta: só a marca foi gravada e o erro diz para escolher a pasta instalada", async () => {
  const p = pastaFalsa(ANTIGOS);
  await assert.rejects(gravar(p, { lerInstalado: async () => "outra marca" }), /cópia.*instalada/s);
  assert.deepEqual(p.gravados, ["nucleo/marca.txt"]);
});
test("cópia: a marca pode nem existir na pasta instalada", async () => {
  const p = pastaFalsa(ANTIGOS);
  await assert.rejects(gravar(p, { lerInstalado: async () => { throw new TypeError("Failed to fetch"); } }), /cópia/);
});

test("pasta de outra extensão ou qualquer: nada é gravado", async () => {
  for (const inicial of [{ "manifest.json": manifest("1.0.0", "Outra") }, {}, { "manifest.json": "não é json" }]) {
    const p = pastaFalsa(inicial);
    await assert.rejects(gravar(p), /pasta/);
    assert.deepEqual(p.gravados, []);
  }
});

test("pasta que já recebeu os arquivos, mas não recarregou, pode ser gravada de novo", async () => {
  const p = pastaFalsa({ ...ANTIGOS, "manifest.json": manifest("1.0.1") });
  await gravar(p);
  assert.equal(p.arquivos.get("manifest.json"), manifest("1.0.1"));
});
