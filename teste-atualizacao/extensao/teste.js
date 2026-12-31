"use strict";
const $ = (id) => document.getElementById(id);
const versao = chrome.runtime.getManifest().version;
const temPastas = typeof window.showDirectoryPicker === "function";
const historico = JSON.parse(localStorage.getItem("historico") || "[]");
const salvar = () => localStorage.setItem("historico", JSON.stringify(historico));
const base = {};

// A pasta escolhida fica guardada no IndexedDB, como nos atualizadores atuais.
function banco(modo, acao) {
  return new Promise((ok, erro) => {
    const r = indexedDB.open("teste-atualizacao", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onerror = () => erro(r.error);
    r.onsuccess = () => {
      const q = acao(r.result.transaction("kv", modo).objectStore("kv"));
      q.onsuccess = () => { r.result.close(); ok(q.result); };
      q.onerror = () => { r.result.close(); erro(q.error); };
    };
  });
}

function mostrar() {
  const linhas = Object.entries(base).map(([k, v]) => `${k}: ${v}`);
  linhas.push("", "Tentativas:");
  if (!historico.length) linhas.push("nenhuma ainda");
  for (const h of historico) linhas.push(`${h.quando} | ${h.de} -> ${h.para || "?"} | pasta ${h.pasta || "?"} | ${h.resultado}`);
  $("relatorio").textContent = linhas.join("\n");
}

async function iniciar() {
  $("versao").textContent = versao;
  $("bloqueado").hidden = temPastas;
  $("liberado").hidden = !temPastas;

  // Só vale como sucesso quando o navegador já está rodando a versão nova.
  const ultima = historico[historico.length - 1];
  if (ultima && ultima.resultado === "recarregando") {
    ultima.resultado = versao === ultima.para ? "OK, versão nova em uso" : `FALHOU, continua na ${versao}`;
    $("aviso").textContent = versao === ultima.para ? `Funcionou: atualizada para a ${versao}.` : "Os arquivos foram gravados, mas a versão não mudou.";
    salvar();
  }

  const brave = !!(navigator.brave && (await navigator.brave.isBrave().catch(() => false)));
  base["Navegador"] = (brave ? "Brave" : /Edg\//.test(navigator.userAgent) ? "Edge" : "Chrome ou outro") +
    ", base " + ((navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || "?");
  base["Versão da extensão"] = versao;
  base["Acesso a pastas"] = temPastas ? "liberado" : "BLOQUEADO";
  base["Mini-telefone (janela flutuante)"] = "documentPictureInPicture" in window ? "disponível" : "indisponível";
  const pasta = await banco("readonly", (s) => s.get("pasta")).catch(() => null);
  base["Pasta lembrada"] = pasta ? `sim, permissão: ${await pasta.queryPermission({ mode: "readwrite" })}` : "não";
  try {
    const r = await fetch("https://raw.githubusercontent.com/ChromeExtensionsETECC/Extensao_Huggy/main/extension/manifest.json", { cache: "no-store" });
    base["Leitura do GitHub"] = r.ok ? "OK" : "erro " + r.status;
  } catch (e) { base["Leitura do GitHub"] = "FALHOU: " + e.message; }
  mostrar();
}

async function atualizar(outra) {
  const h = { quando: new Date().toLocaleString("pt-BR"), de: versao };
  $("atualizar").disabled = $("trocar").disabled = true;
  try {
    let pasta = outra ? null : await banco("readonly", (s) => s.get("pasta"));
    h.pasta = pasta ? "lembrada" : "escolhida agora";
    if (pasta) {
      let p = await pasta.queryPermission({ mode: "readwrite" });
      h.pasta += `, permissão ${p}`;
      if (p !== "granted") { p = await pasta.requestPermission({ mode: "readwrite" }); h.pasta += ` -> ${p}`; }
      if (p !== "granted") throw new Error("Permissão de edição negada.");
    } else {
      pasta = await window.showDirectoryPicker({ id: "etecc-teste", mode: "readwrite" });
    }
    h.para = await Atualizador.atualizar(pasta, versao, async (c) => (await fetch(chrome.runtime.getURL(c), { cache: "no-store" })).text());
    await banco("readwrite", (s) => s.put(pasta, "pasta"));
    h.resultado = "recarregando";
    historico.push(h); salvar(); mostrar();
    $("aviso").textContent = "Gravado. Recarregando a extensão…";
    setTimeout(() => chrome.runtime.reload(), 1000);
  } catch (e) {
    h.resultado = e.name === "AbortError" ? "cancelado" : "ERRO: " + e.message;
    historico.push(h); salvar(); mostrar();
    $("aviso").textContent = h.resultado;
    $("atualizar").disabled = $("trocar").disabled = false;
  }
}

$("atualizar").addEventListener("click", () => atualizar(false));
$("trocar").addEventListener("click", () => atualizar(true));
$("flags").addEventListener("click", () => chrome.tabs.create({ url: "brave://flags/#file-system-access-api" }));
$("copiar").addEventListener("click", async () => {
  await navigator.clipboard.writeText($("relatorio").textContent);
  $("aviso").textContent = "Resultado copiado.";
});
iniciar();
