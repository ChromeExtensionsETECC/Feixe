// Atualização completa, de 1.0.0 para 1.0.1, com pacote de verdade e GitHub fictício.
// O seletor de pasta do Windows não abre no modo invisível: a pasta escolhida é simulada e grava na cópia instalada.
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), assert = require("node:assert/strict");
const { empacotar } = require("../../scripts/empacotar.cjs");

// Pasta que devolve os arquivos da extensão instalada e grava pelo Node.
const PASTA_INSTALADA = `(() => {
  let n = 0; const esperas = {};
  window.__gravou = (id, erro) => erro ? esperas[id][1](new Error(erro)) : esperas[id][0]();
  const base64 = async (d) => { const u = new Uint8Array(await new Blob([d]).arrayBuffer()); let t = ""; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
  const arquivo = (c) => ({
    getFile: async () => new File([await (await fetch(chrome.runtime.getURL(c), { cache: "no-store" })).text()], c),
    createWritable: async () => { let dado = ""; return { write: async (d) => { dado = await base64(d); }, abort: async () => {}, close: () => new Promise((ok, erro) => { esperas[++n] = [ok, erro]; gravaNode(JSON.stringify({ id: n, c, dado })); }) }; },
  });
  const pasta = (b) => ({ getFileHandle: async (x) => arquivo(b + x), getDirectoryHandle: async (x) => pasta(b + x + "/") });
  window.showDirectoryPicker = async () => pasta("");
})()`;

