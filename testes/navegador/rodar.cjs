// Uso: node testes/navegador/rodar.cjs <chrome|edge|brave> [pasta para as fotos das telas]
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const { abrir } = require("./controle.cjs"), { atualizacao } = require("./atualizacao.cjs");
const [nome = "chrome", fotos] = process.argv.slice(2);
const EXT = path.join(__dirname, "..", "..", "extensao");
const pagina = (a) => fs.readFileSync(path.join(__dirname, "paginas", a), "utf8");
const MK = "https://sac.eteccnet.com.br/mk/principal", HUGGY = "https://www.huggy.app/painel";
const NATIVE = "https://eteccnet.native-infinity.com.br/agente", HUAWEI = "http://192.168.3.1/html/index.html";
const TOPCHANNEL = "https://topchannel.etecc.com.br/login";
const SITES_OS = ["https://etecc-os.vercel.app/", "https://service-desk-atualizado.vercel.app/"]; // endereço atual e o antigo
const PAGINAS = { ...Object.fromEntries(SITES_OS.map((s) => [s, "servicedesk.html"])), [MK]: "mk.html", "https://sac.eteccnet.com.br/mk/grade": "mk-grade.html", [HUGGY]: "huggy.html", [NATIVE]: "native.html", [HUAWEI]: "huawei.html", [TOPCHANNEL]: "topchannel.html" };
const paginaPara = (url) => (PAGINAS[url] ? pagina(PAGINAS[url]) : null);

// Sinal visível de que cada ferramenta está na página.
const SINAIS = [
  ["os-rapido", MK, "window.__etecc_loaded === true"],
  ["os-rapido", HUGGY, "!!document.querySelector('#etecc-checklist-huggy')"],
  ["os-rapido", NATIVE, "!!document.querySelector('#etecc-checklist-native')"],
  ["mk-atalhos", MK, "[document, frames[0].document].flatMap((d) => [...d.querySelectorAll('button')]).some((b) => /Meus atendimentos/.test(b.textContent))"],
  ["huggy-ui", HUGGY, "document.documentElement.hasAttribute('data-hg-theme')"],
  ["sip-booster", NATIVE, "!!document.querySelector('#sipb-hud')"],
  ["huawei", HUAWEI, "[...document.querySelectorAll('button')].some((b) => b.textContent === 'Apagar todos (1)')"],
  ["topchannel", TOPCHANNEL, "!!document.querySelector('#formLogin .feixe-ver')"],
];
const IDS = ["os-rapido", "mk-atalhos", "huggy-ui", "sip-booster", "huawei", "topchannel"];

(async () => {
  // Três partes independentes, cada uma no seu navegador, ao mesmo tempo.
  const falhas = (await Promise.all([parte(1), parte(2), parte(3)])).reduce((a, b) => a + b);
  console.log(`${nome}: ${falhas ? falhas + " falha(s)" : "tudo certo"}`);
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.log(`${nome}: ${e.message}`); process.exit(1); });

