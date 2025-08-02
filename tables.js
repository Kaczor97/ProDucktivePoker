// Table data - will be loaded from localStorage
let tables = [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
    
    // Load tables from localStorage
    loadTablesFromStorage();
    
    // Update stats
    updateStats();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Listen for storage changes to refresh tables when admin creates new ones
    window.addEventListener('storage', function(e) {
        if (e.key === 'tables') {
            loadTablesFromStorage();
            updateStats();
        }
    });
    
    // Refresh tables when page becomes visible (in case admin created tables in another tab)
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) {
            loadTablesFromStorage();
            updateStats();
        }
    });
});

// Load tables from localStorage
function loadTablesFromStorage() {
    const savedTables = localStorage.getItem('tables');
    if (savedTables) {
        tables = JSON.parse(savedTables);
    } else {
        // Default tables if none exist in localStorage
        tables = [
            {
                id: 1,
                name: "Beginner's Paradise",
                status: "active",
                players: 0,
                maxPlayers: 8,
                entryFee: 10,
                minBet: 1,
                maxBet: 50,
                pot: 0,
                gameSpeed: "slow",
                stakeLevel: "micro",
                description: "Perfect for new players learning the ropes",
                smallBlind: 25,
                bigBlind: 50,
                ante: 0
            },
            {
                id: 2,
                name: "Quick Cash",
                status: "waiting",
                players: 0,
                maxPlayers: 6,
                entryFee: 25,
                minBet: 5,
                maxBet: 100,
                pot: 0,
                gameSpeed: "fast",
                stakeLevel: "low",
                description: "Fast-paced action for experienced players",
                smallBlind: 25,
                bigBlind: 50,
                ante: 0
            },
            {
                id: 3,
                name: "High Stakes Elite",
                status: "waiting",
                players: 0,
                maxPlayers: 8,
                entryFee: 500,
                minBet: 50,
                maxBet: 1000,
                pot: 0,
                gameSpeed: "normal",
                stakeLevel: "high",
                description: "For serious players with deep pockets",
                smallBlind: 100,
                bigBlind: 200,
                ante: 0
            }
        ];
        localStorage.setItem('tables', JSON.stringify(tables));
    }
    
    // Render tables
    renderTables();
}

// Render tables
function renderTables() {
    const tablesGrid = document.getElementById('tablesGrid');
    if (!tablesGrid) return;
    
    tablesGrid.innerHTML = '';
    
    tables.forEach(table => {
        const tableCard = createTableCard(table);
        tablesGrid.appendChild(tableCard);
    });
}

// Load tables (renamed from original loadTables for clarity)
function loadTables() {
    renderTables();
}

// Create table card
function createTableCard(table) {
    const card = document.createElement('div');
    card.className = 'table-card';
    card.onclick = () => joinTable(table.id);
    
    const statusClass = table.status === 'active' ? 'active' : 
                       table.status === 'waiting' ? 'waiting' : 'full';
    
    const canJoin = table.status !== 'full' && table.players < table.maxPlayers;
    
    card.innerHTML = `
        <div class="table-header">
            <div class="table-name">${table.name}</div>
            <div class="table-status ${statusClass}">${table.status}</div>
        </div>
        
        <div class="table-info">
            <div class="info-item">
                <div class="info-label">Entry Fee</div>
                <div class="info-value">🦆 ${table.entryFee} DD</div>
            </div>
            <div class="info-item">
                <div class="info-label">Players</div>
                <div class="info-value">${table.players}/${table.maxPlayers}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Min Bet</div>
                <div class="info-value">🦆 ${table.minBet} DD</div>
            </div>
            <div class="info-item">
                <div class="info-label">Max Bet</div>
                <div class="info-value">🦆 ${table.maxBet} DD</div>
            </div>
        </div>
        
        <div class="table-stats">
            <div class="stat-item">
                <div class="stat-value">🦆 ${table.pot.toLocaleString()}</div>
                <div class="stat-label">Current Pot</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${table.gameSpeed}</div>
                <div class="stat-label">Speed</div>
            </div>
        </div>
        
        <div class="table-actions">
            <button class="btn-join" ${!canJoin ? 'disabled' : ''} onclick="event.stopPropagation(); joinTable(${table.id})">
                ${canJoin ? 'Join Table' : 'Table Full'}
            </button>
            <button class="btn-watch" onclick="event.stopPropagation(); watchTable(${table.id})">
                Watch
            </button>
        </div>
    `;
    
    return card;
}

