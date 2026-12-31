# Feixe: extensão única do Suporte Interno

Projeto de 31/12/2026. Situação: **aprovado pela Supervisão em 31/12/2026**. Primeira etapa: teste de atualização no Brave.
Revisão no mesmo dia: Brave como objetivo e atualização pela extensão obrigatória.

## Objetivo

Juntar as 4 extensões do time em uma só. Cada operador liga apenas as ferramentas que quer usar.

- **Quem usa:** operadores, liderança e supervisão do Suporte Interno.
- **O que elimina:** quatro instalações e quatro formas de atualizar.

Decidido pela Supervisão:

- uma extensão, com escolha individual das ferramentas;
- **instalação manual primeiro**; a loja fica para depois do piloto;
- **Brave é objetivo do projeto**, junto com Chrome e Edge: parte do time o usa e já notou incompatibilidades;
- **atualizar direto pela extensão é obrigatório**. Baixar o ZIP à mão é só plano de emergência.

## O que entra

| Ferramenta | Origem | Onde atua |
|---|---|---|
| O.S. Rápido | `FastOS` 0.23.0 (pasta `extensao/`) | MK, AutoISP, Huggy, Native, Service Desk |
| MK Atalhos | `Extensao_MK` 1.0.0 | MK |
| Huggy Modern UI | `Extensao_Huggy` 1.2.0 (pasta `extension/`) | Huggy |
| SIP Agent Booster | `Native_Sip_Extensions` 0.8.1 (dentro do ZIP) | Native |
| Limpeza de roteador Huawei | `huawei.js`, hoje dentro do O.S. Rápido | Tela local dos AX2, AX3 e WS |

O pacote `dist` do FastOS não serve de origem: está sem o recurso Huawei.

### Fora desta versão

- Recursos novos ou redesenho das ferramentas.
- Publicação na Chrome Web Store.
- Firefox. A versão atual do O.S. Rápido continua disponível para quem usa.
- Supervisão obrigar ou bloquear ferramentas à distância.
- Cópia automática das configurações antigas: o navegador não deixa uma extensão ler os dados de outra.

### O que seria um fracasso

- O operador precisar de mais cliques para gerar a O.S. do que hoje.
- Uma ferramenta desligada continuar agindo na página.
- Uma ferramenta com erro parar as outras.
- Quem usa Brave ficar com recurso faltando sem aviso, ou sem conseguir atualizar pela extensão.

## Como o operador vê

**Primeira abertura:** a tela de ferramentas aparece com tudo desligado, e a pessoa liga o que quer.

```
┌──────────────────────────────────────┐
│ Feixe                          v1.0.0│
├──────────────────────────────────────┤
│ O.S. Rápido                    [ON ] │
│ Texto da O.S. e técnico da região  ⚙ │
│ MK Atalhos                     [ON ] │
│ Filtros na tela de atendimentos    ⚙ │
│ Huggy Modern UI                [OFF] │
│ Tema claro/escuro e áudios           │
│ SIP Agent Booster              [ON ] │
│ Qualidade, atalhos e mini-telefone ⚙ │
│ Limpeza Huawei                 [OFF] │
│ Apagar aparelhos off-line            │
├──────────────────────────────────────┤
│ Atualizado            Verificar agora│
└──────────────────────────────────────┘
```

**No dia a dia,** o ícone abre direto o que serve para a página:

| Página aberta | O ícone abre |
|---|---|
| MK, AutoISP ou Service Desk, com O.S. Rápido ligado | O.S. Rápido, como hoje |
| MK, só com MK Atalhos ligado | Configurações do MK Atalhos |
| Native, com SIP ligado | Configurações do SIP |
| Qualquer outra situação | Tela de ferramentas |

- Toda tela tem o botão **Ferramentas** para voltar à lista.
- `Alt+Shift+O` faz o mesmo que clicar no ícone: no MK, abre o O.S. Rápido, como hoje. Os atalhos do SIP não mudam.
- **Diferença para hoje:** na Huggy e no Native, o O.S. Rápido (por exemplo, a busca de Rota) passa a ficar a um clique a mais, pela tela de ferramentas.
- Ligar ou desligar vale para as páginas abertas depois. Nas já abertas, aparece o aviso "Aperte F5 nesta página".
- O F5 nunca é automático, para não interromper chamada ou atendimento.

## Regras de funcionamento

1. **Desligado é desligado:** o código da ferramenta não é carregado na página.
2. **Configurações próprias:** desligar uma ferramenta não apaga as configurações dela.
3. **Atendimento automático do SIP** continua desligado por padrão.
4. **Huawei** pede acesso aos sites só quando a pessoa liga, porque o roteador pode estar em qualquer IP. O pedido é só para endereços `http://`: se cobrisse também `https://`, desligar a Huawei tiraria o acesso das outras ferramentas (visto no Chrome e no Edge). ⚠️ A confirmar: nenhum roteador atendido abre a página por `https://`. As demais acessam apenas os sites que já usam hoje.
5. **Sem coleta nova:** nenhum dado passa a sair do navegador além do que o O.S. Rápido já consulta.

