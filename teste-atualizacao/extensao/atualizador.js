// Grava uma "versão nova" na pasta da extensão. Mesma técnica do atualizador real:
// confere a pasta, grava os arquivos e deixa o manifest.json por último.
(function (g) {
  "use strict";
  const NOME = "TESTE - Atualização ETECC";

  function proximaVersao(v) {
    const p = v.split(".").map(Number);
    p[p.length - 1]++;
    return p.join(".");
  }

  async function gravar(dir, caminho, texto) {
    const partes = caminho.split("/");
    const nome = partes.pop();
    for (const p of partes) dir = await dir.getDirectoryHandle(p, { create: true });
    const w = await (await dir.getFileHandle(nome, { create: true })).createWritable();
    await w.write(texto);
    await w.close();
  }

  // lerInstalado(caminho): lê o arquivo pela própria extensão, para provar que a pasta é a carregada.
  async function atualizar(dir, versaoInstalada, lerInstalado) {
    let manifest;
    try {
      manifest = JSON.parse(await (await (await dir.getFileHandle("manifest.json")).getFile()).text());
    } catch (e) {
      if (e.name === "NotAllowedError") throw e;
      throw new Error("Essa pasta não tem o manifest.json da extensão.");
    }
    if (manifest.name !== NOME) throw new Error("Essa não é a pasta da extensão de teste.");
    if (manifest.version !== versaoInstalada) throw new Error(`A pasta tem a versão ${manifest.version}, mas a instalada é a ${versaoInstalada}.`);

    const nova = proximaVersao(versaoInstalada);
    const marca = `${nova} ${Date.now()}`;
    await gravar(dir, "pacote/marca.txt", marca);
    if ((await lerInstalado("pacote/marca.txt")) !== marca) {
      throw new Error("Essa é uma cópia. Escolha a pasta que está carregada no navegador.");
    }
    manifest.version = nova;
    await gravar(dir, "manifest.json", JSON.stringify(manifest, null, 2) + "\n");
    return nova;
  }

  g.Atualizador = { proximaVersao, atualizar };
})(globalThis);
