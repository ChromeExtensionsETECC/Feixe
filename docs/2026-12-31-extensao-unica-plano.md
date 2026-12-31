# Feixe, extensão única: plano de construção

> **Para quem executa:** SUB-SKILL OBRIGATÓRIA: `superpowers:subagent-driven-development` ou `superpowers:executing-plans`, tarefa por tarefa. Marque os passos (`- [ ]`).

**Objetivo:** juntar as 4 extensões do suporte em uma, com liga/desliga por ferramenta e atualização pela própria extensão em Chrome, Edge e Brave.

**Arquitetura:** um núcleo lê um catálogo de ferramentas e registra na página só os scripts das que estão ligadas (`chrome.scripting.registerContentScripts`). Cada ferramenta fica na sua pasta, com o mínimo de alteração. O atualizador baixa um ZIP do GitHub e grava na pasta instalada.

**Tecnologia:** JavaScript puro, Manifest V3, sem build e sem dependências. Testes com `node --test` (Node 26 já instalado).

**Projeto:** [2026-12-31-extensao-unica-design.md](2026-12-31-extensao-unica-design.md)

## Resumo para a Supervisão

| Etapa | Entrega | Depende do teste no Brave? |
|---|---|---|
| 1 a 4 | Extensão com as 5 ferramentas e o menu | Não |
| 5 | Atualização pela extensão | **Sim, na parte do Brave** |
| 6 | Testes no navegador com páginas fictícias | Não |
| 7 | Pacote, manual e piloto | **Sim** |

- Precisa do seu OK, quando chegar a hora: criar o repositório no GitHub e publicar.
- Precisa de você: testar com login nos sistemas reais e escolher o piloto.
- Nenhuma etapa altera os repositórios nem as extensões atuais.

## Regras gerais

- `minimum_chrome_version`: `116`. Navegadores: Chrome, Edge e Brave.
- Tudo desligado na primeira abertura. Atendimento automático do SIP desligado por padrão.
- Ferramenta desligada não tem script nem CSS carregado na página.
- Nunca recarregar a página do operador automaticamente; mostrar "Aperte F5 nesta página".
- Permissões: `storage`, `alarms`, `notifications`, `activeTab`, `clipboardWrite`, `scripting`. O acesso `*://*/*` fica só em `optional_host_permissions`.
- Só dados fictícios em código, teste e log. Nenhum teste automático acessa MK, Huggy, Native ou AutoISP.
- Textos em português; menu com `#e30613` sobre `#0a0a0b`.
- Nome: **Feixe**. A pasta local continua `ETECC_Ferramentas`. O nome aparece só no `manifest.json`; as telas leem de `chrome.runtime.getManifest().name`.
- Commits só locais. Criar repositório remoto ou enviar código exige confirmação da Supervisão.

## Já verificado em 31/12/2026 (Chrome e Edge 159)

- Registrar JS, CSS e script no mundo `MAIN` por código funciona; ao cancelar o registro, nada é carregado.
- A fonte da Huggy carrega por `chrome-extension://__MSG_@@extension_id__/ferramentas/...`.
- Um arquivo inexistente faz só aquele registro falhar.
- Um script pode ser registrado sem permissão para o site; ele só não roda.
- Páginas fictícias podem responder nos endereços reais, sem rede, por `Fetch.fulfillRequest`.
- Com o Modo do desenvolvedor desligado, o Chrome desativa a extensão quando ela se recarrega.

## Pontos de atenção na revisão

Situações que o projeto não detalha e que mais podem atrapalhar. Cada uma tem teste na tarefa indicada.

1. **Atualização interrompida** (internet cai ou gravação falha): a versão instalada não muda e a tela orienta a tentar de novo (Tarefa 5).
2. **Pessoa escolhe outra cópia da pasta:** nada além da marca é gravado e a mensagem explica o erro (Tarefa 5).
3. **Pessoa nega o acesso pedido pela limpeza Huawei**, ou retira depois: o botão volta para desligado (Tarefa 3).
4. **Extensão atualizada com ferramentas ligadas:** o navegador apaga os registros, e o núcleo refaz sem mexer nas escolhas (Tarefa 2).
5. **Uma ferramenta falha ao registrar:** as outras funcionam e o menu mostra qual falhou (Tarefa 2).

## Arquivos

