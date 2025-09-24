document.addEventListener('DOMContentLoaded', () => {
    const resultDiv = document.getElementById('result');

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getMuseumData' }, (response) => {
            if (response && response.data) {
                const freeSpaces = response.data.free;
                resultDiv.textContent = `Hai a disposizione ${freeSpaces} posti liberi al museo.`;
            } else {
                resultDiv.textContent = 'Impossibile caricare i dati. Assicurati di essere nella pagina del museo.';
            }
        });
    });
});