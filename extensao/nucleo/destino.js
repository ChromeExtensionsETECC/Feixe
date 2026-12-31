// Decide o que o ícone da extensão abre, conforme a página e as ferramentas ligadas.
(function (g) {
  "use strict";
  const { FERRAMENTAS } = typeof require === "function" ? require("./catalogo.js") : g.Catalogo;
  const escapar = (t) => t.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

  // Mesmas regras de "matches" do navegador: esquema://domínio/caminho, com *
  function paraRegex(padrao) {
    const [, esquema, dominio, caminho] = padrao.match(/^(\*|https?):\/\/([^/]+)(\/.*)$/);
    const e = esquema === "*" ? "https?" : esquema;
    const d = dominio === "*" ? "[^/]+" : dominio.startsWith("*.") ? "(?:[^/]+\\.)?" + escapar(dominio.slice(2)) : escapar(dominio);
    return new RegExp(`^${e}://${d}${escapar(caminho).replace(/\*/g, ".*")}$`);
  }
  const casa = (url, padroes) => !!url && padroes.some((p) => paraRegex(p).test(url));

  function para(url, ligadas) {
    const f = FERRAMENTAS.find((f) => ligadas.includes(f.id) && f.abreEm && casa(url, f.abreEm));
    return f ? f.config : null;
  }

  g.Destino = { para, casa };
  if (typeof module !== "undefined") module.exports = g.Destino;
})(globalThis);