async function atualizacao({ n, cenario, menu, ajustar, conferir, foto }) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "feixe-nova-"));
  try {
    const nova = path.join(tmp, "extensao"), instalada = (a) => fs.readFileSync(path.join(n.ext, a), "utf8");
    fs.cpSync(n.ext, nova, { recursive: true });
    fs.writeFileSync(path.join(nova, "manifest.json"), instalada("manifest.json").replace('"version": "1.0.0"', '"version": "1.0.1"'));
    fs.writeFileSync(path.join(nova, "nucleo", "novidade.txt"), "só existe na 1.0.1");
    // A 1.0.1 muda o nome de uma função usada entre arquivos do núcleo: misturar as duas versões tem que aparecer aqui.
    for (const a of fs.readdirSync(path.join(nova, "nucleo")).filter((x) => x.endsWith(".js"))) {
      const c = path.join(nova, "nucleo", a);
      fs.writeFileSync(c, fs.readFileSync(c, "utf8").replace(/\bvalidar\b/g, "validarPacote"));
    }
    const zip = fs.readFileSync(empacotar(path.join(tmp, "pacotes"), nova).atual);
    const github = (versao, pacote = zip) => (url) => (url.endsWith("/extensao/manifest.json") ? JSON.stringify({ version: versao }) : url.endsWith("/pacotes/Feixe.zip") ? pacote : null);
    const texto = (id) => `document.getElementById("${id}").textContent`;
    const tela = (op) => n.interna("nucleo/atualizar.html", op);
    await ajustar("os-rapido");

    await cenario("atualização: Brave bloqueando pastas mostra o passo a passo, mesmo sem versão nova", async () => {
      const bloqueio = "delete window.showDirectoryPicker; delete Window.prototype.showDirectoryPicker;";
      const p = await tela({ antes: bloqueio + "if (!navigator.brave) Object.defineProperty(navigator, 'brave', { value: {} });" });
      assert.ok(await p.ate(`/Libere a atualização/.test(${texto("titulo")}) && !document.getElementById("liberar").hidden`), "sem passo a passo");
      assert.equal(await p.ler("document.getElementById('passos').hidden"), true);
      await foto(p, "liberar-brave");
      await p.ler("chrome.tabs.create = (o) => { window.__abriu = o.url; }; 0");
      await p.clicar("#abrir-opcao");
      assert.equal(await p.ler("window.__abriu"), "brave://flags/#file-system-access-api");
      await p.fechar();
      const m = await n.interna("nucleo/menu.html?lista=1", { antes: bloqueio });
      assert.ok(await m.ate(`/Falta liberar/.test(${texto("situacao")})`));
      await m.fechar();
      const outro = await tela({ antes: bloqueio + "Object.defineProperty(navigator, 'brave', { value: undefined });" });
      assert.ok(await outro.ate(`/avise a Supervisão/i.test(${texto("mensagem")})`));
      assert.equal(await outro.ler("document.getElementById('liberar').hidden"), true);
      await outro.fechar();
    });
    await cenario("atualização: sem internet, explica e deixa tentar de novo", async () => {
      const p = await tela();
      assert.ok(await p.ate(`/Confira a internet/.test(${texto("mensagem")}) && !document.getElementById("conferir").hidden`));
      assert.equal(await p.ler("document.getElementById('passos').hidden"), true);
      await p.fechar();
      await menu.clicar("#verificar");
      assert.ok(await menu.ate(`/Não foi possível verificar/.test(${texto("situacao")})`));
    });
    await cenario("atualização: já na versão mais nova, não oferece gravar", async () => {
      const p = await tela({ rede: github("1.0.0") });
      assert.ok(await p.ate(`/está atualizada/.test(${texto("titulo")})`));
      assert.equal(await p.ler("document.getElementById('passos').hidden"), true);
      assert.ok(await menu.ate(`${texto("situacao")} .startsWith("Atualizada. Verificada em ")`));
      await p.fechar();
    });
    await cenario("atualização: selo no ícone, aviso no menu e nas ferramentas", async () => {
      const p = await tela({ rede: github("1.0.1") });
      assert.ok(await menu.ate(`${texto("situacao")} === "Versão 1.0.1 disponível" && ${texto("verificar")} === "Atualizar"`));
      assert.ok(await menu.ate("chrome.action.getBadgeText({}).then((t) => t === '1')"), "sem selo");
      const f = await n.interna("ferramentas/mk-atalhos/popup.html");
      assert.ok(await f.ate("/versão nova/.test(document.querySelector('#feixe-voltar').textContent)"));
      await f.fechar();
      await foto(p, "atualizar");
      await p.fechar();
    });
    await cenario("atualização: pasta copiada é recusada, escolhida ou lembrada", async () => {
      // Sistema de arquivos privado do navegador: objetos de pasta reais, fora da pasta instalada.
      const copia = `(async () => { const d = await navigator.storage.getDirectory(), w = await (await d.getFileHandle("manifest.json", { create: true })).createWritable(); await w.write(await (await fetch("/manifest.json")).text()); await w.close(); return d; })()`;
      const p = await tela({ rede: github("1.0.1") });
      assert.ok(await p.ate("!document.getElementById('passos').hidden"));
      await p.ler(`${copia}.then((d) => { window.showDirectoryPicker = async () => d; })`);
      await p.clicar("#atualizar");
      assert.ok(await p.ate(`/é uma cópia/.test(${texto("mensagem")})`), await p.ler(texto("mensagem")));
      await p.ler(`${copia}.then((d) => PastaLembrada.banco("readwrite", (s) => s.put(d, "pasta"))).then(() => 0)`);
      await p.fechar();
      const q = await tela({ rede: github("1.0.1"), antes: "window.showDirectoryPicker = async () => { throw new Error('não deveria perguntar'); }" });
      assert.ok(await q.ate("!document.getElementById('trocar').hidden"));
      await q.clicar("#atualizar");
      assert.ok(await q.ate(`/é uma cópia/.test(${texto("mensagem")})`), await q.ler(texto("mensagem")));
      await q.ler(`PastaLembrada.banco("readwrite", (s) => s.delete("pasta")).then(() => 0)`);
      await q.fechar();
      assert.match(instalada("manifest.json"), /"version": "1\.0\.0"/);
    });
    await cenario("atualização: já em andamento em outra aba, avisa em vez de gravar junto", async () => {
      const escritas = [], a = await tela({ rede: github("1.0.1") });
      const b = await tela({ rede: github("1.0.1"), ligacoes: { gravaNode: (d) => escritas.push(d.c) } });
      assert.ok(await b.ate("!document.getElementById('passos').hidden"));
      assert.equal(await b.ler("document.getElementById('titulo').getAttribute('role') === null && document.getElementById('titulo').getAttribute('aria-live')"), "polite"); // leitor de tela ouve a versão nova
      await a.ler("new Promise((ok) => { navigator.locks.request('etecc-atualizacao', () => { ok(1); return new Promise(() => {}); }); })");
      await b.ler(PASTA_INSTALADA);
      await b.clicar("#atualizar");
      assert.ok(await b.ate(`/em andamento em outra aba/.test(${texto("mensagem")})`), await b.ler(texto("mensagem")));
      assert.deepEqual(escritas, []);
      await a.fechar(); await b.fechar();
    });
    await cenario("atualização: pacote com defeito não toca na pasta", async () => {
      const escritas = [];
      const p = await tela({ rede: github("1.0.1", zip.subarray(0, zip.length / 2)), ligacoes: { gravaNode: (d) => escritas.push(d.c) } });
      assert.ok(await p.ate("!document.getElementById('passos').hidden"));
      await p.ler(PASTA_INSTALADA);
      await p.clicar("#atualizar");
      assert.ok(await p.ate(`/com defeito/.test(${texto("mensagem")})`), await p.ler(texto("mensagem")));
      assert.deepEqual(escritas, []);
      await p.fechar();
    });
    await cenario("atualização: interrompida e com a tela fechada, tenta de novo e termina com as ferramentas ligadas", async () => {
      let falhar = true;
      const gravaNode = ({ id, c, dado }, responder) => {
        if (falhar && c === "nucleo/menu.js") return setTimeout(() => responder(`__gravou(${id}, "disco cheio")`), 2500);
        fs.mkdirSync(path.dirname(path.join(n.ext, c)), { recursive: true });
        fs.writeFileSync(path.join(n.ext, c), dado, "base64");
        responder(`__gravou(${id})`);
      };
      const abrirEClicar = async () => {
        const t = await tela({ rede: github("1.0.1"), ligacoes: { gravaNode } });
        assert.ok(await t.ate("!document.getElementById('passos').hidden"));
        await t.ler(PASTA_INSTALADA);
        await t.clicar("#atualizar");
        return t;
      };
      const p = await abrirEClicar();
      assert.ok(await p.ate(`/^[1-9]\\d?%$/.test(document.getElementById("porcento")?.textContent)`, 4000), "não mostrou o percentual");
      const barra = "(() => { const i = document.querySelector('#progresso i'); return Math.abs(i.firstChild.offsetWidth / i.offsetWidth * 100 - parseInt(document.getElementById('porcento').textContent)); })()";
      await foto(p, "atualizar-gravando");
      assert.ok(await p.ate(barra + " <= 2", 2000), "a barra não acompanha o percentual: " + (await p.ler(barra)));
      assert.ok(await p.ate(`/interrompida/.test(${texto("mensagem")})`), await p.ler(texto("mensagem")));
      assert.equal(await p.ler("document.getElementById('passos').hidden || !document.getElementById('andamento').hidden"), false); // volta aos passos
      assert.match(instalada("manifest.json"), /"version": "1\.0\.0"/);
      await foto(p, "atualizar-interrompida");
      await p.fechar();
      falhar = false;
      await abrirEClicar();

      const novo = await (async () => { for (let i = 0; i < 60; i++) { await n.dorme(150); if (/1\.0\.1/.test(instalada("manifest.json"))) break; } await n.dorme(1800); return n.interna("nucleo/menu.html?lista=1"); })();
      assert.ok(await novo.ate(`${texto("versao")} === "v1.0.1"`), "a versão nova não entrou em uso");
      assert.equal(instalada("nucleo/novidade.txt"), "só existe na 1.0.1");
      assert.equal(await novo.ler("document.getElementById('chave-os-rapido').getAttribute('aria-checked')"), "true");
      assert.ok(await novo.ate("chrome.action.getBadgeText({}).then((t) => t === '')"), "o selo não apagou");
      assert.ok(await novo.ate("chrome.scripting.getRegisteredContentScripts().then((l) => l.length === Catalogo.FERRAMENTAS[0].scripts.length)"), "as ferramentas não voltaram");
      await conferir();
      const { targetInfos } = await n.cdp("Target.getTargets"), aberta = targetInfos.find((t) => t.url.endsWith("/nucleo/atualizar.html"));
      assert.ok(aberta, "a tela não reabriu sozinha");
      const { sessionId } = await n.cdp("Target.attachToTarget", { targetId: aberta.targetId, flatten: true });
      const { result } = await n.cdp("Runtime.evaluate", { expression: "document.body.innerText", returnByValue: true }, sessionId);
      assert.match(result.value, /Atualizada para a versão 1\.0\.1/);
      assert.match(result.value, /Aperte F5/);
    });
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); } // pasta temporária criada acima
}
module.exports = { atualizacao };
