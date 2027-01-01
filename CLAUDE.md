# Feixe

Extensão única do Suporte Interno (Manifest V3, JavaScript puro, sem compilação e sem dependências). Quem mantém: Supervisão do Suporte Interno.
A pasta local se chama `ETECC_Ferramentas`; o repositório é `ChromeExtensionsETECC/Feixe`.

## Onde fica cada coisa

- `extensao/nucleo/`: catálogo, liga/desliga, menu, eventos do navegador e atualizador.
- `extensao/nucleo/telas.css`: cores, chaves animadas e telas de opções. A tela de atualização tem estilo próprio, dentro de `atualizador.js`.
- `extensao/ferramentas/`: as ferramentas. Mantenha o comportamento original; mude só o necessário para conviverem.
- `testes/`: testes de código. `testes/navegador/`: testes com o navegador de verdade e páginas fictícias.
- `scripts/empacotar.cjs`: gera o pacote em `pacotes/`.
- `docs/`: projeto, plano, roteiro de testes e piloto. `marca/`: logo e regras de uso.

## Testar

```
node --test "testes/*.test.js"
node testes/navegador/rodar.cjs chrome
node testes/navegador/rodar.cjs edge
node testes/navegador/rodar.cjs brave
```

Rode um navegador por vez: juntos, a lentidão causa falha falsa. Depois, siga `docs/roteiro-de-testes.md` nos sistemas reais.

## Cuidados que já custaram caro

- **`atualizador.js` fica em um arquivo só.** Dividido, uma gravação interrompida o deixaria com partes de duas versões, sem conseguir tentar de novo.
- **O acesso extra da Huawei é só `http://`.** Se cobrisse `https://`, desligar a Huawei tiraria o acesso das outras ferramentas.
- **As ferramentas dividem o mesmo armazenamento.** O O.S. Rápido usa `cfg` na área `local` e o SIP usa `cfg` na área `sync`. Todo `onChanged` confere a área e a chave. As chaves do núcleo começam com `etecc:`.
- **Nunca recarregar a página do operador.** Só pedir o F5.
- **Caminhos internos começam em `ferramentas/<id>/`.**
- **TopChannel** veio do projeto `topchannel-melhorado`, recolorido para as cores do próprio site. Lá as mensagens prontas ficam ocultas; aqui o suporte usa, então continuam visíveis.
- **TopChannel no Brave:** nada de `backdrop-filter` nas janelas de encerramento. O site já borra a página inteira ali, e a soma deixava a tela em branco. Depois de mexer no estilo, teste um encerramento no Brave.

## Incluir uma ferramenta

1. Copie os arquivos para `extensao/ferramentas/<id>/`, sem o manifest nem o atualizador próprio.
2. Descreva em `nucleo/catalogo.js`: nome, descrição, versão, sites e scripts, na ordem original.
3. Acrescente em `manifest.json` só os acessos que faltarem. Acesso novo faz o navegador pedir confirmação a todos.
4. Tela de opções: inclua `/nucleo/voltar.js` no fim.
5. Inclua um sinal visível dela em `testes/navegador/rodar.cjs`.

## Lançar uma versão

1. Aumente `version` em `extensao/manifest.json` e escreva a mudança no `CHANGELOG.md`.
2. Se mudou uma ferramenta, aumente a versão dela no catálogo e no `VERSAO_FERRAMENTA` dos arquivos dela.
3. Rode todos os testes, grave o commit e rode `node scripts/empacotar.cjs`. O pacote leva tudo o que estiver em `extensao/`, mesmo fora do commit.
4. Rode os testes de código de novo: eles comparam o pacote com o código.
5. **Só com o OK da Supervisão:** envie código e `pacotes/` juntos para a `main`. A partir daí, todo mundo recebe o aviso.
6. Espere uns 5 minutos antes de conferir: o GitHub ainda entrega a versão anterior nesse intervalo, e a Feixe diz que está atualizada.

Uma versão já publicada nunca muda de conteúdo: corrigiu, aumente o número. Guarde os pacotes antigos; são a volta à versão anterior.

**Primeira publicação:** envie o conteúdo em um commit novo sobre a `main`, sem o histórico do ramo `construcao-1.0`. Os commits antigos dele têm nomes de colaboradores em comentários das extensões originais.

## Regras

- **LGPD:** nenhum dado real de cliente ou colaborador em código, teste, exemplo, imagem ou log. O repositório será público.
- **Nenhum teste automático acessa MK, Huggy, Native ou AutoISP.** As páginas são fictícias e a rede fica bloqueada.
- Sem credenciais no código.
- Publicar, enviar código ou mudar a visibilidade do repositório exige confirmação da Supervisão.
