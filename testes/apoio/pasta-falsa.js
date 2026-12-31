// Pasta em memória com o comportamento que importa do navegador: createWritable só vale depois do close().
module.exports = function pastaFalsa(inicial = {}, falha = () => {}) {
  const arquivos = new Map(Object.entries(inicial)), gravados = [];
  const texto = (d) => (typeof d === "string" ? d : new TextDecoder().decode(d));
  const pasta = (base) => ({
    async getDirectoryHandle(n) { return pasta(base + n + "/"); },
    async getFileHandle(n, { create } = {}) {
      const c = base + n;
      if (!create && !arquivos.has(c)) throw Object.assign(new Error("não existe"), { name: "NotFoundError" });
      return {
        getFile: async () => ({ text: async () => arquivos.get(c) }),
        async createWritable() {
          falha("abrir", c);
          let t = "";
          return { write: async (d) => { t += texto(d); }, abort: async () => {}, close: async () => { falha("fechar", c); arquivos.set(c, t); gravados.push(c); } };
        },
      };
    },
  });
  return { arquivos, gravados, raiz: pasta("") };
};
