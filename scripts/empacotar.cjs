// Gera o pacote que a extensão baixa ao se atualizar. Uso: node scripts/empacotar.cjs
const { execFileSync } = require("node:child_process"), fs = require("node:fs"), path = require("node:path");
const RAIZ = path.join(__dirname, ".."), EXT = path.join(RAIZ, "extensao");
const TAR = path.join(process.env.SystemRoot || "C:/Windows", "System32", "tar.exe");

function empacotar(destino = path.join(RAIZ, "pacotes"), origem = EXT, tar = TAR) {
  const { version } = JSON.parse(fs.readFileSync(path.join(origem, "manifest.json"), "utf8"));
  const pasta = path.join(destino, "v" + version), versionado = path.join(pasta, `Feixe-v${version}.zip`), atual = path.join(destino, "Feixe.zip");
  if (fs.existsSync(versionado)) throw new Error(`O pacote da ${version} já existe. Aumente a versão no manifest.json.`);
  fs.mkdirSync(pasta, { recursive: true });
  const parcial = path.join(pasta, "parcial.zip"); // só ganha o nome final quando está completo
  execFileSync(tar, ["-a", "-c", "-f", parcial, "-C", origem, ...fs.readdirSync(origem)]);
  fs.renameSync(parcial, versionado);
  fs.copyFileSync(versionado, atual);
  return { versao: version, atual, versionado };
}
module.exports = { empacotar };
if (require.main === module) { const r = empacotar(); console.log(`Pacote da ${r.versao} pronto:\n${r.atual}\n${r.versionado}`); }