```
ETECC_Ferramentas/
  extensao/
    manifest.json
    icons/                  icon16, 32, 48 e 128
    nucleo/
      catalogo.js           lista das ferramentas (única fonte)
      registro.js           liga/desliga os scripts no navegador
      destino.js            decide o que o ícone abre
      background.js         eventos do navegador
      menu.html .css .js    tela de ferramentas
      voltar.js             botão "Ferramentas" nas telas das ferramentas
      atualizador.js        consulta, pacote, gravação e tela, em um arquivo só
      atualizar.html .js    tela de atualização
      marca.txt             prova que a pasta escolhida é a instalada
    ferramentas/
      os-rapido/  mk-atalhos/  huggy-ui/  sip-booster/  huawei/
  testes/                   *.test.js, navegador/
  scripts/empacotar.cjs
  pacotes/                  ZIP atual e por versão
  README.md  CLAUDE.md  CHANGELOG.md
```

Os módulos do núcleo usam o formato do FastOS: função imediata que publica um objeto em `globalThis` e, se existir, em `module.exports`. Assim servem ao background, às telas e ao Node.

---

### Tarefa 1: Trazer as ferramentas e montar o catálogo

**Arquivos:** criar `extensao/manifest.json`, `extensao/icons/`, `extensao/nucleo/catalogo.js`, `extensao/nucleo/background.js` (vazio), `extensao/ferramentas/*`, `testes/catalogo.test.js`; copiar `huawei.test.js` e `mk-os.test.js` para `testes/`, ajustando o caminho do `require`.

**Produz:** `Catalogo.FERRAMENTAS`, lista de:
```js
{ id, nome, descricao, versao, config /* caminho ou null */, sites /* string[] */,
  acessoExtra /* string[] ou null */, recurso /* { api, aviso } ou null */,
  scripts: [{ id, matches, js, css, runAt, world, allFrames }] }
```
Os `id` são `os-rapido`, `mk-atalhos`, `huggy-ui`, `sip-booster` e `huawei`. O `id` de cada script começa com o da ferramenta e um hífen (`huggy-ui-tema`). Caminhos partem da raiz da extensão. `sites` contém os `matches` da ferramenta, sem repetição.

| id | versão | config | scripts copiados de |
|---|---|---|---|
| `os-rapido` | 0.22.0 | `ferramentas/os-rapido/popup.html` | 5 blocos do manifest do FastOS (MK ×2, AutoISP, Huggy, Native) e o do Service Desk |
| `mk-atalhos` | 1.0.0 | `ferramentas/mk-atalhos/popup.html` | 2 blocos do `Extensao_MK` |
| `huggy-ui` | 1.2.0 | `null` | 3 blocos do `Extensao_Huggy` |
| `sip-booster` | 0.8.1 | `ferramentas/sip-booster/options.html` | 5 blocos do ZIP do SIP |
| `huawei` | 0.22.0 | `null` | bloco `huawei.js` do FastOS; `acessoExtra: ["*://*/*"]` |

- `matches`, `runAt`, `world` e `allFrames` ficam iguais aos originais. Exceção: `http://localhost:3000/*` sai do Service Desk, por ser endereço de desenvolvimento.
- `sip-booster.recurso` = `{ api: "documentPictureInPicture", aviso: "Mini-telefone indisponível neste navegador" }`.

- [ ] **Passo 1:** `git init` em `ETECC_Ferramentas`. Clonar de novo os 4 repositórios fora do projeto e copiar para `ferramentas/`: `FastOS/extensao`, `Extensao_MK`, `Extensao_Huggy/extension` e o conteúdo de `SIP-Agent-Booster.zip`. Mover `huawei.js` para `ferramentas/huawei/`. Não copiar os `manifest.json`, os READMEs, nem os atualizadores: `atualizar.*` (FastOS); `background.js`, `update*`, `popup.*` e `ui.css` (Huggy).
- [ ] **Passo 2:** commit "Importa as ferramentas sem alteração", com as versões e os commits de origem na mensagem.
- [ ] **Passo 3:** escrever `testes/catalogo.test.js`:

