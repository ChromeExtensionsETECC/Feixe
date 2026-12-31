// Atualização da extensão: consulta, pacote, gravação e tela.
//
// Fica tudo em um arquivo só de propósito. Se a gravação parar no meio, a pasta fica com arquivos das duas versões; em um
// arquivo só, o atualizador está sempre inteiro (na versão antiga ou na nova) e consegue tentar de novo. Não divida nem
// importe outros arquivos aqui. Pelo mesmo motivo, atualizar.html é só a casca: o conteúdo e o estilo da tela estão aqui.
"use strict";

// Lê e confere o pacote (.zip) da versão nova antes de qualquer gravação.
(function (g) {
  "use strict";

  function comparar(a, b) {
    const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const d = (x[i] || 0) - (y[i] || 0);
      if (d) return d > 0 ? 1 : -1;
    }
    return 0;
  }

  // Devolve [{ name, data }]. Lê os métodos 0 (sem compressão) e 8 (deflate) e recusa caminhos que saiam da pasta.
  async function abrir(buffer) {
    try {
      return await ler(buffer);
    } catch (e) {
      if (e.recusado) throw e;
      throw new Error("O pacote baixado está com defeito. Tente de novo em alguns minutos.");
    }
  }
  const recusar = (texto) => Object.assign(new Error(texto), { recusado: true });

  async function ler(buffer) {
    const u8 = new Uint8Array(buffer), dv = new DataView(buffer);
    let fim = u8.length - 22;
    while (fim >= 0 && dv.getUint32(fim, true) !== 0x06054b50) fim--;
    if (fim < 0) throw new Error("não é zip");
    const total = dv.getUint16(fim + 10, true), saida = [];
    let p = dv.getUint32(fim + 16, true);
    for (let i = 0; i < total; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("índice inválido");
      const metodo = dv.getUint16(p + 10, true), tamanho = dv.getUint32(p + 20, true), original = dv.getUint32(p + 24, true);
      const nomeTam = dv.getUint16(p + 28, true), extraTam = dv.getUint16(p + 30, true), notaTam = dv.getUint16(p + 32, true);
      const inicio = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nomeTam));
      p += 46 + nomeTam + extraTam + notaTam;
      if (name.endsWith("/")) continue;
      if (/(^|\/)\.\.(\/|$)|^\/|\\|:/.test(name)) throw recusar("Caminho não permitido no pacote: " + name);
      const de = inicio + 30 + dv.getUint16(inicio + 26, true) + dv.getUint16(inicio + 28, true);
      const bruto = u8.subarray(de, de + tamanho);
      let data;
      if (metodo === 0) data = bruto;
      else if (metodo === 8) data = new Uint8Array(await new Response(new Blob([bruto]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      else throw new Error("compressão desconhecida");
      if (data.length !== original) throw new Error("arquivo cortado");
      saida.push({ name, data });
    }
    return saida;
  }

  const versaoValida = (v) => typeof v === "string" && /^\d+(\.\d+){1,3}$/.test(v);

  function validar(arquivos, versaoInstalada) {
    const achar = (nome) => arquivos.find((f) => f.name === nome);
    if (!achar("manifest.json") || !achar("nucleo/catalogo.js")) throw new Error("O pacote baixado está incompleto. Avise a Supervisão.");
    const { version } = JSON.parse(new TextDecoder().decode(achar("manifest.json").data));
    if (!versaoValida(version)) throw new Error("O pacote baixado está sem uma versão válida. Avise a Supervisão.");
    // O aviso pode chegar alguns minutos antes do pacote.
    if (comparar(version, versaoInstalada) <= 0) throw new Error(`O pacote publicado (${version}) ainda não é mais novo que a versão instalada (${versaoInstalada}). Tente de novo em alguns minutos.`);
    return { versao: version };
  }

  g.Pacote = { comparar, abrir, validar, versaoValida };
})(globalThis);

