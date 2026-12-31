// chrome de mentira, em memória, só com o que o núcleo usa. Copia o que o navegador real recusa:
// registrar um id repetido, atualizar ou remover um id que não existe.
module.exports = function chromeFalso({ storage = {}, permitidos = [], falha = () => false } = {}) {
  const dados = { ...storage }, registrados = new Map(), acesso = new Set(permitidos), chamadas = [];
  let emCurso = 0;
  const pausa = () => { emCurso++; return new Promise((r) => setTimeout(() => { emCurso--; r(); }, 1)); }; // o navegador responde depois
  // Termina quando nenhuma chamada está pendente nem foi seguida de outra: não depende da velocidade do computador.
  const quieto = async () => { for (let livre = 0; livre < 5; livre = emCurso ? 0 : livre + 1) await new Promise((r) => setTimeout(r, 1)); };
  const exige = (lista, deveExistir) => {
    for (const s of lista) if (registrados.has(s.id) !== deveExistir) throw new Error("id inválido: " + s.id);
    if (lista.some(falha)) throw new Error("arquivo não carregou");
  };
  return {
    dados, registrados, acesso, chamadas, quieto,
    ids: () => [...registrados.keys()].sort(),
    storage: { local: {
      async get(chaves) { await pausa(); return structuredClone(Object.fromEntries([].concat(chaves).filter((k) => k in dados).map((k) => [k, dados[k]]))); },
      async set(o) { await pausa(); Object.assign(dados, structuredClone(o)); },
    } },
    permissions: { async contains({ origins }) { await pausa(); return origins.every((o) => acesso.has(o)); } },
    scripting: {
      async getRegisteredContentScripts() { await pausa(); return [...registrados.values()]; },
      async registerContentScripts(l) { await pausa(); chamadas.push("registrar"); exige(l, false); l.forEach((s) => registrados.set(s.id, s)); },
      async updateContentScripts(l) { await pausa(); chamadas.push("atualizar"); exige(l, true); l.forEach((s) => registrados.set(s.id, s)); },
      async unregisterContentScripts({ ids }) { await pausa(); chamadas.push("remover"); exige(ids.map((id) => ({ id })), true); ids.forEach((id) => registrados.delete(id)); },
    },
  };
};
