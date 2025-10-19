// Funzione per calcolare i posti liberi nel museo
function calculateFreeSlots() {
    let totalAssigned = 0;
    let totalMax = 0;

    const museumOverlay = document.getElementById('moveCulturalGoods');
    if (!museumOverlay || window.getComputedStyle(museumOverlay).display === 'none') {
        return null;
    }

    const scripts = museumOverlay.querySelectorAll('script:not([src])');

    scripts.forEach(script => {
        const scriptContent = script.textContent;
        const iniValueMatch = scriptContent.match(/iniValue:\s*(\d+)/);
        const maxValueMatch = scriptContent.match(/maxValue:\s*(\d+)/);

        if (iniValueMatch && maxValueMatch) {
            totalAssigned += parseInt(iniValueMatch[1]);
            totalMax += parseInt(maxValueMatch[1]);
        }
    });

    const freeSpaces = totalMax - totalAssigned;

    return {
        assigned: totalAssigned,
        max: totalMax,
        free: freeSpaces
    };
}

// Funzione per estrarre il nome del giocatore e del server
function getPlayerAndServerData() {
    let playerName = 'Sconosciuto';
    let serverName = 'Sconosciuto';

    // Estrazione del nome del server dal tag <title>
    const pageTitle = document.title;
    const serverNameMatch = pageTitle.match(/Mondo\s(.*?)$/);
    if (serverNameMatch) {
        serverName = serverNameMatch[1].trim();
    }

    // Estrazione del nome del giocatore dal tag <a> con l'attributo title
    const playerLink = document.querySelector('li.avatarName a[title]');
    if (playerLink) {
        playerName = playerLink.getAttribute('title');
    }

    return {
        playerName: playerName,
        serverName: serverName
    };
}

// Ascoltatore che risponde alla richiesta del popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getData') {
        const museumData = calculateFreeSlots();
        const playerAndServerData = getPlayerAndServerData();
        sendResponse({
            museum: museumData,
            player: playerAndServerData
        });
    }
});

console.log('Content script per Ikariam caricato.');