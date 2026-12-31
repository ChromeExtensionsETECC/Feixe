# Teste de atualização no Brave

Extensão descartável. Responde a uma pergunta: a extensão consegue se atualizar sozinha no Brave?
Ela só grava dentro da própria pasta e consulta a versão pública da extensão da Huggy no GitHub. Não lê MK, Huggy nem Native.

## Roteiro (fora de atendimento: o Brave será reiniciado)

1. Extraia o ZIP em uma pasta fixa, por exemplo `C:\Extensoes\Teste-ETECC`.
2. No Brave, abra `brave://extensions` e ligue o **Modo do desenvolvedor**. Deixe ligado.
3. Clique em **Carregar sem compactação** e escolha a pasta `extensao`. A página do teste abre sozinha.
4. Se aparecer "acesso a pastas está bloqueado", siga os passos da tela e volte pelo ícone da extensão.
5. Clique em **Atualizar agora**, escolha a mesma pasta `extensao` e permita a edição. A versão deve passar para **1.0.1**.
6. Clique em **Atualizar agora** outra vez. Deve ir para **1.0.2**, sem pedir a pasta.
7. Feche o Brave por completo, abra de novo e repita. Deve ir para **1.0.3**. Pedir só a permissão é aceitável.
8. Clique em **Copiar resultado** e envie o texto.

**Passou:** chegou à 1.0.3 e a pasta foi escolhida uma única vez.
**Não passou:** a opção não existe no Brave, o bloqueio continua depois de reiniciar ou a versão não muda. Anote em qual passo parou.

Ao terminar, clique em **Remover** em `brave://extensions` e apague a pasta. Se não for mais usar a atualização no Brave, volte a opção para **Default**.
