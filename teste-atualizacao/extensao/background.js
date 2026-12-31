const abrir = () => chrome.tabs.create({ url: chrome.runtime.getURL("teste.html") });
chrome.action.onClicked.addListener(abrir);
// Recarregar fecha a página do teste: reabre para mostrar o resultado.
chrome.runtime.onInstalled.addListener(abrir);