```js
test("cinco ferramentas, na ordem do menu", () =>
  assert.deepEqual(FERRAMENTAS.map((f) => f.id), ["os-rapido", "mk-atalhos", "huggy-ui", "sip-booster", "huawei"]));
test("todo arquivo citado existe", () => {
  for (const f of FERRAMENTAS) for (const s of f.scripts) for (const a of [...s.js, ...(s.css || [])])
    assert.ok(fs.existsSync(path.join(EXT, a)), a);
});
test("ids de script são únicos e começam com o id da ferramenta", () => {
  const ids = FERRAMENTAS.flatMap((f) => f.scripts.map((s) => { assert.ok(s.id.startsWith(f.id + "-")); return s.id; }));
  assert.equal(new Set(ids).size, ids.length);
});
test("todo site, menos o da Huawei, está em host_permissions", () => {
  for (const f of FERRAMENTAS.filter((f) => !f.acessoExtra)) for (const m of f.sites) assert.ok(manifest.host_permissions.includes(m), m);
});
test("acesso a todos os sites é só opcional", () => {
  assert.deepEqual(manifest.optional_host_permissions, ["*://*/*"]);
  assert.ok(!manifest.host_permissions.includes("*://*/*"));
  assert.equal(manifest.content_scripts, undefined);
});
```
- [ ] **Passo 4:** `node --test testes/*.test.js` → falha por falta do catálogo.
- [ ] **Passo 5:** escrever o catálogo e o manifest: versão `1.0.0`, popup `nucleo/menu.html`, background `nucleo/background.js`, comando `_execute_action` em `Alt+Shift+O`, `web_accessible_resources` só para a fonte da Huggy. `host_permissions` = sites das ferramentas, mais os endereços de consulta que o FastOS já usa (Firestore, Nominatim, Google Maps), mais `https://raw.githubusercontent.com/ChromeExtensionsETECC/*`. Nome `Feixe`. Ícones: `marca/feixe-icone-*.png`, copiados como `icon16`, `32`, `48` e `128`. Logo do menu: `marca/feixe-logo-fundo-escuro.svg`.
- [ ] **Passo 6:** rodar de novo → tudo passa, inclusive os 23 testes trazidos do FastOS. Commit.

---

### Tarefa 2: Ligar e desligar

**Arquivos:** criar `nucleo/registro.js` e `testes/registro.test.js`; escrever `nucleo/background.js`.

**Consome:** `Catalogo.FERRAMENTAS`.
**Produz:**
- `Registro.criar(chrome, ferramentas) → { aplicar(): Promise<void>, definir(id, ligada): Promise<void>, estado(): Promise<{ ligadas: {[id]: boolean}, erros: {[id]: string} }> }`
- `chrome.storage.local`: `etecc:ligadas` (escolhas) e `etecc:erros`.

`aplicar()` compara o que deveria estar registrado com `getRegisteredContentScripts()`: atualiza os que já existem, registra os que faltam e remove os que sobram. Nunca remove tudo para registrar de novo, porque uma página aberta nesse intervalo ficaria sem a ferramenta. Cada ferramenta usa sua própria chamada. Chamadas simultâneas entram em fila. `definir` só grava a escolha; quem chama `aplicar()` é o background, ao ver a mudança no storage.

- [ ] **Passo 1:** escrever os testes com um `chrome` falso em memória:

```js
test("nada ligado: nada registrado");                       // registrados → []
test("ligar registra só os scripts daquela ferramenta");    // ids → os de mk-atalhos
test("desligar remove só os daquela ferramenta e mantém as configurações dela"); // storage "cor" intacto
test("depois de atualizar, refaz os registros sem mudar as escolhas"); // limpa registrados, aplicar(), ids voltam
test("falha em uma ferramenta não impede as outras");       // registrar huggy-ui rejeita; mk-atalhos registrado; erros["huggy-ui"] preenchido
test("erro some quando a ferramenta volta a registrar");    // erros → {}
test("ligar e desligar em seguida termina desligado");      // sem await entre as duas; registrados → []
```
- [ ] **Passo 2:** rodar → falha. **Passo 3:** implementar `registro.js`. **Passo 4:** rodar → passa.
- [ ] **Passo 5:** escrever `background.js`: `importScripts` do catálogo, do registro e dos dois backgrounds das ferramentas (O.S. Rápido e SIP); chamar `aplicar()` em `onInstalled`, em `onStartup` e quando `etecc:ligadas` mudar. No `onInstalled` com motivo `install`, abrir `nucleo/menu.html?lista=1` em aba.
- [ ] **Passo 6:** commit.

---

### Tarefa 3: Menu e botão do ícone

**Arquivos:** criar `nucleo/destino.js`, `menu.html`, `menu.css`, `menu.js`, `voltar.js` e `testes/destino.test.js`; alterar os três HTML de configuração para incluir `voltar.js`; alterar `background.js`.

**Consome:** `Catalogo.FERRAMENTAS`, `Registro`.
**Produz:** `Destino.para(url, ligadas) → caminho ou null` e `Destino.casa(url, padroes) → boolean`.

