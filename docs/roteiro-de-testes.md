# Roteiro de testes nos sistemas reais

Para a Supervisão marcar antes do piloto. Os testes automáticos usam páginas fictícias; aqui é com login, nos sistemas de verdade. Faça fora do pico e sem cliente em linha.

**Preparar:** desative as extensões antigas antes de instalar a Feixe. As duas juntas não funcionam direito.
**Marcar:** ✔ funcionou, ✘ falhou (anote o que apareceu), – não se aplica. Não anote nome, telefone nem outro dado de cliente.

## 1. Instalação e menu

| Conferir | Chrome | Edge | Brave |
|---|:-:|:-:|:-:|
| Instala e abre a lista, com tudo desligado | | | |
| O ícone aparece bem na barra, em tema claro e escuro | | | |
| Ligar uma ferramenta e apertar F5: ela aparece na página | | | |
| Desligar e apertar F5: ela some | | | |
| Fechar e abrir o navegador: as escolhas continuam | | | |

## 2. Ferramentas

| Conferir | Chrome | Edge | Brave |
|---|:-:|:-:|:-:|
| **O.S. Rápido:** no MK, com atendimento aberto, o ícone abre a ferramenta e **Gerar O.S.** monta o texto certo | | | |
| O.S. Rápido: os outros tipos (ponto adicional, mudança de endereço, mudança de cômodo e reparo de TV) trazem contato, "cliente desde" e Maps do atendimento aberto | | | |
| O.S. Rápido: arrastar o canto da tela muda o tamanho; o botão de janela própria leva o que foi digitado | | | |
| O.S. Rápido: mostra o técnico da região | | | |
| O.S. Rápido: lê o sinal no AutoISP e o telefone no Huggy e no Native | | | |
| **MK Atalhos:** a barra aparece e os filtros funcionam | | | |
| **Huggy Modern UI:** tema claro e escuro | | | |
| Huggy: a onda aparece nos áudios e o áudio toca ⚠️ atenção no Brave | | | |
| **SIP Agent Booster:** fazer e receber uma ligação de teste entre colegas | | | |
| SIP: o mini-telefone abre e atende ⚠️ atenção no Brave | | | |
| SIP: o indicador de qualidade muda durante a ligação ⚠️ atenção no Brave | | | |
| SIP: **atendimento automático vem desligado** | | | |
| **Limpeza Huawei:** ao ligar, o navegador pede acesso; aceitar | | | |
| Huawei: o botão **Apagar todos** aparece no roteador (AX2, AX3 ou WS) | | | |
| Huawei: algum roteador abre por `https://`? Se sim, anote o modelo: nele o botão não aparece | | | |
| Huawei: desligar, apertar F5 no MK, no Huggy e no Native: as outras continuam | | | |

No Brave, deixe a proteção (o escudo do leão) como vem de fábrica.

## 3. Todas ligadas

| Conferir | Chrome | Edge | Brave |
|---|:-:|:-:|:-:|
| Um atendimento de teste do começo ao fim, sem clique a mais do que hoje para gerar a O.S. | | | |
| MK, Huggy e Native abertos por 30 minutos sem travar | | | |

## 4. Atualização

Só dá para testar depois de publicar a 1.0.0 e a 1.0.1.

| Conferir | Chrome | Edge | Brave |
|---|:-:|:-:|:-:|
| Brave: seguir **Ver como**; o aviso "Falta liberar a atualização" some | – | – | |
| O "1" aparece no ícone e o menu mostra **Atualizar** | | | |
| **Atualizar agora**, escolher a pasta: passa para a 1.0.1 e reabre com o resultado | | | |
| Negar a permissão da pasta: a tela explica e deixa tentar de novo | | | |
| Fechar o navegador, abrir e atualizar outra vez: não pede a pasta de novo (pedir só a permissão é aceitável) | | | |
| Voltar à versão anterior pelo ZIP | | | |

**Libera o piloto:** seções 1 a 4 sem ✘ que impeça o atendimento.

Testado por: ________ Data: ____/____/______ Versão: ________
