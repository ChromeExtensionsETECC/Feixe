<p align="center">
  <img src="marca/readme/capa.svg" alt="Feixe: todas as ferramentas do suporte em um só feixe. Para Chrome, Edge e Brave." width="100%">
</p>

A **Feixe** junta em uma só extensão de navegador as ferramentas que o Suporte Interno da ETECC Telecom usa no atendimento. Cada operador liga apenas as que quer.

> **🚀 Em piloto.** Por enquanto, só instala quem foi chamado para o piloto. Se não é o seu caso, continue com as extensões atuais até o aviso da Supervisão.

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-manual-escuro.svg"><img src="marca/readme/titulo-manual-claro.svg" alt="Manual de uso" height="40"></picture></h2>

<p><a href="docs/manual.md"><img src="marca/readme/manual-capa.svg" alt="Abrir o manual de uso da Feixe: instalar, usar e atualizar." width="100%"></a></p>

| Eu quero… | Abra |
|---|---|
| Baixar o ZIP | [Feixe.zip](https://github.com/ChromeExtensionsETECC/Feixe/raw/main/pacotes/Feixe.zip) |
| Instalar a Feixe | [Instalar](docs/manual.md#instalar) |
| Sair das extensões antigas | [Trocar as antigas](docs/manual.md#trocar) |
| Ligar, desligar e ajustar as ferramentas | [Usar no dia a dia](docs/manual.md#usar) |
| Entender o **1** no ícone | [Atualizar](docs/manual.md#atualizar) |
| Liberar a atualização no Brave | [No Brave](docs/manual.md#brave) |
| Desfazer uma atualização | [Voltar uma versão](docs/manual.md#voltar) |
| Resolver um erro | [Deu problema?](docs/manual.md#problemas) |

Funciona no Chrome, no Edge e no Brave, versão **116 ou mais nova**.

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-ferramentas-escuro.svg"><img src="marca/readme/titulo-ferramentas-claro.svg" alt="Cinco ferramentas" height="40"></picture></h2>

| | Ferramenta | O que faz | Onde atua |
|:---:|---|---|---|
| <img src="marca/readme/ferramenta-os-rapido.svg" alt="" width="48"> | **O.S. Rápido** | Monta o texto da O.S. e mostra o técnico da região | MK, AutoISP, Huggy, Native e Service Desk |
| <img src="marca/readme/ferramenta-mk-atalhos.svg" alt="" width="48"> | **MK Atalhos** | Filtros na tela de atendimentos | MK |
| <img src="marca/readme/ferramenta-huggy-ui.svg" alt="" width="48"> | **Huggy Modern UI** | Tema claro ou escuro e áudios | Huggy |
| <img src="marca/readme/ferramenta-sip-booster.svg" alt="" width="48"> | **SIP Agent Booster** | Qualidade da chamada, atalhos e mini-telefone | Native |
| <img src="marca/readme/ferramenta-huawei.svg" alt="" width="48"> | **Limpeza de roteador Huawei** | Apaga aparelhos off-line do roteador | Tela local dos AX2, AX3 e WS |

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-como-funciona-escuro.svg"><img src="marca/readme/titulo-como-funciona-claro.svg" alt="Liga só o que usa" height="40"></picture></h2>

<p><img src="marca/readme/liga-desliga.svg" alt="Exemplo: O.S. Rápido, MK Atalhos e SIP Agent Booster ligados chegam à página aberta. Huggy Modern UI e Limpeza Huawei, desligados, não chegam." width="100%"></p>

Na primeira abertura, tudo vem desligado. A escolha vale para as páginas abertas depois. Nas que já estavam abertas, aperte <kbd>F5</kbd>: o menu lembra disso.

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-icone-escuro.svg"><img src="marca/readme/titulo-icone-claro.svg" alt="O ícone sabe onde você está" height="40"></picture></h2>

| Página aberta | O ícone abre |
|---|---|
| MK, AutoISP ou Service Desk, com O.S. Rápido ligado | O.S. Rápido |
| MK, só com MK Atalhos ligado | Opções do MK Atalhos |
| Native, com SIP ligado | Opções do SIP |
| Qualquer outra situação | Tela de ferramentas |

<kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> faz o mesmo que clicar no ícone.

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-regras-escuro.svg"><img src="marca/readme/titulo-regras-claro.svg" alt="Regras que não mudam" height="40"></picture></h2>

- **Desligado é desligado:** o código da ferramenta não entra na página.
- **Uma falha não derruba as outras:** o menu mostra qual ferramenta não carregou.
- **O F5 nunca é automático:** nada interrompe uma chamada ou um atendimento.
- **Sem coleta nova:** nenhum dado novo passa a sair do navegador. A Feixe só consulta no GitHub se há versão nova.
- **Só dados fictícios** em código, teste, exemplo e imagem.

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-situacao-escuro.svg"><img src="marca/readme/titulo-situacao-claro.svg" alt="Em que pé está" height="40"></picture></h2>

<p><img src="marca/readme/etapas.svg" alt="Etapas: projeto e marca, construção e testes, feitos; piloto, em andamento; todo o time, a fazer." width="100%"></p>

A Feixe está em uso por um grupo pequeno, antes de ir para todo o time. Encontrou um problema? Veja [Deu problema?](docs/manual.md#problemas). As novidades de cada versão ficam em [Versões da Feixe](CHANGELOG.md).

<h2><picture><source media="(prefers-color-scheme: dark)" srcset="marca/readme/titulo-pastas-escuro.svg"><img src="marca/readme/titulo-pastas-claro.svg" alt="O que tem aqui" height="40"></picture></h2>

| Pasta | Conteúdo |
|---|---|
| [`docs`](docs) | [Manual de uso](docs/manual.md), [projeto](docs/2026-12-31-extensao-unica-design.md) e [plano de construção](docs/2026-12-31-extensao-unica-plano.md) |
| [`extensao`](extensao) | Código da extensão |
| [`pacotes`](pacotes) | ZIP de cada versão |
| [`marca`](marca) | Logo, símbolo, ícones e [regras de uso](marca/README.md) |
| [`teste-atualizacao`](teste-atualizacao) | Extensão mínima para testar a atualização no Brave |

**Quem mantém:** Supervisão do Suporte Interno, ETECC Telecom.

<p><img src="marca/readme/rodape.svg" alt="" width="100%"></p>