- [ ] **Passo 1:** escrever os testes. `P` = popup do O.S. Rápido:

```js
const T = [
  ["https://sac.eteccnet.com.br/mk/x", ["os-rapido", "mk-atalhos"], P],
  ["https://sac.eteccnet.com.br/mk/x", ["mk-atalhos"], "ferramentas/mk-atalhos/popup.html"],
  ["https://autoisp.eteccnet.com.br/", ["os-rapido"], P],
  ["https://service-desk-atualizado.vercel.app/", ["os-rapido"], P],
  ["https://eteccnet.native-infinity.com.br/a", ["os-rapido", "sip-booster"], "ferramentas/sip-booster/options.html"],
  ["https://eteccnet.native-infinity.com.br/a", ["os-rapido"], null],
  ["https://www.huggy.app/a", ["os-rapido", "huggy-ui"], null],
  ["https://exemplo.com/", ["os-rapido"], null],
  [undefined, ["os-rapido"], null],
  ["https://sac.eteccnet.com.br/mk/x", [], null],
];
test("casa aceita subdomínio e domínio puro", () => {
  assert.ok(casa("https://huggy.app/x", ["https://*.huggy.app/*"]));
  assert.ok(!casa("https://nao-huggy.app/x", ["https://*.huggy.app/*"]));
});
```
- [ ] **Passo 2:** rodar → falha. **Passo 3:** implementar `destino.js`. **Passo 4:** rodar → passa.
- [ ] **Passo 5:** montar o menu conforme o esboço do projeto, com 380 px de largura:
  - Ao abrir pelo ícone, ir para `Destino.para(...)` se houver; com `?lista=1`, sempre mostrar a lista.
  - Interruptores são `<button role="switch" aria-checked>`, usáveis pelo teclado.
  - Primeira vez, sem nada ligado: "Escolha as ferramentas que você quer usar."
  - Depois de mudar, se a aba atual casar com os `sites` da ferramenta: "Aperte F5 nesta página".
  - Com erro registrado: "Não foi possível ligar. Avise a Supervisão."
  - Se `recurso.api` não existir em `window`, mostrar `recurso.aviso`.
- [ ] **Passo 6:** ligar a Huawei: no clique, gravar `etecc:pendente = "huawei"` sem esperar e chamar `chrome.permissions.request`. O background liga a ferramenta em `permissions.onAdded` se houver pendência, porque o popup pode fechar durante o pedido. Negado: limpar a pendência e manter desligado. Em `permissions.onRemoved`, ou se o acesso não existir ao iniciar, gravar desligado. Desligar pelo menu também devolve o acesso com `permissions.remove`.
- [ ] **Passo 7:** acrescentar em `registro.test.js`:

```js
test("ferramenta com acesso extra só registra com a permissão concedida");
test("permissão retirada desliga a ferramenta");
```
- [ ] **Passo 8:** `voltar.js` põe no topo o link "Ferramentas" para `/nucleo/menu.html?lista=1`. Não aparece quando a URL tem `?aba=` (janelas avulsas de O.S.).
- [ ] **Passo 9:** rodar tudo → passa. Commit.

---

### Tarefa 4: Ajustes para as ferramentas conviverem

**Arquivos:** alterar os citados abaixo; criar `testes/convivencia.test.js`.

| Arquivo em `ferramentas/` | Mudança |
|---|---|
| `sip-booster/content.js` | `onChanged` chama `load` só com `area === "sync"` e `c.cfg` |
| `sip-booster/pip.js` | `onChanged` considera só `area === "sync"` |
| `sip-booster/background.js` | sem alerta, `text: null` para a aba voltar a mostrar o selo geral |
| `sip-booster/login.js`, `options.js` | versão da ferramenta no lugar de `getManifest().version` |
| `mk-atalhos/bridge.js` | `onChanged` só com `area === "local"` e chave presente em `DEFAULTS` |
| `huggy-ui/fonts.css` | caminho `ferramentas/huggy-ui/fonts/` |
| `huggy-ui/login.js` | versão da ferramenta |
| `os-rapido/popup.js` | janela avulsa em `ferramentas/os-rapido/popup.html?aba=`; versão da ferramenta; sem `checarVersaoNova`; "atualizar" abre `/nucleo/atualizar.html` |

A versão fica em uma constante `VERSAO_FERRAMENTA = "x.y.z"` dentro da função de cada arquivo que a mostra.

- [ ] **Passo 1:** escrever os testes. Os de comportamento rodam o arquivo real em `node:vm`, com `chrome`, `window` e `document` mínimos:

