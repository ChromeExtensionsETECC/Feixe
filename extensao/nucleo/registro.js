// Liga e desliga as ferramentas: registra no navegador só os scripts das que estão ligadas.
(function (g) {
  "use strict";
  const LIGADAS = "etecc:ligadas", ERROS = "etecc:erros";

  function criar(chrome, ferramentas) {
    // Uma operação por vez: duas mudanças seguidas não se atropelam.
    let fila = Promise.resolve();
    const naFila = (acao) => {
      const p = fila.then(acao);
      fila = p.catch(() => {});
      return p;
    };

    async function estado() {
      const s = await chrome.storage.local.get([LIGADAS, ERROS]);
      return { ligadas: s[LIGADAS] || {}, erros: s[ERROS] || {} };
    }

    async function gravar(id, ligada) {
      const { ligadas } = await estado();
      await chrome.storage.local.set({ [LIGADAS]: { ...ligadas, [id]: ligada } });
    }

    async function sincronizar() {
      const { ligadas, erros: errosAntes } = await estado();
      const ativas = [];
      for (const f of ferramentas) {
        if (!ligadas[f.id]) continue;
        if (f.acessoExtra && !(await chrome.permissions.contains({ origins: f.acessoExtra }))) await gravar(f.id, false);
        else ativas.push(f);
      }

      const registrados = new Set((await chrome.scripting.getRegisteredContentScripts()).map((s) => s.id));
      const desejados = new Set(ativas.flatMap((f) => f.scripts.map((s) => s.id)));
      const sobras = [...registrados].filter((id) => !desejados.has(id));
      if (sobras.length) await chrome.scripting.unregisterContentScripts({ ids: sobras });

      // Atualiza no lugar em vez de remover e registrar: uma página aberta no meio ficaria sem a ferramenta.
      const erros = {};
      for (const f of ativas) {
        const antigos = f.scripts.filter((s) => registrados.has(s.id)), novos = f.scripts.filter((s) => !registrados.has(s.id));
        try {
          if (antigos.length) await chrome.scripting.updateContentScripts(antigos);
          if (novos.length) await chrome.scripting.registerContentScripts(novos);
        } catch (e) {
          erros[f.id] = e.message;
        }
      }
      if (JSON.stringify(erros) !== JSON.stringify(errosAntes)) await chrome.storage.local.set({ [ERROS]: erros });
    }

    return {
      estado,
      definir: (id, ligada) => naFila(() => gravar(id, ligada)),
      aplicar: () => naFila(sincronizar),
    };
  }

  g.Registro = { criar };
  if (typeof module !== "undefined") module.exports = g.Registro;
})(globalThis);
