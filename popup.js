// Definisci loadPlayerList a livello globale
const loadPlayerList = async (serverName) => {
    const playerListEl = document.getElementById('player-list');
    try {
        const response = await fetch(`https://ika-server-53v9wd325-sim1whos-projects.vercel.app/api/supabase/list?server_name=${encodeURIComponent(serverName)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();

        if (data && data.length > 0) {
            playerListEl.innerHTML = data
                .map(player => `<li>${player.player_name}: ${player.free_slots} posti liberi</li>`)
                .join('');
        } else {
            playerListEl.innerHTML = '<li>Nessun dato disponibile per questo server.</li>';
        }
    } catch (error) {
        console.error('Eccezione durante il caricamento della lista:', error);
        playerListEl.innerHTML = '<li>Errore imprevisto.</li>';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // Riferimenti agli elementi HTML
    const serverNameEl = document.getElementById('server-name');
    const playerNameEl = document.getElementById('player-name');
    const freeSlotsEl = document.getElementById('free-slots');
    const saveButton = document.getElementById('saveButton');
    const listaContainer = document.getElementById('lista-container');
    const loadListButton = document.getElementById('loadListButton');
    const listaGiocatori = document.getElementById('lista-giocatori');
    const listaStatus = document.getElementById('lista-status');

    // --- Configurazione API ---
    const API_BASE_URL = 'https://ika-server-53v9wd325-sim1whos-projects.vercel.app';

    let currentServer = ''; // Per memorizzare il server corrente

    // Chiedi i dati allo script di contenuto quando il popup viene aperto
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, { action: 'getData' }, (response) => {
                if (chrome.runtime.lastError) {
                    serverNameEl.textContent = 'Pagina non valida.';
                    playerNameEl.textContent = 'Pagina non valida.';
                    freeSlotsEl.textContent = 'Ricarica la pagina di Ikariam.';
                    saveButton.disabled = true;
                    return;
                }

                if (response && response.player && response.museum) {
                    currentServer = response.player.serverName;
                    serverNameEl.textContent = currentServer;
                    playerNameEl.textContent = response.player.playerName;

                    if (response.museum.max > 0) {
                        freeSlotsEl.textContent = response.museum.free;
                        saveButton.disabled = false;
                    } else {
                        freeSlotsEl.textContent = 'Apri la vista del museo.';
                        saveButton.disabled = true;
                    }

                    // Mostra il container della lista se il server è valido
                    if (currentServer !== 'Sconosciuto') {
                        listaContainer.style.display = 'block';
                    }
                } else {
                    serverNameEl.textContent = 'Non trovato.';
                    playerNameEl.textContent = 'Non trovato.';
                    freeSlotsEl.textContent = 'Non trovato.';
                    saveButton.disabled = true;
                }
            });
        }
    });

    // --- NUOVA PARTE: Logica per il pulsante "Salva Dati" con upsert ---
    saveButton.addEventListener('click', async () => {
        const serverName = serverNameEl.textContent;
        const playerName = playerNameEl.textContent;
        const freeSlots = parseInt(freeSlotsEl.textContent, 10);

        if (!serverName || !playerName || isNaN(freeSlots)) {
            alert('Dati non validi, impossibile salvare.');
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = 'Salvataggio in corso...';

        try {
            const dataToInsert = {
                server_name: serverName,
                player_name: playerName,
                free_slots: freeSlots
            };

            console.log('Attempting upsert:', dataToInsert);

            const response = await fetch(`${API_BASE_URL}/api/supabase/upsert`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToInsert)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Dati salvati/aggiornati con successo:', data);
            saveButton.textContent = 'Dati Salvati/Aggiornati!';
            loadPlayerList(serverName); // Aggiorna la lista
            setTimeout(() => {
                saveButton.textContent = 'Salva Dati';
                saveButton.disabled = false;
            }, 2000);
        } catch (error) {
            console.error('Errore durante il salvataggio:', error);
            alert(`Errore nel salvataggio: ${error.message || 'Sconosciuto'}`);
            saveButton.textContent = 'Errore! Riprova.';
            setTimeout(() => {
                saveButton.textContent = 'Salva Dati';
                saveButton.disabled = false;
            }, 3000);
        }
    });
    // --- FINE NUOVA PARTE ---

    // Nuova logica per il pulsante "Carica Lista"
    loadListButton.addEventListener('click', async () => {
        if (!currentServer || currentServer === 'Sconosciuto') {
            listaStatus.textContent = 'Server non valido.';
            listaStatus.className = 'error';
            return;
        }

        loadListButton.disabled = true;
        loadListButton.textContent = 'Caricamento...';
        listaStatus.textContent = 'Caricamento dati...';
        listaStatus.className = 'loading';

        try {
            const response = await fetch(`${API_BASE_URL}/api/supabase/list?server_name=${encodeURIComponent(currentServer)}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();

            // Pulisci la lista
            listaGiocatori.innerHTML = '';

            if (data && data.length > 0) {
                data.forEach(item => {
                    const li = document.createElement('li');
                    li.textContent = `${item.player_name}: ${item.free_slots} posti liberi`;
                    listaGiocatori.appendChild(li);
                });
                listaStatus.textContent = `Trovati ${data.length} record.`;
                listaStatus.className = '';
            } else {
                listaStatus.textContent = 'Nessun dato trovato per questo server.';
                listaStatus.className = '';
            }

        } catch (error) {
            console.error('Errore durante il caricamento lista:', error);
            listaStatus.textContent = `Errore: ${error.message || 'Sconosciuto'}`;
            listaStatus.className = 'error';
        } finally {
            loadListButton.disabled = false;
            loadListButton.textContent = 'Carica Lista';
        }
    });
});