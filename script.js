// Gartenplaner JavaScript
class GardenPlanner {
    constructor() {
        this.garden = Array(10).fill().map(() => Array(10).fill(null));
        this.plants = this.initializePlants();
        this.currentCategory = 'all';
        
        this.initializeEventListeners();
        this.createGardenGrid();
        this.loadPlantLibrary();
        this.loadGardenFromStorage();
    }

    initializePlants() {
        return [
            { name: 'Tomate', category: 'vegetables', emoji: '🍅', description: 'Sonnig, nährstoffreich' },
            { name: 'Basilikum', category: 'herbs', emoji: '🌿', description: 'Warm, feucht' },
            { name: 'Kartoffel', category: 'vegetables', emoji: '🥔', description: 'Tiefe Erde, kühl' },
            { name: 'Erdbeere', category: 'fruits', emoji: '🍓', description: 'Sonnig, sauer' },
            { name: 'Rosmarin', category: 'herbs', emoji: '🌿', description: 'Trocken, sonnig' },
            { name: 'Gurke', category: 'vegetables', emoji: '🥒', description: 'Warm, feucht' },
            { name: 'Apfel', category: 'fruits', emoji: '🍎', description: 'Kühl, sonnig' },
            { name: 'Ringelblume', category: 'flowers', emoji: '🌼', description: 'Sonnig, trocken' },
            { name: 'Petersilie', category: 'herbs', emoji: '🌿', description: 'Halbschatten, feucht' },
            { name: 'Paprika', category: 'vegetables', emoji: '🌶️', description: 'Warm, sonnig' },
            { name: 'Lavendel', category: 'herbs', emoji: '💜', description: 'Trocken, sonnig' },
            { name: 'Sonnenblume', category: 'flowers', emoji: '🌻', description: 'Sonnig, windgeschützt' }
        ];
    }

