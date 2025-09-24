// Funzione per calcolare i posti liberi
function calculateFreeSlots() {
    let totalAssigned = 0;
    let totalMax = 0;

    // Controlla se l'overlay del museo è visibile
    const museumOverlay = document.getElementById('moveCulturalGoods');
    if (!museumOverlay || window.getComputedStyle(museumOverlay).display === 'none') {
        return null; // Non siamo nella pagina del museo, non fare nulla.
    }

    // Seleziona tutti gli elementi <script> che contengono i dati dei musei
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

// Ascoltatore che risponde alla richiesta del popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getMuseumData') {
        const museumData = calculateFreeSlots();
        sendResponse({ data: museumData });
    }
});