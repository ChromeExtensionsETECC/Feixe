<p align="center">
  <img src="../marca/readme/manual-capa.svg" alt="Manual de uso da Feixe: instalar, usar e atualizar." width="100%">
</p>

> **🚀 Em piloto.** Por enquanto, **só instala quem foi chamado para o piloto**. Se não é o seu caso, continue com as extensões atuais até o aviso da Supervisão.

**O que você precisa fazer?**

- [Instalar a Feixe](#instalar)
- [Trocar as extensões antigas](#trocar)
- [Usar no dia a dia](#usar)
- [Atualizar](#atualizar) (no [Brave](#brave), libere uma vez)
- [Voltar à versão anterior](#voltar)
- [Resolver um problema](#problemas)

Funciona no Chrome, no Edge e no Brave, versão **116 ou mais nova**.

<a name="instalar"></a>
<h2><picture><source media="(prefers-color-scheme: dark)" srcset="../marca/readme/titulo-manual-instalar-escuro.svg"><img src="../marca/readme/titulo-manual-instalar-claro.svg" alt="Instalar" height="40"></picture></h2>

Faça **fora de atendimento**. Se você já usa as extensões antigas, leia antes [Trocar as antigas](#trocar).

### 1. Extraia o ZIP em uma pasta fixa

<p><img src="../marca/readme/manual-pasta.svg" alt="O arquivo ZIP é extraído na pasta fixa C:\Extensoes\Feixe, que não deve ser apagada nem movida." width="100%"></p>

1. Baixe o ZIP: **[Feixe.zip](https://github.com/ChromeExtensionsETECC/Feixe/raw/main/pacotes/Feixe.zip)**.
2. Clique no arquivo com o botão direito e escolha **Extrair tudo**.
3. No destino, digite `C:\Extensoes\Feixe` e extraia.
4. Abra a pasta e confira: o arquivo **manifest.json** precisa estar logo ali, sem outra pasta no meio.

> **Não apague nem mova essa pasta.** O navegador usa a Feixe direto dela.

### 2. Carregue a pasta no navegador

Digite o endereço do seu navegador na barra e aperte Enter:

- **Chrome:** `chrome://extensions`
- **Edge:** `edge://extensions`
- **Brave:** `brave://extensions`

<p><img src="../marca/readme/manual-carregar.svg" alt="Na página de extensões: 1, ligue o Modo do desenvolvedor. 2, clique em Carregar sem compactação. No Edge, o botão é Carregar sem pacote." width="100%"></p>

1. Ligue o **Modo do desenvolvedor** e **deixe ligado**. No Chrome e no Brave, fica no alto, à direita. No Edge, fica na coluna da esquerda; se ela não aparecer, clique em **☰**.
2. Clique em **Carregar sem compactação** (no Edge, **Carregar sem pacote**) e escolha a pasta `C:\Extensoes\Feixe`.
3. A tela de ferramentas abre sozinha, com tudo desligado. [Ligue as que você usa](#usar).

No Edge, com a janela estreita, os botões ficam só com o desenho. O **Carregar sem pacote** é o primeiro.

### 3. Deixe o ícone à vista

Se o ícone da Feixe não aparecer na barra do navegador, clique no **quebra-cabeça** e fixe a Feixe.

**Usa Brave?** Aproveite e [libere a atualização](#brave) agora.

<a name="trocar"></a>
<h2><picture><source media="(prefers-color-scheme: dark)" srcset="../marca/readme/titulo-manual-trocar-escuro.svg"><img src="../marca/readme/titulo-manual-trocar-claro.svg" alt="Trocar as antigas" height="40"></picture></h2>

<p><img src="../marca/readme/manual-trocar.svg" alt="O.S. Rápido, MK Atalhos, Huggy Modern UI e SIP Agent Booster antigas ficam desativadas. A Feixe fica ativa." width="100%"></p>

> **As antigas e a Feixe não podem ficar ativas juntas.** E as suas configurações **não passam** para a Feixe: anote antes.

1. **Anote** o que você mudou em cada extensão antiga:

   | Extensão | O que anotar |
   |---|---|
   | O.S. Rápido | Nome do atendente, cor, texto do relato e recursos ligados |
   | MK Atalhos | Meu usuário, cor, botões ocultos e forma ao minimizar |
   | Huggy Modern UI | Tema claro ou escuro |
   | SIP Agent Booster | Recursos ligados, atalhos, limites de alerta e atendimento automático |

2. Na página de extensões, **desative** as antigas pela chave de cada uma. **Não clique em Remover.**
3. [Instale a Feixe](#instalar) e ligue as ferramentas que você usa.
4. Abra **Opções** em cada ferramenta e refaça o que anotou.
5. Aperte <kbd>F5</kbd> nas páginas de trabalho que já estavam abertas.

Remova as antigas só no **fim do piloto**, quando a Supervisão avisar.

<a name="usar"></a>
<h2><picture><source media="(prefers-color-scheme: dark)" srcset="../marca/readme/titulo-manual-usar-escuro.svg"><img src="../marca/readme/titulo-manual-usar-claro.svg" alt="Usar no dia a dia" height="40"></picture></h2>

### Ligar e desligar

<p><img src="../marca/readme/manual-menu.svg" alt="Tela de ferramentas da Feixe. 1: chave que liga e desliga. 2: opções da ferramenta ligada. 3: lembrete do F5. 4: versão instalada e busca de versão nova." width="100%"></p>

1. **Chave:** vermelha é ligada, cinza é desligada.
2. **Opções:** aparece só com a ferramenta ligada. Desligar não apaga o que você ajustou.
3. **F5:** a mudança vale para as próximas páginas. Nas que já estão abertas, aperte <kbd>F5</kbd> quando puder. A Feixe nunca recarrega a página sozinha.
4. **Versão:** mostra se há versão nova.

### Opções de cada ferramenta

| Ferramenta | O que dá para ajustar | Como salva |
|---|---|---|
| **O.S. Rápido** | Atendente e, na engrenagem, cor, texto do relato e recursos | Sozinho |
| **MK Atalhos** | Meu usuário, cor, botões da barra e atualização a cada 3 minutos | Sozinho |
| **Huggy Modern UI** | Não tem Opções. O tema muda em um botão na barra lateral da Huggy | Sozinho |
| **SIP Agent Booster** | Alertas, atalhos, mini-telefone e atendimento automático (vem desligado) | Clique em **Salvar alterações** |
| **Limpeza de roteador Huawei** | Não tem Opções | — |
| **TopChannel** | Não tem Opções | — |

### O que o ícone abre

| Página aberta | O ícone abre |
|---|---|
| MK, AutoISP ou Service Desk, com O.S. Rápido ligado | O.S. Rápido |
| MK, só com MK Atalhos ligado | Opções do MK Atalhos |
| Native, com SIP Agent Booster ligado | Opções do SIP |
| Qualquer outra | Tela de ferramentas |

- <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> faz o mesmo que clicar no ícone.
- Para voltar à lista, clique em **‹ Ferramentas**, no alto da tela.
- Na Huggy e no Native, abra o O.S. Rápido pela tela de ferramentas, em **Opções**.

### Tipos de O.S. no O.S. Rápido

1. Clique na aba **O.S. Geral** e escolha o tipo: geral, ponto adicional, mudança de endereço, mudança de cômodo ou reparo de TV.
2. Preencha os campos. Os que têm **\*** são obrigatórios.
3. Clique em **Gerar O.S.** e confira o texto antes de usar.

Para aumentar a tela, arraste o canto de baixo, à esquerda. Dois cliques nele voltam ao tamanho normal. O botão ao lado da engrenagem abre em janela própria.

### TopChannel

Visual novo no login, no painel e na conversa, player de áudio e medidor de senha.

1. Ligue a chave.
2. Aperte <kbd>F5</kbd> no TopChannel quando não houver mensagem pela metade.
3. Se algo ficar estranho, desligue a chave, aperte <kbd>F5</kbd> e avise a Supervisão.

### Limpeza de roteador Huawei

Apaga de uma vez os aparelhos off-line do AX2, AX3 e WS.

1. Ligue a chave. O navegador pede acesso aos sites: **permita**. Sem isso, ela continua desligada.
2. Se o menu fechar, abra de novo e confira se a chave ficou vermelha.
3. No roteador, abra a lista de dispositivos. Se houver aparelho off-line, o botão vermelho aparece embaixo, à direita.
4. Clique em **Apagar todos**.
5. Em até 5 segundos, clique de novo, agora em **Confirmar**. Se passar o tempo, volte ao passo 4.

<p><img src="../marca/readme/manual-huawei.svg" alt="4: clique em Apagar todos. 5: em até 5 segundos, clique em Confirmar: apagar 3 aparelhos." width="100%"></p>

> **Não dá para desfazer:** o roteador apaga na hora.

<a name="atualizar"></a>
<h2><picture><source media="(prefers-color-scheme: dark)" srcset="../marca/readme/titulo-manual-atualizar-escuro.svg"><img src="../marca/readme/titulo-manual-atualizar-claro.svg" alt="Atualizar" height="40"></picture></h2>

<p><img src="../marca/readme/manual-atualizar.svg" alt="1: veja o número 1 no ícone. 2: abra o menu e clique em Atualizar. 3: clique em Atualizar agora. 4: aperte F5 nas páginas abertas." width="100%"></p>

> **Só atualize sem ligação em andamento.** As ferramentas param nas páginas abertas até você apertar F5.

1. O **1** no ícone avisa que há versão nova. A Feixe confere ao abrir o navegador e a cada 6 horas.
2. Abra a tela de ferramentas e clique em **Atualizar**. Se o ícone abrir outra tela, clique antes em **‹ Ferramentas**.
3. Clique em **Atualizar agora**.
   - **Na primeira vez**, escolha a pasta instalada, `C:\Extensoes\Feixe`, e permita a edição.
   - Nas próximas, a pasta já fica lembrada. Se o navegador pedir, permita de novo.
4. A tela mostra o andamento em porcentagem. Não feche a página.
5. Espere a tela **Atualizada para a versão…** e aperte <kbd>F5</kbd> nas páginas de trabalho.

<p><img src="../marca/readme/manual-tela-atualizar.svg" alt="Tela de atualização: versão 1.0.1 disponível, versão instalada 1.0.0 e o botão Atualizar agora." width="100%"></p>

O **Modo do desenvolvedor** precisa continuar ligado. Sem ele, o navegador desativa a Feixe no meio da atualização.

<a name="brave"></a>
### No Brave: libere uma vez

O Brave bloqueia o acesso a pastas, que a atualização usa. Por isso o menu mostra **Falta liberar a atualização**. Faça uma vez por computador e **fora de atendimento**, porque o Brave fecha e abre de novo.

<p><img src="../marca/readme/manual-brave.svg" alt="2: na opção File System Access API, troque Default (Disabled) por Enabled. 3: clique em Reiniciar. O Brave fecha e abre de novo." width="100%"></p>

1. No menu da Feixe, clique em **Ver como** e depois em **Abrir a opção**.
2. Em **File System Access API**, destacada em amarelo, troque **Default (Disabled)** por **Enabled**.
3. Clique em **Reiniciar**, no canto de baixo da página.
4. Abra o menu da Feixe. O aviso deve ter sumido.

A opção vale para todos os sites, mas cada um só acessa a pasta que você escolher e permitir.

<a name="voltar"></a>
<h2><picture><source media="(prefers-color-scheme: dark)" srcset="../marca/readme/titulo-manual-voltar-escuro.svg"><img src="../marca/readme/titulo-manual-voltar-claro.svg" alt="Voltar uma versão" height="40"></picture></h2>

Se for só uma ferramenta, desligue a chave dela e aperte <kbd>F5</kbd>. Se a versão nova inteira atrapalhar, volte à anterior. Avise a Supervisão e faça **sem ligação em andamento**.

<p><img src="../marca/readme/manual-voltar.svg" alt="1: pegue o ZIP da versão anterior. 2: extraia na mesma pasta. 3: recarregue a extensão." width="100%"></p>

1. Baixe o ZIP da versão anterior. Ele fica na pasta [`pacotes`](../pacotes), dentro da pasta com o número da versão.
2. Extraia em `C:\Extensoes\Feixe`, a mesma pasta, e aceite **substituir** os arquivos.
3. Na página de extensões, recarregue a Feixe: **↻** no Chrome e no Brave, **Recarregar** no Edge.
4. Confira o número da versão no alto do menu e aperte <kbd>F5</kbd> nas páginas de trabalho.

O **1** vai continuar no ícone. Não atualize de novo até a Supervisão avisar. **Não remova a Feixe:** isso apaga as suas opções.

**Durante o piloto**, se ainda atrapalhar: desative a Feixe, ative de novo as extensões antigas e aperte <kbd>F5</kbd>.

<a name="problemas"></a>
<h2><picture><source media="(prefers-color-scheme: dark)" srcset="../marca/readme/titulo-manual-problemas-escuro.svg"><img src="../marca/readme/titulo-manual-problemas-claro.svg" alt="Deu problema?" height="40"></picture></h2>

### Usando as ferramentas

| O que acontece | O que fazer |
|---|---|
| A ferramenta não aparece na página | Confira se a chave está vermelha e aperte <kbd>F5</kbd> na página |
| Botões repetidos ou tela estranha | Veja se uma extensão antiga ficou ativa. Desative e aperte <kbd>F5</kbd> |
| **Não foi possível ligar** | Avise a Supervisão. As outras ferramentas continuam funcionando |
| A Huawei não fica ligada | Ligue de novo e permita o acesso |
| **Mini-telefone indisponível neste navegador** | O resto do SIP funciona. Atualize o navegador |
| <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> não funciona | Na página de extensões, abra **Atalhos do teclado** (no Edge, **Atalhos de teclado**) e defina o atalho da Feixe |
| A Feixe sumiu ou foi desativada | Confira se o **Modo do desenvolvedor** está ligado e se a pasta continua em `C:\Extensoes\Feixe`. Depois, recarregue a Feixe |

### Atualizando

| Mensagem | O que fazer |
|---|---|
| **Não foi possível verificar** | Confira a internet e tente de novo. Se continuar, avise a Supervisão |
| **Falta liberar a atualização** | [Libere uma vez no Brave](#brave) |
| **Essa não é a pasta da Feixe** | Escolha a pasta que tem o arquivo manifest.json |
| **Essa pasta é uma cópia** | Na página de extensões, clique em **Saiba mais** (no Edge, **Detalhes**). A pasta certa está em **Carregado de** |
| **A gravação foi interrompida** | **Não aperte F5** nas páginas de trabalho. Clique em **Atualizar agora** de novo |
| **Já há uma atualização em andamento em outra aba** | Espere a outra aba terminar |
| **Atualização bloqueada** ou **A versão não mudou** | Avise a Supervisão |

### Não resolveu?

Fale com a **Supervisão do Suporte Interno**. Informe o navegador, a versão da Feixe (no alto do menu), a ferramenta e a mensagem que apareceu.

> **Cuidado com o print:** não envie imagem com dados de cliente.

[‹ Voltar ao início](../README.md)

<p><img src="../marca/readme/rodape.svg" alt="" width="100%"></p>