## Brave

Testado em 31/12/2026 no Brave 159.1.101.68, em perfil temporário e com páginas fictícias. Falta a escolha da pasta na janela real do Windows, a permissão depois de fechar e abrir o Brave e o uso nos sistemas reais.

| Ponto | Situação | O que o projeto faz |
|---|---|---|
| Atualizar pela extensão | **Confirmado:** o Brave bloqueia, por padrão, o acesso a pastas. Com a opção ligada, a atualização completa funcionou com a pasta simulada | Ativação guiada, uma vez por computador (ver Atualização) |
| Onda dos áudios na Huggy | **Possível:** a proteção contra rastreamento altera levemente a leitura de áudio | Testar; se falhar, mostrar o player normal |
| Mini-telefone do SIP | **Funcionou** com página fictícia: o recurso existe no Brave atual | Testar; sem o recurso, avisar e manter o resto do SIP |
| Indicador de qualidade da chamada | **Não confirmado** | Testar com a proteção do Brave ligada |
| Incompatibilidade notada pelo time | **Informada pela Supervisão em 31/12/2026:** a atualização pela extensão não funciona no Brave | É o primeiro teste do projeto |

- Desligar a proteção (Shields) não é requisito. Se algum site precisar, a orientação será só para aquele site, com aprovação da Supervisão.
- Recurso indisponível no navegador aparece no menu com o motivo; não falha em silêncio.

## Abordagens

| Abordagem | Vantagem | Desvantagem |
|---|---|---|
| **A. Uma extensão com módulos carregados sob demanda (escolhida)** | Uma instalação; o que está desligado não roda | Exige registrar os módulos por código |
| B. Uma extensão que carrega tudo e cada módulo decide se age | Menos mudança no início | Código desligado ainda entra na página; exige mexer em cada ferramenta |
| C. Manter as 4 e criar só um painel de links | Quase sem risco | Continuam 4 instalações e 4 atualizações |

Para atualizar no Brave:

| Abordagem | Vantagem | Desvantagem |
|---|---|---|
| **A. Ativação guiada do acesso a pastas (proposta)** | Mesmo atualizador nos três navegadores; nada a mais para instalar | Um ajuste por computador, com reinício do Brave; o Brave pode mudar essa opção |
| B. Programa auxiliar no Windows | Não depende da opção do Brave | Mais um programa para instalar, manter e liberar no antivírus |
| C. Loja | Atualiza sozinha | Fica para depois do piloto |

Se o teste inicial da A falhar no Brave atual, o trabalho para e a decisão pela B volta para a Supervisão.

Na instalação, a manual foi escolhida em vez da loja para validar rápido, sem conta nem revisão do Google.

## Parte técnica

### Estrutura

```
ETECC_Ferramentas/
  extensao/
    manifest.json
    nucleo/        lista de ferramentas, liga/desliga, menu, atualizador, background
    ferramentas/
      os-rapido/   mk-atalhos/   huggy-ui/   sip-booster/   huawei/
  testes/
  README.md   CLAUDE.md   CHANGELOG.md
```

- JavaScript puro, sem build e sem dependências, como nas atuais.
- Manifest V3, Chrome, Edge e Brave com base Chromium **116 ou mais nova** (exigência do mini-telefone do SIP).
- Cada ferramenta declara nome, descrição, sites, scripts e página de configurações em um só arquivo do núcleo.
- O núcleo usa `chrome.scripting.registerContentScripts`, mantendo ordem, momento, frames e mundo (`MAIN` ou isolado) de cada script original. Refaz o registro ao instalar, atualizar e abrir o navegador.
- Falha ao registrar uma ferramenta não impede as outras e aparece no menu.
- Permissões: `storage`, `alarms`, `notifications`, `activeTab`, `clipboardWrite` e `scripting`. O acesso amplo para Huawei fica em `optional_host_permissions`.

### Ajustes obrigatórios na união

Não há nomes globais repetidos entre os scripts. Estes pontos precisam mudar:

| Ponto | O que aconteceria | Ajuste |
|---|---|---|
| Configurações do O.S. Rápido e do SIP usam a chave `cfg` | Mudar uma opção do O.S. Rápido voltaria o teclado do SIP para "quadrado" até o F5 | SIP passa a ouvir só a própria área (`sync`) |
| SIP e MK Atalhos reagem a qualquer gravação | O O.S. Rápido grava a cada 2 s em alguns casos e faria os dois recarregarem as opções sem parar | Reagir só às próprias chaves |
| Fonte da Huggy usa caminho fixo na raiz | A fonte não carregaria | Corrigir caminho e liberação no manifest |
| Janela do O.S. Rápido usa caminho na raiz | "Abrir em janela" falharia | Corrigir caminho |
| Huggy e SIP mostram a versão da extensão | O cartão de novidades exibiria a versão errada | Mostrar a versão da própria ferramenta |
| Aviso de versão nova e alerta do SIP usam o mesmo selo do ícone | Um pode esconder o outro | Alerta de chamada tem prioridade na aba do Native; a versão nova também aparece no menu |