    initializeEventListeners() {
        // Haupt-Buttons
        document.getElementById('addPlantBtn').addEventListener('click', () => this.showPlantModal());
        document.getElementById('clearGardenBtn').addEventListener('click', () => this.clearGarden());
        document.getElementById('saveGardenBtn').addEventListener('click', () => this.saveGarden());
        document.getElementById('loadGardenBtn').addEventListener('click', () => this.loadGarden());
        document.getElementById('showTipsBtn').addEventListener('click', () => this.toggleTips());

        // Modal
        document.getElementById('plantForm').addEventListener('submit', (e) => this.handlePlantSubmit(e));
        document.querySelector('.close').addEventListener('click', () => this.hidePlantModal());
        document.getElementById('plantModal').addEventListener('click', (e) => {
            if (e.target.id === 'plantModal') this.hidePlantModal();
        });

        // Kategorie-Buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterPlants(e.target.dataset.category));
        });
    }

    createGardenGrid() {
        const grid = document.getElementById('gardenGrid');
        grid.innerHTML = '';
        
        for (let y = 0; y < 10; y++) {
            for (let x = 0; x < 10; x++) {
                const plot = document.createElement('div');
                plot.className = 'garden-plot';
                plot.dataset.x = x;
                plot.dataset.y = y;
                plot.addEventListener('click', () => this.handlePlotClick(x, y));
                
                if (this.garden[y][x]) {
                    plot.classList.add('occupied');
                    plot.textContent = this.garden[y][x].emoji;
                    plot.title = this.garden[y][x].name;
                }
                
                grid.appendChild(plot);
            }
        }
    }

    handlePlotClick(x, y) {
        if (this.garden[y][x]) {
            // Pflanze entfernen
            this.garden[y][x] = null;
            this.createGardenGrid();
            this.showNotification('Pflanze entfernt!', 'success');
        } else {
            // Pflanze hinzufügen - Modal öffnen
            this.showPlantModal();
            document.getElementById('plantX').value = x;
            document.getElementById('plantY').value = y;
        }
    }

    showPlantModal() {
        document.getElementById('plantModal').classList.remove('hidden');
        document.getElementById('plantName').focus();
    }

    hidePlantModal() {
        document.getElementById('plantModal').classList.add('hidden');
        document.getElementById('plantForm').reset();
    }

    handlePlantSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('plantName').value;
        const category = document.getElementById('plantCategory').value;
        const x = parseInt(document.getElementById('plantX').value);
        const y = parseInt(document.getElementById('plantY').value);
        
        if (this.garden[y][x]) {
            this.showNotification('Dieser Platz ist bereits belegt!', 'error');
            return;
        }
        
        const plant = {
            name: name,
            category: category,
            emoji: this.getPlantEmoji(name),
            x: x,
            y: y
        };
        
        this.garden[y][x] = plant;
        this.createGardenGrid();
        this.hidePlantModal();
        this.showNotification(`${name} wurde hinzugefügt!`, 'success');
    }

    getPlantEmoji(name) {
        const plant = this.plants.find(p => p.name.toLowerCase() === name.toLowerCase());
        return plant ? plant.emoji : '🌱';
    }

    clearGarden() {
        if (confirm('Möchtest du wirklich den ganzen Garten leeren?')) {
            this.garden = Array(10).fill().map(() => Array(10).fill(null));
            this.createGardenGrid();
            this.showNotification('Garten wurde geleert!', 'success');
        }
    }

    saveGarden() {
        const gardenData = {
            garden: this.garden,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('gardenPlanner', JSON.stringify(gardenData));
        this.showNotification('Garten wurde gespeichert!', 'success');
    }

    loadGarden() {
        const saved = localStorage.getItem('gardenPlanner');
        if (saved) {
            const gardenData = JSON.parse(saved);
            this.garden = gardenData.garden;
            this.createGardenGrid();
            this.showNotification('Garten wurde geladen!', 'success');
        } else {
            this.showNotification('Kein gespeicherter Garten gefunden!', 'error');
        }
    }

    loadGardenFromStorage() {
        const saved = localStorage.getItem('gardenPlanner');
        if (saved) {
            const gardenData = JSON.parse(saved);
            this.garden = gardenData.garden;
            this.createGardenGrid();
        }
    }

    loadPlantLibrary() {
        this.filterPlants('all');
    }

    filterPlants(category) {
        this.currentCategory = category;
        
        // Kategorie-Buttons aktualisieren
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        // Pflanzen filtern
        const filteredPlants = category === 'all' 
            ? this.plants 
            : this.plants.filter(plant => plant.category === category);
        
        this.displayPlants(filteredPlants);
    }

    displayPlants(plants) {
        const plantList = document.getElementById('plantList');
        plantList.innerHTML = '';
        
        plants.forEach(plant => {
            const card = document.createElement('div');
            card.className = 'plant-card';
            card.innerHTML = `
                <h3>${plant.emoji} ${plant.name}</h3>
                <p>${plant.description}</p>
            `;
            card.addEventListener('click', () => this.addPlantToGarden(plant));
            plantList.appendChild(card);
        });
    }

    addPlantToGarden(plant) {
        // Finde einen freien Platz
        for (let y = 0; y < 10; y++) {
            for (let x = 0; x < 10; x++) {
                if (!this.garden[y][x]) {
                    this.garden[y][x] = { ...plant, x, y };
                    this.createGardenGrid();
                    this.showNotification(`${plant.name} wurde hinzugefügt!`, 'success');
                    return;
                }
            }
        }
        this.showNotification('Kein freier Platz im Garten!', 'error');
    }

    toggleTips() {
        const tipsContent = document.getElementById('tipsContent');
        const tipsBtn = document.getElementById('showTipsBtn');
        
        if (tipsContent.classList.contains('hidden')) {
            tipsContent.classList.remove('hidden');
            tipsBtn.textContent = 'Tipps verstecken';
        } else {
            tipsContent.classList.add('hidden');
            tipsBtn.textContent = 'Tipps anzeigen';
        }
    }

    showNotification(message, type = 'info') {
        // Erstelle Notification Element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        // Farbe basierend auf Typ
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            info: '#2196F3'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        // Nach 3 Sekunden entfernen
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// CSS für Notifications hinzufügen
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Gartenplaner initialisieren wenn DOM geladen ist
document.addEventListener('DOMContentLoaded', () => {
    new GardenPlanner();
});

// Zusätzliche Utility-Funktionen
function addSuccessAnimation(element) {
    element.classList.add('success-animation');
    setTimeout(() => {
        element.classList.remove('success-animation');
    }, 600);
}

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('plantModal');
        if (!modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
        }
    }
});

// Debug-Funktionen (nur für Entwicklung)
window.gardenPlanner = {
    clearAll: () => {
        localStorage.removeItem('gardenPlanner');
        location.reload();
    },
    exportGarden: () => {
        const garden = JSON.parse(localStorage.getItem('gardenPlanner') || '{}');
        console.log('Garten Export:', garden);
        return garden;
    }
};