```js
test("MK Atalhos ignora gravação do O.S. Rápido");       // onChanged({ native: {} }, "local") → 0 postMessage novos
test("MK Atalhos reage à própria opção");                // onChanged({ cor: {} }, "local") → 1 postMessage
test("VERSAO_FERRAMENTA é igual à do catálogo");         // nos 4 arquivos que a mostram
test("nenhum getURL ou caminho aponta para arquivo inexistente"); // getURL("...") e src/href locais, descontando ?...
test("nenhuma ferramenta usa getManifest().version nem fala com o repositório antigo dela"); // fora do link de novidades da Huggy
test("ouvintes do SIP só aceitam a área sync");          // os dois onChanged contêm area === "sync"
test("SIP sem alerta devolve o selo geral à aba");         // mensagem badge com text "" → setBadgeText recebe text null
```
- [ ] **Passo 2:** rodar → falha. **Passo 3:** fazer as mudanças da tabela. **Passo 4:** rodar → passa. **Passo 5:** commit.

---

### Tarefa 5: Atualização pela extensão

> **Trava do Brave:** o Passo 7 só começa com o resultado de `teste-atualizacao/`. Se o teste falhar, parar aqui e levar a decisão do programa auxiliar à Supervisão. Os outros passos podem seguir.

**Arquivos:** criar `nucleo/pacote.js`, `origem.js`, `gravador.js`, `atualizar.html`, `atualizar.js`, `marca.txt`, `scripts/empacotar.cjs`, `testes/pacote.test.js` e `testes/gravador.test.js`; alterar `background.js` e `menu.js`.

**Produz:**
- `Pacote.comparar(a, b) → -1 | 0 | 1` e `Pacote.abrir(ArrayBuffer) → Promise<{ name, data }[]>`, vindos de `hgCompare` e `hgUnzip`.
- `Pacote.validar(arquivos, versaoInstalada) → { versao }`, ou erro.
- `Gravador.gravar({ pasta, arquivos, versao, nome, lerInstalado, aoProgresso }) → Promise<void>`, a partir de `teste-atualizacao/extensao/atualizador.js`.
- `chrome.storage.local`: `etecc:versao` = `{ nova, conferidaEm }`.
- `Origem.MANIFEST` e `Origem.ZIP`, em `raw.githubusercontent.com/ChromeExtensionsETECC/Feixe/main/`: `extensao/manifest.json` e `pacotes/Feixe.zip`.

Ordem da gravação: conferir nome e versão do manifest da pasta → gravar a marca e lê-la pela extensão → gravar os demais arquivos → `manifest.json` por último.

- [ ] **Passo 1:** escrever os testes, com pasta falsa em memória:

```js
test("comparar: 1.10.0 é mais nova que 1.9.9");
test("abrir lê o ZIP gerado por scripts/empacotar.cjs");           // contém manifest.json na raiz
test("abrir recusa ../ , caminho absoluto e barra invertida");
test("validar recusa pacote sem manifest.json, sem nucleo/catalogo.js ou que não seja mais novo");
test("manifest.json é o último arquivo gravado");
test("falha no meio: manifest antigo intacto e erro pede para tentar de novo"); // 3º createWritable rejeita
test("cópia da pasta: só a marca foi gravada e o erro diz para escolher a pasta instalada");
test("pasta de outra extensão: nada é gravado");
```
- [ ] **Passo 2:** rodar → falha. **Passo 3:** implementar os módulos e o `empacotar.cjs`, que gera `pacotes/Feixe.zip` e `pacotes/vX.Y.Z/Feixe-vX.Y.Z.zip` com o `tar.exe` do Windows. **Passo 4:** rodar → passa.
- [ ] **Passo 5:** tela `atualizar.html`: versão atual e nova, **Atualizar agora**, **Escolher outra pasta** e progresso. O pacote inteiro é baixado e validado antes de gravar. Avisos fixos: "Deixe o Modo do desenvolvedor ligado" e "Depois, aperte F5 nas páginas abertas". O pedido de permissão da pasta é a primeira espera depois do clique, para o navegador aceitar o gesto.
- [ ] **Passo 6:** no background, conferir a versão ao iniciar e a cada 360 minutos. Havendo nova, selo `1` em `#e30613` e aviso no menu. Sem internet, manter o último resultado em silêncio; em **Verificar agora**, mostrar o erro.
> Feito em 31/12/2026, inclusive o Passo 7, com um ajuste: `pacote.js`, `origem.js`, `gravador.js` e `atualizar.js` viraram um só `nucleo/atualizador.js`, para uma gravação interrompida nunca deixar o atualizador misturado.