### Atualização

**Obrigatória pela própria extensão, em Chrome, Edge e Brave.**

- No Brave, a extensão detecta o bloqueio e mostra o passo a passo: um botão abre `brave://flags/#file-system-access-api`, a pessoa ativa a opção e reinicia o Brave. É uma vez por computador e fora de atendimento, porque o reinício fecha as abas. Conferido no Brave 159.1.101.68: a opção se chama **File System Access API**, vem em `Default (Disabled)` e passa a valer em `Enabled`, depois de **Reiniciar**.
- O **Modo do desenvolvedor precisa ficar ligado**. Testado no Chrome 159: com ele desligado, a extensão é desativada ao recarregar, no meio da atualização. O atualizador e o passo a passo devem avisar isso antes.
- Essa preparação faz parte da instalação, para não aparecer só na primeira atualização.
- A opção vale para todos os sites abertos no Brave, não só para a extensão.

- Um só atualizador, com base no da Huggy: aviso no ícone, verificação a cada 6 horas e gravação na pasta escolhida.
- Os arquivos são preparados antes e só então trocados, com o `manifest.json` por último. Se a gravação parar, a versão antiga continua e basta tentar de novo.
- O repositório precisa estar **público**: a extensão consulta e baixa sem login. Enquanto estiver privado, "Verificar agora" mostra erro.
- Baixa e confere o pacote inteiro antes de gravar. O `manifest.json` é gravado por último.
- Os atualizadores antigos saem das ferramentas.
- Cada versão fica guardada em ZIP. **Para desfazer:** extrair o ZIP anterior na mesma pasta e recarregar a extensão.

## Testes

- **Primeiro de todos, antes de construir o resto:** uma extensão mínima que se atualiza sozinha no Brave atual, inclusive depois de reiniciar o navegador.
- **Atualização completa** de uma versão para a seguinte em Chrome, Edge e Brave.
- **Matriz:** cada ferramenta nos três navegadores; no Brave, com a proteção no padrão.

- **Automáticos:** lista de ferramentas, registro ao ligar e desligar, comparação de versões, leitura do ZIP e os dois testes que o FastOS já tem.
- **No navegador, com páginas fictícias:** cada ferramenta sozinha, todas juntas e todas desligadas.
- **Nos sistemas reais, pela Supervisão:** MK, Huggy, Native, AutoISP e roteador Huawei. Exigem login, e não serão testados por mim.

## Implantação

1. **Supervisão testa** no próprio computador.
2. **Piloto** com 2 ou 3 pessoas, fora do pico, incluindo **pelo menos 1 que use Brave**. ⚠️ Nomes e data a confirmar.
3. **Troca:** desativar as extensões antigas, instalar a nova, escolher as ferramentas e refazer as configurações. As antigas só são removidas no fim do piloto. As duas versões não devem ficar ativas juntas.
4. **CI para o time** com o passo a passo, depois do piloto aprovado.
5. **Repositórios antigos** recebem aviso apontando para o novo e deixam de ser atualizados.

**Critério para liberar ao time:** uma semana de piloto sem erro que impeça o atendimento, com ao menos uma atualização feita pela extensão em cada navegador, e sem clique a mais para gerar a O.S.

## Riscos e pontos em aberto

- **Brave muda o bloqueio de pastas:** a atualização pela extensão pararia nele. Emergência: ZIP na mesma pasta. Solução: programa auxiliar ou loja.
- **Um erro afeta todos:** reduzido pelo carregamento separado, pelo piloto e pelo ZIP da versão anterior.
- ⚠️ **Escala dos técnicos:** o O.S. Rápido lê nomes e regiões sem login, de um endereço que está em repositório público. A unificação mantém isso como está. A correção é no Service Desk e deve ser tratada à parte.
- ⚠️ **Repositório novo:** sugestão `ChromeExtensionsETECC/Feixe`, público como os atuais, porque o atualizador baixa sem login. Só será criado com confirmação.

## Escolhas minhas, para você conferir

- Nome: **Feixe**, escolhido pela Supervisão em 31/12/2026 (marca em `marca/`). ⚠️ Consulta no INPI a confirmar antes da loja: já existe a empresa Feixe Tecnologia.
- Tudo desligado na primeira abertura.
- Huawei separado do O.S. Rápido e desligado por padrão.
- Ícone abre direto a ferramenta da página.
- No Brave, ativação guiada em vez de um programa auxiliar.
- Visual do menu com a marca (`#e30613` sobre `#0a0a0b`); as ferramentas mantêm o visual atual.