// De onde vem a versão nova, e a consulta usada pelo background, pelo menu e pela tela de atualização.
(function (g) {
  "use strict";
  const { Pacote } = g;
  const RAIZ = "https://raw.githubusercontent.com/ChromeExtensionsETECC/Feixe/main/";
  const MANIFEST = RAIZ + "extensao/manifest.json", ZIP = RAIZ + "pacotes/Feixe.zip", VERSAO = "etecc:versao";

  // Em caso de falha, lança o erro e mantém o último resultado.
  async function conferir(chrome, buscar = fetch) {
    const r = await buscar(MANIFEST, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error("GitHub respondeu " + r.status);
    const { version } = await r.json();
    if (!Pacote.versaoValida(version)) throw new Error("versão publicada inválida");
    const info = { nova: version, conferidaEm: Date.now() };
    await chrome.storage.local.set({ [VERSAO]: info });
    return info;
  }

  const nova = (info, instalada) => (info && Pacote.comparar(info.nova, instalada) > 0 ? info.nova : null);

  g.Origem = { MANIFEST, ZIP, conferir, nova };
})(globalThis);

// Grava a versão nova na pasta em que a extensão está instalada.
(function (g) {
  "use strict";
  const MARCA = "nucleo/marca.txt", ESTE = "nucleo/atualizador.js";

  async function abrirEscrita(pasta, caminho, dados) {
    const partes = caminho.split("/"), nome = partes.pop();
    for (const p of partes) pasta = await pasta.getDirectoryHandle(p, { create: true });
    const w = await (await pasta.getFileHandle(nome, { create: true })).createWritable();
    await w.write(dados);
    return w; // o arquivo só muda no close()
  }

  async function conferirPasta(pasta, nome) {
    let manifest = null;
    try {
      manifest = JSON.parse(await (await (await pasta.getFileHandle("manifest.json")).getFile()).text());
    } catch (e) {
      if (e.name === "NotAllowedError") throw e;
    }
    if (!manifest || manifest.name !== nome) throw new Error(`Essa não é a pasta da ${nome}. Nada foi alterado. Escolha a pasta instalada, a que tem o arquivo manifest.json.`);
  }

  // lerInstalado(caminho): lê pela própria extensão. É o que prova que a pasta escolhida é a que está em uso.
  async function gravar({ pasta, arquivos, versao, nome, lerInstalado, aoProgresso }) {
    await conferirPasta(pasta, nome);
    const marca = `${versao} ${Date.now()}`;
    try {
      await (await abrirEscrita(pasta, MARCA, marca)).close();
    } catch (e) { throw e.name === "NotAllowedError" ? e : interrompida(e); }
    if ((await lerInstalado(MARCA).catch(() => null)) !== marca) {
      throw new Error("Essa pasta é uma cópia. Escolha a pasta instalada: o caminho dela aparece em Detalhes, na página de extensões do navegador.");
    }

    // Primeiro prepara todos: se faltar espaço ou acesso, nada do que está instalado mudou.
    // Depois troca, do menos para o mais importante: o atualizador fica inteiro na versão antiga até quase o fim, para dar
    // para tentar de novo, e o manifest.json é o último: sem ele, o navegador continua na versão antiga.
    const peso = ({ name }) => (name === "manifest.json" ? 3 : name === ESTE ? 2 : name.startsWith("nucleo/") ? 1 : 0);
    const ordem = [...arquivos].sort((a, b) => peso(a) - peso(b));
    const abertos = [];
    let feitos = 0, trocando = false;
    const avancar = () => aoProgresso(++feitos / (2 * ordem.length));
    try {
      for (const f of ordem) { abertos.push(await abrirEscrita(pasta, f.name, f.data)); avancar(); }
      trocando = true;
      while (abertos.length) { await abertos[0].close(); abertos.shift(); avancar(); }
    } catch (e) {
      await Promise.allSettled(abertos.map((w) => w.abort()));
      throw e.name === "NotAllowedError" && !trocando ? e : interrompida(e);
    }
  }
  const interrompida = (e) => new Error(`A gravação foi interrompida (${e.message}). Não aperte F5 nas páginas abertas: clique em "Atualizar agora" de novo.`);

  g.Gravador = { gravar };
})(globalThis);

(function (g) {
  "use strict";
  // A pasta escolhida fica guardada no IndexedDB, o único lugar que aceita esse tipo de objeto.
  function banco(modo, acao) {
    return new Promise((ok, erro) => {
      const r = indexedDB.open("etecc-atualizacao", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onerror = () => erro(r.error);
      r.onsuccess = () => {
        // Responde quando a transação termina: antes disso, recarregar a extensão perderia a gravação.
        const t = r.result.transaction("kv", modo);
        let q;
        t.oncomplete = () => { r.result.close(); ok(q.result); };
        t.onabort = () => { r.result.close(); erro(t.error); };
        try { q = acao(t.objectStore("kv")); } catch (e) { t.abort(); erro(e); }
      };
    });
  }
  g.PastaLembrada = { banco };
})(globalThis);

// Tela (nucleo/atualizar.html). O menu e o background também carregam este arquivo, mas não chegam aqui.
if (typeof document !== "undefined" && location.pathname === "/nucleo/atualizar.html") {
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
:root { --vermelho: #e30613; --apoio: #b4b4bb; --texto: #f4f4f5; color-scheme: dark; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body { margin: 0; background: #0a0a0b; color: var(--texto); font: 14px/1.45 "Red Hat Display", Poppins, "Segoe UI", system-ui, sans-serif; }
:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
main { max-width: 600px; margin: 0 auto; padding: 40px 20px; font-size: 16px; }
h1 { margin: 28px 0 4px; font-size: 24px; line-height: 1.25; }
main p { margin: 0 0 16px; }
#versoes { color: var(--apoio); }
main ul, main ol { margin: 0 0 20px; border: 0; padding: 0; }
main li { display: list-item; list-style: disc; margin-left: 20px; padding: 4px 0; }
main ol li { list-style: decimal; }
main li + li { border: 0; }
button:not([role]) { margin: 0 8px 16px 0; padding: 10px 16px; border: 1px solid #77777f; border-radius: 8px; background: #1c1c20; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
button.principal:not([role]) { border-color: var(--vermelho); background: var(--vermelho); }
button:disabled { opacity: .5; cursor: default; }
progress { display: block; width: 100%; height: 8px; margin-bottom: 12px; accent-color: var(--vermelho); }
#mensagem { min-height: 24px; }
#mensagem.erro { color: #ff8a92; font-size: inherit; }
main a { color: var(--texto); }
` }));
  document.body.innerHTML = `
  <main>
    <img src="../icons/logo.svg" alt="" height="36">
    <h1 id="titulo" aria-live="polite">Conferindo a versão…</h1>
    <p id="versoes"></p>

    <section id="liberar" hidden>
      <p>O Brave bloqueia o acesso a pastas, que a atualização usa. Libere <strong>uma vez neste computador, fora de atendimento</strong>: o último passo fecha e reabre o Brave.</p>
      <ol>
        <li>Clique em <strong>Abrir a opção</strong>. Ela aparece destacada em amarelo.</li>
        <li>Em <strong>File System Access API</strong>, troque <strong>Default (Disabled)</strong> por <strong>Enabled</strong>.</li>
        <li>Clique em <strong>Reiniciar</strong>, no canto de baixo da página.</li>
        <li>Abra o menu de ferramentas pelo ícone da extensão. O aviso “Falta liberar a atualização” deve ter sumido.</li>
      </ol>
      <button id="abrir-opcao" class="principal">Abrir a opção</button>
      <p>A opção vale para todos os sites, mas cada um só acessa a pasta que você escolher e permitir.</p>
    </section>

    <section id="passos" hidden>
      <ul>
        <li>Atualize <strong>sem ligação em andamento</strong>. As ferramentas param nas páginas abertas até você apertar F5.</li>
        <li>Deixe o <strong>Modo do desenvolvedor</strong> ligado na página de extensões. Sem ele, o navegador desativa a extensão no meio da atualização.</li>
        <li id="primeira" hidden>Na primeira vez, escolha a <strong>pasta instalada</strong>, a que tem o arquivo manifest.json, e permita a edição.</li>
      </ul>
      <button id="atualizar" class="principal">Atualizar agora</button>
      <button id="trocar" hidden>Escolher outra pasta</button>
    </section>
    <button id="conferir" hidden>Verificar de novo</button>

    <progress id="progresso" max="1" value="0" aria-label="Progresso da atualização" hidden></progress>
    <p id="mensagem" role="status"></p>
    <p><a href="menu.html?lista=1">‹ Ferramentas</a></p>
  </main>`;

  const { banco } = PastaLembrada;
  const $ = (id) => document.getElementById(id);
  const { name: NOME, version: INSTALADA } = chrome.runtime.getManifest();
  const veioDe = new URLSearchParams(location.search).get("feito");
  let lembrada = null; // carregada ao abrir a tela, para o clique não precisar esperar

  function dizer(texto, erro = false) {
    $("mensagem").textContent = texto;
    $("mensagem").classList.toggle("erro", erro);
  }

  // Sem acesso a pastas não há como atualizar. No Brave a própria pessoa libera; fora dele, é bloqueio da empresa ou do computador.
  function mostrarBloqueio() {
    if (navigator.brave) {
      $("titulo").textContent = "Libere a atualização no Brave";
      $("liberar").hidden = false;
    } else {
      $("titulo").textContent = "Atualização bloqueada";
      dizer("Este navegador está bloqueando a atualização pela extensão. Avise a Supervisão.", true);
    }
  }

  async function conferir() {
    $("conferir").hidden = true;
    dizer("");
    let info;
    try {
      info = await Origem.conferir(chrome);
    } catch (e) {
      $("titulo").textContent = "Não foi possível verificar a versão";
      $("conferir").hidden = false;
      dizer("Confira a internet e tente de novo. Se continuar, avise a Supervisão.", true);
      return;
    }
    const nova = Origem.nova(info, INSTALADA);
    $("titulo").textContent = nova ? `Versão ${nova} disponível` : `A ${NOME} está atualizada`;
    if (!nova) return;
    $("primeira").hidden = !!lembrada;
    $("trocar").hidden = !lembrada;
    $("passos").hidden = false;
  }

  // Precisa ser a primeira espera depois do clique: o navegador só aceita o pedido vindo dele.
  async function obterPasta(outra) {
    if (lembrada && !outra) {
      if ((await lembrada.requestPermission({ mode: "readwrite" })) === "granted") return lembrada;
      throw Object.assign(new Error("negado"), { name: "NotAllowedError" });
    }
    return window.showDirectoryPicker({ id: "etecc-extensao", mode: "readwrite" });
  }

  async function baixar() {
    let r;
    try {
      r = await fetch(Origem.ZIP, { cache: "no-store", signal: AbortSignal.timeout(120000) });
      if (r.ok) return await r.arrayBuffer();
    } catch (e) { /* mesma orientação */ }
    throw new Error("Não foi possível baixar a versão nova. Nada foi alterado. Confira a internet e tente de novo.");
  }

  async function atualizar(outra) {
    const travar = (sim) => { $("atualizar").disabled = $("trocar").disabled = sim; };
    travar(true);
    dizer("");
    try {
      const pasta = await obterPasta(outra);
      // Duas abas gravando juntas misturariam os arquivos.
      await navigator.locks.request("etecc-atualizacao", { ifAvailable: true }, async (vez) => {
        if (!vez) throw new Error("Já há uma atualização em andamento em outra aba.");
        dizer("Baixando a versão nova…");
        const arquivos = await Pacote.abrir(await baixar());
        const { versao } = Pacote.validar(arquivos, INSTALADA);
        dizer("Gravando os arquivos. Não feche esta página.");
        $("progresso").hidden = false;
        await Gravador.gravar({
          pasta, arquivos, versao, nome: NOME,
          lerInstalado: async (c) => (await fetch(chrome.runtime.getURL(c), { cache: "no-store" })).text(),
          aoProgresso: (p) => { $("progresso").value = p; },
        });
        await banco("readwrite", (s) => s.put(pasta, "pasta")).catch(() => {}); // sem isso, só pergunta a pasta de novo
        await chrome.storage.local.set({ "etecc:atualizando": INSTALADA });
      });
      chrome.runtime.reload(); // fecha esta tela; o background reabre com o resultado
    } catch (e) {
      $("progresso").hidden = true;
      if (e.name === "AbortError") dizer("Nenhuma pasta escolhida. Nada foi alterado.");
      else if (e.name === "NotAllowedError") dizer("O navegador não recebeu permissão para editar a pasta. Clique em “Atualizar agora” e permita a edição.", true);
      else dizer(e.message, true);
      $("trocar").hidden = false;
      travar(false);
    }
  }

  $("atualizar").addEventListener("click", () => atualizar(false));
  $("trocar").addEventListener("click", () => atualizar(true));
  $("conferir").addEventListener("click", conferir);
  $("abrir-opcao").addEventListener("click", () => chrome.tabs.create({ url: "brave://flags/#file-system-access-api" }));

  (async () => {
    document.title = `Atualização da ${NOME}`;
    $("versoes").textContent = `Versão instalada: ${INSTALADA}`;
    if (veioDe) {
      const mudou = Pacote.comparar(INSTALADA, veioDe) > 0;
      $("titulo").textContent = mudou ? `Atualizada para a versão ${INSTALADA}` : "A versão não mudou";
      dizer(mudou ? "Aperte F5 nas páginas de trabalho que já estavam abertas." : "Os arquivos foram gravados, mas o navegador continua na versão anterior. Avise a Supervisão.", !mudou);
      history.replaceState(null, "", location.pathname); // um F5 aqui volta a conferir a versão
      return;
    }
    if (typeof window.showDirectoryPicker !== "function") { mostrarBloqueio(); return; }
    lembrada = (await banco("readonly", (s) => s.get("pasta")).catch(() => null)) || null;
    await conferir();
  })();
}

if (typeof module !== "undefined") module.exports = { Pacote, Origem, Gravador };
