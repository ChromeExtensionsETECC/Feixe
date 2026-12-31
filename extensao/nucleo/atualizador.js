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
:root { --vermelho: #e30613; --linha: #2b2b30; --apoio: #b4b4bb; --texto: #f6f6f7; color-scheme: dark; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body { display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 24px; background: #0a0a0b; color: var(--texto); font: 15.5px/1.5 "Red Hat Display", Poppins, "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; }
:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
main { width: min(100%, 580px); padding: 44px 48px 28px; border: 1px solid var(--linha); border-radius: 24px; background: #0e0e10; text-align: center; }
@media (max-width: 520px) { main { padding: 32px 22px 22px; } }

#simbolo { display: block; width: 92px; height: 100px; margin: 0 auto 24px; fill: none; stroke-width: 8.4; stroke-linecap: round; }
#simbolo circle { fill: #fff; }
#simbolo .pulso { stroke: #fff; stroke-width: 3; stroke-dasharray: .16 1.4; stroke-dashoffset: .2; opacity: 0; }
[data-estado=trabalhando] .pulso { opacity: .9; animation: correr 1.5s calc(var(--i) * .14s) cubic-bezier(.45, .1, .5, 1) infinite; }
@keyframes correr { from { stroke-dashoffset: .2; } 80%, to { stroke-dashoffset: -1.05; } }

h1 { margin: 0; font-size: 28px; line-height: 1.2; letter-spacing: -.015em; text-wrap: balance; }
main p { margin: 0 0 16px; }
#versoes { margin: 8px 0 26px; color: var(--apoio); font-variant-numeric: tabular-nums; }
main ul, main ol { margin: 0 0 26px; padding: 0; list-style: none; text-align: left; }
main li { position: relative; padding: 13px 0 13px 28px; border-top: 1px solid var(--linha); }
main li:last-of-type { border-bottom: 1px solid var(--linha); }
main ul li::before { content: ""; position: absolute; left: 4px; top: 21px; width: 8px; height: 8px; border-radius: 50%; background: var(--vermelho); }
main ol { counter-reset: passo; }
main ol li { counter-increment: passo; padding-left: 40px; }
main ol li::before { content: counter(passo); position: absolute; left: 0; top: 12px; width: 26px; height: 26px; border-radius: 50%; background: var(--vermelho); color: #fff; font-size: 14px; font-weight: 700; line-height: 26px; text-align: center; }
#liberar p { color: var(--apoio); }
#liberar p strong { color: var(--texto); }

button { margin: 0 4px 16px; padding: 12px 22px; border: 1px solid #77777f; border-radius: 10px; background: transparent; color: #fff; font: inherit; font-weight: 600; cursor: pointer; transition: background .15s, transform .1s; }
button:hover { background: #26262b; }
button:active { transform: scale(.98); }
button.principal { border-color: var(--vermelho); background: var(--vermelho); }
button.principal:hover { background: #f0101e; }
button:disabled { opacity: .5; cursor: default; transform: none; }

/* andamento: o feixe se acende da esquerda para a direita, com a luz na ponta de cada fibra */
#andamento { margin: 4px 0 20px; }
#porcento { display: block; margin-bottom: 14px; font-size: 60px; font-weight: 700; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
#progresso { display: grid; gap: 5px; }
#progresso i { height: 5px; border-radius: 3px; background: #26262b; }
#progresso b { display: block; position: relative; width: 0; min-width: 5px; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #c20410, #f0101e 55%, #ff4a55); transition: width .15s linear; }
#progresso b::after { content: ""; position: absolute; right: 0; top: 0; width: 5px; height: 5px; border-radius: 50%; background: #fff; box-shadow: 0 0 8px 1px #ff4a55; }

#mensagem { min-height: 24px; text-wrap: balance; }
#mensagem.erro { color: #ff8a92; }
#voltar { display: inline-block; padding: 4px 8px; color: var(--apoio); font-size: 14.5px; text-underline-offset: 4px; }
#voltar:hover { color: var(--texto); }
@media (prefers-reduced-motion: reduce) { *, ::before, ::after { transition: none !important; animation: none !important; } [data-estado] .pulso { opacity: 0; } }
` }));
  const FIBRAS = ["M30 108V58A34 34 0 0 1 64 24H99", "M41 108V58A23 23 0 0 1 64 35H105", "M52 108V58A12 12 0 0 1 64 46H96", "M63 108V91A23 23 0 0 1 86 68H98", "M74 108V91A12 12 0 0 1 86 79H104"];
  const PONTAS = [[99, 24], [105, 35], [96, 46], [98, 68], [104, 79]];
  document.body.innerHTML = `
  <main data-estado="trabalhando">
    <svg id="simbolo" viewBox="24 18 88 96" aria-hidden="true">
      <defs><linearGradient id="luz" gradientUnits="userSpaceOnUse" x1="30" y1="112" x2="106" y2="24"><stop offset="0" stop-color="#c20410"/><stop offset=".55" stop-color="#f0101e"/><stop offset="1" stop-color="#ff4a55"/></linearGradient></defs>
      ${FIBRAS.map((d, i) => `<path d="${d}" stroke="url(#luz)"/><path class="pulso" pathLength="1" d="${d}" style="--i:${i}"/><circle cx="${PONTAS[i][0]}" cy="${PONTAS[i][1]}" r="2.7"/>`).join("")}
    </svg>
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

    <div id="andamento" hidden>
      <strong id="porcento" aria-hidden="true">0%</strong>
      <div id="progresso" role="progressbar" aria-label="Progresso da atualização" aria-valuemin="0" aria-valuemax="100">${"<i><b></b></i>".repeat(5)}</div>
    </div>
    <p id="mensagem" role="status"></p>
    <a id="voltar" href="menu.html?lista=1">‹ Ferramentas</a>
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

  // conferindo e gravando, a luz corre pelo símbolo
  const estado = (e) => { document.querySelector("main").dataset.estado = e; };

  // As cinco fibras andam em ritmos um pouco diferentes e chegam juntas ao fim. O número é o andamento exato.
  function progredir(p) {
    const inteiro = Math.floor(p * 100);
    $("porcento").textContent = inteiro + "%";
    $("progresso").setAttribute("aria-valuenow", inteiro);
    [1, 1.18, 1.06, 1.28, 1.12].forEach((e, i) => { $("progresso").children[i].firstChild.style.width = p ** e * 100 + "%"; });
  }

  // Sem acesso a pastas não há como atualizar. No Brave a própria pessoa libera; fora dele, é bloqueio da empresa ou do computador.
  function mostrarBloqueio() {
    estado("parado");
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
    estado("trabalhando");
    let info;
    try {
      info = await Origem.conferir(chrome);
    } catch (e) {
      estado("parado");
      $("titulo").textContent = "Não foi possível verificar a versão";
      $("conferir").hidden = false;
      dizer("Confira a internet e tente de novo. Se continuar, avise a Supervisão.", true);
      return;
    }
    const nova = Origem.nova(info, INSTALADA);
    estado("parado");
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
        $("passos").hidden = true;
        estado("trabalhando");
        dizer("Baixando a versão nova…");
        const arquivos = await Pacote.abrir(await baixar());
        const { versao } = Pacote.validar(arquivos, INSTALADA);
        dizer("Gravando os arquivos. Não feche esta página.");
        progredir(0);
        $("andamento").hidden = false;
        await Gravador.gravar({
          pasta, arquivos, versao, nome: NOME,
          lerInstalado: async (c) => (await fetch(chrome.runtime.getURL(c), { cache: "no-store" })).text(),
          aoProgresso: progredir,
        });
        await banco("readwrite", (s) => s.put(pasta, "pasta")).catch(() => {}); // sem isso, só pergunta a pasta de novo
        await chrome.storage.local.set({ "etecc:atualizando": INSTALADA });
      });
      chrome.runtime.reload(); // fecha esta tela; o background reabre com o resultado
    } catch (e) {
      estado("parado");
      $("andamento").hidden = true;
      $("passos").hidden = false;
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
      estado("parado");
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