// Filter tables
function filterTables() {
    const stakeFilter = document.getElementById('stakeFilter').value;
    const playersFilter = document.getElementById('playersFilter').value;
    const speedFilter = document.getElementById('speedFilter').value;
    
    let filteredTables = tables;
    
    // Filter by stake level
    if (stakeFilter !== 'all') {
        filteredTables = filteredTables.filter(table => table.stakeLevel === stakeFilter);
    }
    
    // Filter by number of players
    if (playersFilter !== 'all') {
        const [min, max] = playersFilter.split('-').map(Number);
        filteredTables = filteredTables.filter(table => {
            const playerCount = table.players;
            return playerCount >= min && playerCount <= max;
        });
    }
    
    // Filter by game speed
    if (speedFilter !== 'all') {
        filteredTables = filteredTables.filter(table => table.gameSpeed === speedFilter);
    }
    
    // Update display
    const tablesGrid = document.getElementById('tablesGrid');
    if (!tablesGrid) return;
    
    tablesGrid.innerHTML = '';
    
    if (filteredTables.length === 0) {
        tablesGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎮</div>
                <h3>No tables found</h3>
                <p>Try adjusting your filters to find available tables.</p>
            </div>
        `;
    } else {
        filteredTables.forEach(table => {
            const tableCard = createTableCard(table);
            tablesGrid.appendChild(tableCard);
        });
    }
}

// Join table
function joinTable(tableId) {
    if (!currentUser) {
        showNotification('Please log in to join a table', 'error');
        openAuthModal();
        return;
    }
    
    const table = tables.find(t => t.id === tableId);
    if (!table) {
        showNotification('Table not found', 'error');
        return;
    }
    
    if (table.status === 'full') {
        showNotification('This table is full', 'error');
        return;
    }
    
    if (table.players >= table.maxPlayers) {
        showNotification('This table is full', 'error');
        return;
    }
    
    if (currentUser.balance < table.entryFee) {
        showNotification('Insufficient balance to join this table', 'error');
        return;
    }
    
    // Deduct entry fee
    currentUser.balance -= table.entryFee;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Update user balance in users array
    const savedUsers = localStorage.getItem('users');
    if (savedUsers) {
        const users = JSON.parse(savedUsers);
        const userIndex = users.findIndex(u => u.username === currentUser.username);
        if (userIndex !== -1) {
            users[userIndex].balance = currentUser.balance;
            localStorage.setItem('users', JSON.stringify(users));
        }
    }
    
    // Update table
    table.players++;
    if (table.players >= table.maxPlayers) {
        table.status = 'full';
    } else if (table.players > 0) {
        table.status = 'active';
    }
    
    // Save updated tables to localStorage
    localStorage.setItem('tables', JSON.stringify(tables));
    
    showNotification(`Joined ${table.name}!`, 'success');
    
    // Redirect to game table
    setTimeout(() => {
        window.location.href = `game.html?table=${tableId}`;
    }, 1000);
}

// Watch table
function watchTable(tableId) {
    const table = tables.find(t => t.id === tableId);
    if (!table) {
        showNotification('Table not found', 'error');
        return;
    }
    
    showNotification(`Watching ${table.name}`, 'info');
    
    // Redirect to game table in spectator mode
    setTimeout(() => {
        window.location.href = `game.html?table=${tableId}&watch=true`;
    }, 1000);
}

// Update stats
function updateStats() {
    const activeTables = tables.filter(t => t.status === 'active').length;
    const totalPlayers = tables.reduce((sum, t) => sum + t.players, 0);
    const totalPot = tables.reduce((sum, t) => sum + t.pot, 0);
    const handsPlayed = Math.floor(Math.random() * 50000) + 40000; // Random for demo
    
    document.getElementById('activeTables').textContent = activeTables;
    document.getElementById('totalPlayers').textContent = totalPlayers;
    document.getElementById('totalPot').textContent = (totalPot / 1000).toFixed(1) + 'K';
    document.getElementById('handsPlayed').textContent = (handsPlayed / 1000).toFixed(0) + 'K';
}

// Simulate real-time updates
setInterval(() => {
    // Randomly update pot values
    tables.forEach(table => {
        if (Math.random() < 0.1) { // 10% chance each interval
            const change = Math.floor(Math.random() * 200) - 100;
            table.pot = Math.max(0, table.pot + change);
        }
    });
    
    // Randomly change player counts (only for empty tables to simulate other players joining)
    tables.forEach(table => {
        if (table.players === 0 && Math.random() < 0.05) { // 5% chance each interval for empty tables
            const newCount = Math.floor(Math.random() * 3) + 1; // 1-3 players
            if (newCount <= table.maxPlayers) {
                table.players = newCount;
                
                // Update status
                if (table.players >= table.maxPlayers) {
                    table.status = 'full';
                } else if (table.players > 0) {
                    table.status = 'active';
                } else {
                    table.status = 'waiting';
                }
            }
        }
    });
    
    // Save updated tables to localStorage
    localStorage.setItem('tables', JSON.stringify(tables));
    
    // Reload tables if there were changes
    renderTables();
    updateStats();
}, 5000); // Update every 5 seconds

// Refresh tables from localStorage
function refreshTables() {
    loadTablesFromStorage();
    updateStats();
}

// Export functions for use in other pages
window.TablesApp = {
    tables,
    joinTable,
    watchTable,
    filterTables,
    refreshTables
}; 