const test = require("node:test");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { Pacote } = require("../extensao/nucleo/atualizador.js");
const { empacotar } = require("../scripts/empacotar.cjs");
const { version: ATUAL } = require("../extensao/manifest.json");
const EXT = path.join(__dirname, "..", "extensao"), PACOTES = path.join(__dirname, "..", "pacotes"), PRONTO = path.join(PACOTES, "v" + ATUAL, `Feixe-v${ATUAL}.zip`);
const bytes = (t) => new TextEncoder().encode(t);

// ZIP mínimo, sem compressão, com um arquivo só: permite nomes que um compactador honesto não gera.
function zipCom(nome) {
  const n = Buffer.from(nome), local = Buffer.alloc(30), central = Buffer.alloc(46), fim = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(n.length, 26);
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(n.length, 28);
  fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(1, 10); fim.writeUInt32LE(30 + n.length, 16);
  return new Uint8Array(Buffer.concat([local, n, central, n, fim])).buffer;
}

test("comparar: 1.10.0 é mais nova que 1.9.9", () => {
  assert.equal(Pacote.comparar("1.10.0", "1.9.9"), 1);
  assert.equal(Pacote.comparar("1.9.9", "1.10.0"), -1);
  assert.equal(Pacote.comparar("1.0", "1.0.0"), 0);
});

test("abrir lê o ZIP gerado por scripts/empacotar.cjs, com todos os arquivos iguais", async () => {
  const destino = fs.mkdtempSync(path.join(os.tmpdir(), "feixe-pacote-"));
  try {
    const { atual, versionado } = empacotar(destino);
    assert.ok(versionado.endsWith(path.join(`v${ATUAL}`, `Feixe-v${ATUAL}.zip`)));
    assert.deepEqual(fs.readFileSync(atual), fs.readFileSync(versionado));
    const lidos = await Pacote.abrir(new Uint8Array(fs.readFileSync(atual)).buffer);
    const esperados = fs.readdirSync(EXT, { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
      .map((d) => path.relative(EXT, path.join(d.parentPath, d.name)).replaceAll("\\", "/"));
    assert.deepEqual(lidos.map((f) => f.name).sort(), esperados.sort());
    for (const f of lidos) assert.ok(fs.readFileSync(path.join(EXT, f.name)).equals(Buffer.from(f.data)), f.name);
    assert.deepEqual(Pacote.validar(lidos, "0.9.0"), { versao: ATUAL });
    assert.throws(() => empacotar(destino), /já existe/); // a mesma versão não pode ter dois conteúdos
  } finally { fs.rmSync(destino, { recursive: true, force: true }); }
});

test("pacote gerado para a versão atual tem os mesmos arquivos do código", { skip: !fs.existsSync(PRONTO) && "ainda não há pacote desta versão" }, async () => {
  const lidos = await Pacote.abrir(new Uint8Array(fs.readFileSync(PRONTO)).buffer);
  const conteudo = (l) => l.map(([n, d]) => n + " " + createHash("sha256").update(d).digest("hex")).sort();
  const codigo = fs.readdirSync(EXT, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name));
  assert.deepEqual(conteudo(lidos.map((f) => [f.name, f.data])), conteudo(codigo.map((c) => [path.relative(EXT, c).replaceAll("\\", "/"), fs.readFileSync(c)])), "o código mudou: aumente a versão e gere outro pacote");
  assert.deepEqual(fs.readFileSync(path.join(PACOTES, "Feixe.zip")), fs.readFileSync(PRONTO));
});
test("falha ao compactar não deixa pacote pela metade", () => {
  const destino = fs.mkdtempSync(path.join(os.tmpdir(), "feixe-pacote-")), origem = path.join(destino, "origem");
  try {
    fs.mkdirSync(origem);
    fs.writeFileSync(path.join(origem, "manifest.json"), '{"version":"9.9.9"}');
    assert.throws(() => empacotar(destino, origem, "programa-que-nao-existe"));
    assert.ok(!fs.existsSync(path.join(destino, "Feixe.zip")));
    assert.equal(empacotar(destino, origem).versao, "9.9.9"); // a segunda tentativa não diz que já existe
  } finally { fs.rmSync(destino, { recursive: true, force: true }); }
});

test("abrir recusa ../ , caminho absoluto e barra invertida", async () => {
  for (const n of ["../fora.js", "a/../../fora.js", "/fora.js", "a\\fora.js", "C:fora.js"]) await assert.rejects(Pacote.abrir(zipCom(n)), /não permitido/, n);
  assert.equal((await Pacote.abrir(zipCom("dentro.js")))[0].name, "dentro.js");
});

test("abrir recusa download cortado ou que não é ZIP", async () => {
  await assert.rejects(Pacote.abrir(bytes("<html>erro</html>").buffer), /pacote/i);
  await assert.rejects(Pacote.abrir(new ArrayBuffer(0)), /pacote/i);
});

test("validar recusa pacote sem manifest.json, sem nucleo/catalogo.js ou que não seja mais novo", () => {
  const manifest = (version) => ({ name: "manifest.json", data: bytes(JSON.stringify({ version })) }), catalogo = { name: "nucleo/catalogo.js", data: bytes("") };
  assert.throws(() => Pacote.validar([catalogo], "1.0.0"), /incompleto/);
  assert.throws(() => Pacote.validar([manifest("1.0.1")], "1.0.0"), /incompleto/);
  for (const v of ["1.0.0", "0.9.9"]) assert.throws(() => Pacote.validar([manifest(v), catalogo], "1.0.0"), /mais nov/);
  assert.throws(() => Pacote.validar([manifest("abc"), catalogo], "1.0.0"), /versão/);
  assert.deepEqual(Pacote.validar([manifest("1.0.1"), catalogo], "1.0.0"), { versao: "1.0.1" });
});