- [ ] **Passo 7 (Brave):** sem `showDirectoryPicker`, mostrar o passo a passo aprovado no teste, com o nome da opção como apareceu no Brave real. Incluir a mesma preparação na primeira abertura do menu.
- [ ] **Passo 8:** commit.

---

### Tarefa 6: Testes no navegador

**Arquivos:** criar `testes/navegador/controle.cjs`, `testes/navegador/rodar.cjs` e `testes/navegador/paginas/*.html`.

**Produz:** `node testes/navegador/rodar.cjs <chrome|edge|brave>`. Abre o navegador invisível em perfil temporário, com uma cópia da extensão, e sai com código 1 se algo falhar. O controle usa `--remote-debugging-pipe`, `--enable-unsafe-extension-debugging` e `Extensions.loadUnpacked`, e liga o modo do desenvolvedor por `chrome.developerPrivate.updateProfileConfiguration`. Toda requisição `http*` recebe página fictícia ou é bloqueada. Limite de 60 segundos por navegador.

- [ ] **Passo 1:** criar páginas fictícias com o mínimo que cada ferramenta procura: grade Webix simulada (MK), painel de contato (Huggy), `#softphone-input` (Native) e título e lista (Huawei).
- [ ] **Passo 2:** escrever os cenários:

| Cenário | Esperado |
|---|---|
| Tudo desligado, nos 4 sites | Nenhum elemento, CSS ou variável das ferramentas |
| Cada ferramenta sozinha | Marca dela presente: `#etecc-checklist*`, `__mkAtalhos`, `data-hg-theme`, `#sipb-hud`, botão "Apagar todos" |
| Todas ligadas | Todas as marcas, sem erro de extensão no console |
| Mudar opção do O.S. Rápido com o SIP em teclado redondo | O teclado continua redondo |
| Desligar e recarregar a página | A marca some e a configuração permanece |
| Fonte da Huggy | `document.fonts.load("16px 'Plus Jakarta Sans'")` retorna `loaded` |
| Ícone no MK com O.S. Rápido ligado | Abre o O.S. Rápido e conecta na página |
| Atualizar de 1.0.0 para 1.0.1 | Versão nova em uso e ferramentas ainda ligadas |
| Tela do menu | Captura de imagem para conferência visual |

- [ ] **Passo 3:** rodar Chrome e Edge ao mesmo tempo e corrigir o que aparecer. Rodar no Brave onde ele estiver instalado.
- [ ] **Passo 4:** commit.

---

### Tarefa 7: Pacote, manual e piloto

**Arquivos:** criar `README.md`, `CLAUDE.md`, `CHANGELOG.md` e `docs/roteiro-de-testes.md`; atualizar a lista de projetos em `~/.claude/CLAUDE.md`.

> Em 31/12/2026: Passos 2, 3 e 5 feitos e pacote 1.0.0 gerado. O manual (Passo 1) está em uma sessão própria, no ramo `manual-feixe`. A conferência do ícone na barra real foi para o roteiro de testes. Passos 6 e 7 esperam a Supervisão.

- [ ] **Passo 1:** `README.md`: para que serve, instalação nos três navegadores, troca a partir das extensões antigas, atualização, volta à versão anterior, problemas comuns e quem mantém.
- [ ] **Passo 2:** `CLAUDE.md`: estrutura, como incluir uma ferramenta no catálogo, como lançar uma versão e regras de LGPD.
- [ ] **Passo 3:** `docs/roteiro-de-testes.md`: lista curta por sistema real para a Supervisão marcar, nos três navegadores. No Brave, com a proteção no padrão, incluir onda dos áudios, mini-telefone e indicador de qualidade.
- [ ] **Passo 4:** conferir o ícone na barra real do navegador, em tema claro e escuro. Gerar o pacote e rodar todos os testes.
- [ ] **Passo 5:** revisão final do código e commit.
- [ ] **Passo 6 (parar e pedir OK):** criar `ChromeExtensionsETECC/Feixe` e publicar. Depois, publicar uma 1.0.1 e confirmar a atualização real em Chrome, Edge e Brave.
- [ ] **Passo 7 (Supervisão):** teste nos sistemas reais e, em seguida, piloto de uma semana com 2 ou 3 pessoas, ao menos uma no Brave. CI para o time só depois do piloto aprovado.
