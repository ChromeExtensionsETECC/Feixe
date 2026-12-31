// Conduz um navegador invisível, em perfil temporário, com uma cópia da extensão.
// Nenhuma página sai para a rede: http* é respondido com página fictícia ou bloqueado, e o DNS fica desligado.
const { spawn } = require("node:child_process"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");

const EXECUTAVEIS = {
  chrome: ["Google/Chrome/Application/chrome.exe"],
  edge: ["Microsoft/Edge/Application/msedge.exe"],
  brave: ["BraveSoftware/Brave-Browser/Application/brave.exe"],
};
function localizar(nome) {
  const bases = [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA].filter(Boolean);
  const achou = bases.flatMap((b) => EXECUTAVEIS[nome].map((e) => path.join(b, e))).find(fs.existsSync);
  if (!achou) throw new Error(`${nome} não está instalado neste computador.`);
  return achou;
}
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

// liberarPastas: no Brave, começa com a opção do passo a passo já ligada, gravada como ele mesmo grava.
async function abrir(nome, origem, paginaPara, { liberarPastas = false } = {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "feixe-teste-")), ext = path.join(pasta, "extensao");
  fs.cpSync(origem, ext, { recursive: true });
  const m = path.join(ext, "manifest.json");
  fs.writeFileSync(m, fs.readFileSync(m, "utf8").replace(/"version": "[\d.]+"/, '"version": "1.0.0"')); // os cenários partem sempre da 1.0.0
  if (nome === "brave" && liberarPastas) {
    fs.mkdirSync(path.join(pasta, "perfil"));
    fs.writeFileSync(path.join(pasta, "perfil", "Local State"), JSON.stringify({ browser: { enabled_labs_experiments: ["file-system-access-api@1"] } }));
  }
  const proc = spawn(localizar(nome), [
    "--headless=new", "--remote-debugging-pipe", "--enable-unsafe-extension-debugging", "--no-first-run",
    "--host-resolver-rules=MAP * ~NOTFOUND", "--window-size=1200,800", "--user-data-dir=" + path.join(pasta, "perfil"), "about:blank",
  ], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });

  let id = 0, buf = "";
  const pendentes = new Map(), ouvintes = [], erros = [];
  proc.stdio[3].on("error", () => {});
  proc.stdio[4].on("data", (d) => {
    buf += d;
    for (let i; (i = buf.indexOf("\0")) >= 0;) {
      const m = JSON.parse(buf.slice(0, i));
      buf = buf.slice(i + 1);
      if (!m.id) { ouvintes.forEach((f) => f(m)); continue; }
      const p = pendentes.get(m.id);
      pendentes.delete(m.id);
      if (m.error) p.erro(new Error(m.error.message)); else p.ok(m.result);
    }
  });
  const cdp = (method, params = {}, sessionId) => new Promise((ok, erro) => {
    pendentes.set(++id, { ok, erro });
    proc.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });

  async function aba(url, { antes, rede, ligacoes = {} } = {}) {
    const { targetId } = await cdp("Target.createTarget", { url: "about:blank" });
    const { sessionId: s } = await cdp("Target.attachToTarget", { targetId, flatten: true });
    ouvintes.push((m) => {
      if (m.sessionId !== s) return;
      if (m.method === "Runtime.exceptionThrown") {
        const e = m.params.exceptionDetails;
        erros.push(`${url}: ${(e.exception && e.exception.description) || e.text}`);
      }
      if (m.method === "Runtime.bindingCalled" && ligacoes[m.params.name]) ligacoes[m.params.name](JSON.parse(m.params.payload), (codigo) => cdp("Runtime.evaluate", { expression: codigo }, s));
      if (m.method === "Fetch.requestPaused") {
        // rede(url): resposta fictícia para o que a própria página baixa. Sem ela, tudo é bloqueado.
        const endereco = m.params.request.url, requestId = m.params.requestId;
        const html = m.params.resourceType === "Document" ? paginaPara(endereco) : rede ? rede(endereco) : null;
        (html == null
          ? cdp("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, s)
          : cdp("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/html; charset=utf-8" }, { name: "Access-Control-Allow-Origin", value: "*" }], body: Buffer.from(html).toString("base64") }, s)
        ).catch(() => {});
      }
    });
    await cdp("Page.enable", {}, s);
    await cdp("Runtime.enable", {}, s);
    await cdp("Fetch.enable", { patterns: [{ urlPattern: "http*" }] }, s);
    for (const name of Object.keys(ligacoes)) await cdp("Runtime.addBinding", { name }, s);
    if (antes) await cdp("Page.addScriptToEvaluateOnNewDocument", { source: antes }, s);
    await cdp("Page.navigate", { url }, s);
    const ler = async (expression) => {
      const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true }, s);
      if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
      return r.result.value;
    };
    // Espera a condição valer. Durante a troca de página a leitura falha: tenta de novo.
    const ate = async (expressao, ms = 12000) => {
      for (const fim = Date.now() + ms; Date.now() < fim; await dorme(100)) {
        try { const v = await ler(expressao); if (v) return v; } catch (e) { /* página trocando */ }
      }
      return false;
    };
    await ate("document.readyState === 'complete' && location.href !== 'about:blank'");
    return {
      ler, ate,
      async clicar(seletor) {
        const p = await ler(`(() => { const e = document.querySelector(${JSON.stringify(seletor)}); e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
        for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, ...p, button: "left", clickCount: 1 }, s);
      },
      async foto(arquivo, largura = 400, altura = 640) {
        await cdp("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 2, mobile: false }, s);
        fs.writeFileSync(arquivo, (await cdp("Page.captureScreenshot", { format: "png" }, s)).data, "base64");
      },
      fechar: () => cdp("Target.closeTarget", { targetId }),
    };
  }

  // chrome://extensions dá acesso ao modo do desenvolvedor e às permissões por site.
  const painel = await aba("chrome://extensions/");
  await painel.ate("!!(chrome.developerPrivate && chrome.developerPrivate.updateProfileConfiguration)");
  await painel.ler("chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true })");
  const { id: xid } = await cdp("Extensions.loadUnpacked", { path: ext });

  return {
    cdp, aba, painel, ext, xid, erros, dorme,
    interna: (caminho, op) => aba(`chrome-extension://${xid}/${caminho}`, op),
    async fechar() {
      await Promise.race([cdp("Browser.close").catch(() => {}), dorme(1500)]);
      if (proc.exitCode === null) { await Promise.race([new Promise((r) => proc.once("exit", r)), dorme(2000)]); proc.kill(); }
      // Só a pasta temporária criada acima.
      try { fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* o Windows ainda segura algum arquivo */ }
    },
  };
}
module.exports = { abrir, dorme };