async function parte(qual) {
  const n = await abrir(nome, EXT, paginaPara, { liberarPastas: qual === 3 });
  let falhas = 0;
  const cenario = async (titulo, f) => {
    try { await f(); console.log(`  ok     ${titulo}`); } catch (e) { falhas++; console.log(`  FALHOU ${titulo}\n         ${String(e.message).split("\n").slice(0, 6).join("\n         ")}`); }
  };
  try {
    const menu = await n.interna("nucleo/menu.html?lista=1");
    // Só clica com o menu montado: antes disso a lista ainda muda de lugar.
    assert.ok(await menu.ate("document.getElementById('versao').textContent && document.body.classList.contains('aba')"), "o menu não montou");
    const ligada = (id) => menu.ler(`document.getElementById("chave-${id}").getAttribute("aria-checked") === "true"`);
    const registrados = () => menu.ler("chrome.scripting.getRegisteredContentScripts().then((l) => l.map((s) => s.id))");
    async function ajustar(...ids) {
      for (const id of IDS.filter((i) => i !== "huawei")) if ((await ligada(id)) !== ids.includes(id)) await menu.clicar("#chave-" + id);
      const esperado = `Catalogo.FERRAMENTAS.filter((f) => ${JSON.stringify(ids)}.includes(f.id)).reduce((t, f) => t + f.scripts.length, 0)`;
      assert.ok(await menu.ate(`chrome.scripting.getRegisteredContentScripts().then((l) => l.length === ${esperado})`), "registros não bateram: " + (await registrados()));
    }
    // Confere, em cada site, que só as ferramentas esperadas aparecem.
    async function conferir(ids, sites = [MK, HUGGY, NATIVE, HUAWEI, TOPCHANNEL]) {
      await Promise.all(sites.map(async (site) => {
        const p = await n.aba(site), daqui = SINAIS.filter((s) => s[1] === site);
        for (const [id, , sinal] of daqui.filter((s) => ids.includes(s[0]))) assert.ok(await p.ate(sinal), `${id} não apareceu em ${site}`);
        if (daqui.some((s) => !ids.includes(s[0]))) await n.dorme(2200); // tempo de sobra para uma intrusa aparecer
        for (const [id, , sinal] of daqui.filter((s) => !ids.includes(s[0]))) assert.equal(await p.ler(sinal), false, `${id} apareceu desligada em ${site}`);
        await p.fechar();
      }));
    }

    if (qual === 1) {
    await cenario("primeira abertura: tudo desligado e convite para escolher", async () => {
      for (const id of IDS) assert.equal(await ligada(id), false);

      if (fotos) { const f = await n.interna("nucleo/menu.html?lista=1", { antes: "document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>document.body.classList.remove('aba'),300))" }); await n.dorme(600); await f.foto(path.join(fotos, nome + "-menu-inicio.png"), 400, 600); await f.fechar(); }
    });
    if (nome === "brave") await cenario("Brave como vem de fábrica: o menu avisa que falta liberar a atualização", async () => {
      assert.ok(await menu.ate("/Falta liberar/.test(document.getElementById('situacao').textContent) && document.getElementById('verificar').textContent === 'Ver como'"));
    });
    await cenario("tudo desligado: nada nas páginas", () => conferir([]));
    for (const id of ["os-rapido", "mk-atalhos", "huggy-ui", "sip-booster", "topchannel"]) {
      await cenario(`só ${id}`, async () => { await ajustar(id); await conferir([id], [...new Set(SINAIS.filter((s) => s[0] === id).map((s) => s[1]))]); });
    }
    }
    if (qual === 2) {
    await cenario("Huawei: pede o acesso, liga e mostra o botão no roteador", async () => {
      // A janela de permissão não aparece no modo invisível: aqui o acesso já foi aceito antes. A janela real entra no roteiro manual.
      await n.painel.ler(`chrome.developerPrivate.addHostPermission("${n.xid}", "http://*/*")`);
      await menu.clicar("#chave-huawei");
      assert.ok(await menu.ate("document.getElementById('chave-huawei').getAttribute('aria-checked') === 'true'"), "não ligou");
      assert.ok(await menu.ate("chrome.scripting.getRegisteredContentScripts().then((l) => l.some((s) => s.id === 'huawei-aparelhos'))"), "não registrou");
      await conferir(["huawei"], [HUAWEI]);
    });
    await cenario("todas ligadas ao mesmo tempo", async () => { await ajustar(...IDS); await conferir(IDS); });

    await cenario("site de O.S. recebe os dados do atendimento, no endereço atual e no antigo", async () => {
      await menu.ler("chrome.storage.local.set({ servicedesk: { cliente: 'Cliente Exemplo', t: Date.now() } })");
      for (const site of SITES_OS) {
        const p = await n.aba(site);
        assert.ok(await p.ate("document.title === 'Cliente Exemplo'", 4000), site);
        await p.fechar();
      }
      await menu.ler("chrome.storage.local.remove('servicedesk')");
    });
    await cenario("fonte da Huggy carrega", async () => {
      const p = await n.aba(HUGGY);
      assert.equal(await p.ler(`document.fonts.load("16px 'Plus Jakarta Sans'").then((l) => l.map((f) => f.status).join())`), "loaded");
      await p.fechar();
    });
    await cenario("mudar opção do O.S. Rápido não mexe no teclado do SIP", async () => {
      await menu.ler("chrome.storage.sync.set({ cfg: { buttonShape: 'round' } })");
      const p = await n.aba(NATIVE);
      assert.ok(await p.ate("!!document.querySelector('.sipb-pip')"));
      await p.clicar(".sipb-pip");
      const forma = "documentPictureInPicture.window && documentPictureInPicture.window.document.documentElement.dataset.shape";
      assert.equal(await p.ate(forma), "round", "o mini-telefone não abriu com teclado redondo");
      await menu.ler("chrome.storage.local.set({ cfg: { ckMk: true } })");
      await n.dorme(600);
      assert.equal(await p.ler(forma), "round");
      await p.fechar();
    });
    await cenario("ícone no MK abre o O.S. Rápido e conecta na página", async () => {
      const mk = await n.aba(MK);
      assert.ok(await mk.ate(SINAIS[0][2]));
      // O ícone real não abre no modo invisível: a tela recebe a aba do MK como se fosse a ativa.
      const p = await n.interna("nucleo/menu.html", { antes: `if (globalThis.chrome && chrome.tabs) { const q = chrome.tabs.query.bind(chrome.tabs); chrome.tabs.query = (f, cb) => { const r = q({ url: "https://sac.eteccnet.com.br/*" }); return cb ? void r.then(cb) : r; }; }` });
      assert.ok(await p.ate("location.pathname === '/ferramentas/os-rapido/popup.html'"), "não abriu o O.S. Rápido");
      assert.ok(await p.ate("document.getElementById('estado').textContent === 'Nenhum atendimento aberto.'"), "não conectou no MK");
      assert.ok(await p.ler("!!document.querySelector('#feixe-voltar')"));
      if (fotos) await p.foto(path.join(fotos, nome + "-os-rapido.png"), 380, 560);
      await p.fechar(); await mk.fechar();
    });
    await cenario("O.S. Rápido: mudança de cômodo gera o texto, mesmo sem o MK aberto", async () => {
      const p = await n.interna("ferramentas/os-rapido/popup.html");
      assert.ok(await p.ate("document.querySelectorAll('#tipoMenu button').length === 5"));
      await p.clicar("#abaOS");
      await p.clicar("[data-tipo=mud_comodo]");
      await p.ler(`document.getElementById("nome").value = "Maria Exemplo";
        for (const [k, v] of [["dataAgendamento", "2027-01-05"], ["periodo", "Manhã"], ["solicitacao", "Sala para o quarto"]]) { const e = document.getElementById("t_" + k); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }
        for (const [k, v] of [["roteador", "Comodato"], ["onu", "Comodato"], ["conseguiuContato", "Sim"], ["cienteCusto", "Sim"]]) document.querySelector('[data-k="' + k + '"] [data-v="' + v + '"]').click(); 0`);
      if (fotos) await p.foto(path.join(fotos, nome + "-os-tipos.png"), 380, 1000);
      await p.clicar("#tGerar");
      assert.ok(await p.ate("/^=== O\\.S MUDANÇA DE CÔMODO ===/.test(document.getElementById('tSaida').value)"), await p.ler("document.getElementById('tErro').textContent"));
      assert.match(await p.ler("document.getElementById('tSaida').value"), /Solicitação: Sala para o quarto[\s\S]*Atendente: Maria Exemplo/);
      await p.fechar();
    });
    await cenario("O.S. Rápido: tela redimensionada cabe na altura escolhida e a janela própria abre", async () => {
      await menu.ler("chrome.storage.local.set({ popupTam: { w: 500, h: 480 } })");
      const p = await n.interna("ferramentas/os-rapido/popup.html");
      assert.ok(await p.ate("document.body.classList.contains('dimensionado') && document.documentElement.classList.contains('em-aba')"));
      await p.ler("document.documentElement.classList.remove('em-aba'); 0"); // no ícone, a tela não está em aba
      const fundo = await p.ler("document.querySelector('main').getBoundingClientRect().bottom + scrollY");
      assert.ok(fundo <= 480 && fundo > 479, `terminou em ${fundo}`); // um pixel a mais cria barra de rolagem
      if (fotos) await p.foto(path.join(fotos, nome + "-os-tamanho.png"), 500, 480);
      await p.ler("chrome.windows.create = (o) => { window.__janela = o.url; }; 0");
      await p.clicar("#soltar");
      assert.ok(await p.ate("window.__janela"));
      const url = new URL(await p.ler("window.__janela"));
      assert.equal(url.pathname, "/ferramentas/os-rapido/popup.html");
      await menu.ler("chrome.storage.local.remove('popupTam')");
      const j = await n.interna(url.pathname.slice(1) + url.search);
      assert.ok(await j.ate("document.body.classList.contains('janela')"));
      await j.fechar(); await p.fechar();
    });
    await cenario("telas ficam no centro da página", async () => {
      for (const [tela, alvo, vertical] of [["nucleo/menu.html?lista=1", "#painel", true], ["nucleo/atualizar.html", "main", true], ["ferramentas/os-rapido/popup.html", "main"], ["ferramentas/mk-atalhos/popup.html", "main"], ["ferramentas/sip-booster/options.html", "main"]]) {
        const p = await n.interna(tela);
        const fora = `(() => { const e = document.querySelector("${alvo}"), r = e && e.getBoundingClientRect(), d = document.documentElement; return r ? [Math.abs(r.left + r.width / 2 - d.clientWidth / 2), r.height > innerHeight - 48 ? Math.abs(r.top - 24) : Math.abs(r.top + r.height / 2 - innerHeight / 2)] : [999, 999]; })()`;
        assert.ok(await p.ate(`${fora}[0] <= 2${vertical ? ` && ${fora}[1] <= 2` : ""}`, 3000), `${tela}: ${await p.ler(fora)}`);
        if (fotos) { if (tela.includes("os-rapido")) await p.clicar("#engrenagem"); await p.foto(path.join(fotos, `${nome}-centro-${tela.split("/").at(-2)}-${tela.includes("menu") ? "menu" : "tela"}.png`), 1100, 760); }
        await p.fechar();
      }
    });
    await cenario("O.S. Rápido em aba ignora o tamanho guardado do ícone e as chaves não se mexem sozinhas", async () => {
      const p = await n.interna("ferramentas/os-rapido/popup.html");
      await p.ler("chrome.storage.local.set({ popupTam: { w: 400, h: 330 } })");
      await p.fechar();
      const q = await n.interna("ferramentas/os-rapido/popup.html");
      assert.ok(await q.ate("document.body.classList.contains('dimensionado') && document.body.offsetWidth === 560 && document.querySelector('main').offsetHeight > 330 && getComputedStyle(document.getElementById('alca')).display === 'none'", 3000), await q.ler("document.body.className + document.body.offsetWidth + 'x' + document.querySelector('main').offsetHeight"));
      await q.ler("chrome.storage.local.remove('popupTam')");
      await q.fechar();
      const s = await n.interna("ferramentas/sip-booster/options.html");
      assert.equal(await s.ler("getComputedStyle(document.querySelector('.sw input + span')).transitionDuration"), "0s");
      await s.fechar();
    });
    await cenario("chave ligada fica vermelha em todas as telas", async () => {
      for (const [tela, chave] of [["ferramentas/mk-atalhos/popup.html", ".switch input:checked + i"], ["ferramentas/sip-booster/options.html", ".sw input:checked + span"], ["nucleo/menu.html?lista=1", "[role=switch][aria-checked=true]"]]) {
        const p = await n.interna(tela);
        assert.ok(await p.ate(`(() => { const c = getComputedStyle(document.querySelector("${chave}")); return /gradient/.test(c.backgroundImage) && c.backgroundSize === "100% 100%"; })()`, 3000), tela);
        await p.fechar();
      }
    });
    await cenario("menu: a fibra de cada ferramenta acende só quando ela está ligada", async () => {
      assert.ok(await menu.ate("document.querySelectorAll('#fibras g').length === 6", 3000), "sem fibras");
      assert.ok(await menu.ler("[...document.querySelectorAll('#fibras g')].every((g) => g.classList.contains('acesa') === (document.getElementById('chave-' + g.dataset.id).getAttribute('aria-checked') === 'true'))"));
    });
    await cenario("telas de opções abrem com o caminho de volta", async () => {
      for (const [id, tela] of [["mk-atalhos", "ferramentas/mk-atalhos/popup.html"], ["sip-booster", "ferramentas/sip-booster/options.html"]]) {
        const p = await n.interna(tela);
        assert.ok(await p.ate("!!document.querySelector('#feixe-voltar')"), id);
        if (fotos) await p.foto(path.join(fotos, `${nome}-${id}.png`), 1100, 760);
        await p.clicar("#feixe-voltar");
        assert.ok(await p.ate("location.pathname === '/nucleo/menu.html' && document.querySelectorAll('[role=switch]').length === 6"), id);
        await p.fechar();
      }
    });
    await cenario("desligar mantém a configuração e avisa sobre o F5", async () => {
      await menu.ler("chrome.storage.local.set({ cor: '#ff8800' })");
      await menu.clicar("#chave-mk-atalhos");
      assert.ok(await menu.ate("/F5/.test(document.getElementById('aviso').textContent)"));
      assert.equal(await menu.ler("chrome.storage.local.get('cor').then((s) => s.cor)"), "#ff8800");
      await conferir(["os-rapido"], [MK]);
      if (fotos) { await menu.ler("document.body.classList.remove('aba')"); await menu.ler("document.getAnimations().forEach((a) => a.finish()); 0"); await menu.foto(path.join(fotos, nome + "-menu-ligadas.png"), 400, 600); }
    });
    await cenario("desligar a Huawei devolve só o acesso dela", async () => {
      const fixos = "chrome.permissions.contains({ origins: chrome.runtime.getManifest().host_permissions })";
      assert.equal(await menu.ler(fixos), true);
      await menu.clicar("#chave-huawei");
      assert.ok(await menu.ate("chrome.permissions.contains({ origins: chrome.runtime.getManifest().optional_host_permissions }).then((v) => !v)"));
      assert.equal(await menu.ler(fixos), true, "as outras ferramentas perderam o acesso aos sites delas");
      await conferir(["os-rapido", "huggy-ui", "sip-booster", "topchannel"]);
    });
    await cenario("Huawei: acesso negado mantém desligada e explica", async () => {
      // Aqui o pedido é trocado por uma recusa: a janela do navegador não aparece no modo invisível.
      await menu.ler("chrome.permissions.request = async () => false; 0");
      await menu.clicar("#chave-huawei");
      assert.ok(await menu.ate("/continua desligada/.test(document.getElementById('aviso').textContent)"));
      assert.equal(await ligada("huawei"), false);
      assert.equal(await menu.ler("chrome.storage.local.get('etecc:pendente').then((s) => s['etecc:pendente'])"), null);
    });
    }
    if (qual === 3) await atualizacao({ n, cenario, menu, ajustar, conferir: () => conferir(["os-rapido"], [MK]), foto: (p, a) => fotos && p.foto(path.join(fotos, `${nome}-${a}.png`), 1000, 760) });
    await cenario("nenhum erro de script nas páginas", async () => assert.deepEqual(n.erros, []));
  } catch (e) { falhas++; console.log("  FALHOU ao preparar:", e.message); }
  await n.fechar();
  return falhas;
}
setTimeout(() => { console.log(`${nome}: passou de 60 segundos`); process.exit(1); }, 60000);
