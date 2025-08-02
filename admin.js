// Admin state
let adminState = {
    users: [],
    tables: [],
    settings: {
        defaultBalance: 1000,
        maxPlayers: 8,
        actionTimeout: 30,
        autoShuffle: true,
        showHistory: true,
        enableChat: true
    }
};

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
        window.location.href = 'index.html';
        return;
    }
    
    const user = JSON.parse(savedUser);
    if (!user.isAdmin) {
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize admin panel
    initializeAdminPanel();
});

// Initialize admin panel
function initializeAdminPanel() {
    // Load data
    loadUsers();
    loadTables();
    loadSettings();
    
    // Update stats
    updateStats();
    
    // Set up event listeners
    setupEventListeners();
}

// Load users
function loadUsers() {
    // Get users from localStorage or use default
    const savedUsers = localStorage.getItem('users');
    if (savedUsers) {
        adminState.users = JSON.parse(savedUsers);
    } else {
        // Default users
        adminState.users = [
            { username: 'admin', password: 'admin123', email: 'admin@producktive.com', balance: 100000, isAdmin: true, status: 'active' },
            { username: 'player1', password: 'test123', email: 'player1@test.com', balance: 5000, isAdmin: false, status: 'active' },
            { username: 'player2', password: 'test123', email: 'player2@test.com', balance: 3000, isAdmin: false, status: 'active' }
        ];
        localStorage.setItem('users', JSON.stringify(adminState.users));
    }
    
    renderUsersTable();
}

// Load tables
function loadTables() {
    // Get tables from localStorage or use default
    const savedTables = localStorage.getItem('tables');
    if (savedTables) {
        adminState.tables = JSON.parse(savedTables);
    } else {
        // Default tables
        adminState.tables = [
            { id: 1, name: "Beginner's Paradise", status: "active", players: 6, maxPlayers: 8, entryFee: 10, minBet: 1, maxBet: 50 },
            { id: 2, name: "Quick Cash", status: "active", players: 4, maxPlayers: 6, entryFee: 25, minBet: 5, maxBet: 100 },
            { id: 3, name: "High Stakes Elite", status: "waiting", players: 2, maxPlayers: 8, entryFee: 500, minBet: 50, maxBet: 1000 }
        ];
        localStorage.setItem('tables', JSON.stringify(adminState.tables));
    }
    
    renderTablesTable();
}

// Load settings
function loadSettings() {
    const savedSettings = localStorage.getItem('adminSettings');
    if (savedSettings) {
        adminState.settings = { ...adminState.settings, ...JSON.parse(savedSettings) };
    }
    
    // Update form fields
    document.getElementById('defaultBalance').value = adminState.settings.defaultBalance;
    document.getElementById('maxPlayers').value = adminState.settings.maxPlayers;
    document.getElementById('actionTimeout').value = adminState.settings.actionTimeout;
    document.getElementById('autoShuffle').checked = adminState.settings.autoShuffle;
    document.getElementById('showHistory').checked = adminState.settings.showHistory;
    document.getElementById('enableChat').checked = adminState.settings.enableChat;
}

// Update stats
function updateStats() {
    const totalUsers = adminState.users.length;
    const activeTables = adminState.tables.filter(t => t.status === 'active').length;
    const totalBalance = adminState.users.reduce((sum, user) => sum + user.balance, 0);
    const handsPlayed = Math.floor(Math.random() * 50000) + 40000; // Random for demo
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('activeTables').textContent = activeTables;
    document.getElementById('totalBalance').textContent = totalBalance.toLocaleString();
    document.getElementById('handsPlayed').textContent = handsPlayed.toLocaleString();
}

// Render users table
function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    adminState.users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>🦆 ${user.balance.toLocaleString()}</td>
            <td><span class="status-badge ${user.isAdmin ? 'status-admin' : 'status-player'}">${user.isAdmin ? 'Admin' : 'Player'}</span></td>
            <td><span class="status-badge ${user.status === 'active' ? 'status-active' : 'status-inactive'}">${user.status}</span></td>
            <td class="table-actions">
                <button class="btn-action btn-edit" onclick="editUser('${user.username}')">Edit</button>
                <button class="btn-action ${user.status === 'active' ? 'btn-deactivate' : 'btn-activate'}" onclick="toggleUserStatus('${user.username}')">${user.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                <button class="btn-action btn-delete" onclick="deleteUser('${user.username}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Render tables table
function renderTablesTable() {
    const tbody = document.getElementById('tablesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    adminState.tables.forEach(table => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${table.name}</td>
            <td><span class="status-badge ${table.status === 'active' ? 'status-active' : 'status-inactive'}">${table.status}</span></td>
            <td>${table.players}/${table.maxPlayers}</td>
            <td>🦆 ${table.entryFee}</td>
            <td>🦆 ${table.minBet}</td>
            <td>🦆 ${table.maxBet}</td>
            <td>🦆 ${table.smallBlind || 25} / 🦆 ${table.bigBlind || 50}</td>
            <td>🦆 ${table.ante || 0}</td>
            <td class="table-actions">
                <button class="btn-action btn-edit" onclick="editTable(${table.id})">Edit</button>
                <button class="btn-action ${table.status === 'active' ? 'btn-deactivate' : 'btn-activate'}" onclick="toggleTableStatus(${table.id})">${table.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                <button class="btn-action btn-delete" onclick="deleteTable(${table.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Switch admin tab
function switchAdminTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName + 'Tab');
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to selected tab button
    const selectedButton = document.querySelector(`[onclick="switchAdminTab('${tabName}')"]`);
    if (selectedButton) {
        selectedButton.classList.add('active');
    }
}

// Search users
function searchUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    const filterValue = document.getElementById('userFilter').value;
    
    const filteredUsers = adminState.users.filter(user => {
        const matchesSearch = user.username.toLowerCase().includes(searchTerm) || 
                            user.email.toLowerCase().includes(searchTerm);
        const matchesFilter = filterValue === 'all' || 
                            (filterValue === 'admin' && user.isAdmin) ||
                            (filterValue === 'player' && !user.isAdmin);
        
        return matchesSearch && matchesFilter;
    });
    
    renderFilteredUsers(filteredUsers);
}

// Filter users
function filterUsers() {
    searchUsers(); // Reuse search function
}

// Render filtered users
function renderFilteredUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>🦆 ${user.balance.toLocaleString()}</td>
            <td><span class="status-badge ${user.isAdmin ? 'status-admin' : 'status-player'}">${user.isAdmin ? 'Admin' : 'Player'}</span></td>
            <td><span class="status-badge ${user.status === 'active' ? 'status-active' : 'status-inactive'}">${user.status}</span></td>
            <td class="table-actions">
                <button class="btn-action btn-edit" onclick="editUser('${user.username}')">Edit</button>
                <button class="btn-action ${user.status === 'active' ? 'btn-deactivate' : 'btn-activate'}" onclick="toggleUserStatus('${user.username}')">${user.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                <button class="btn-action btn-delete" onclick="deleteUser('${user.username}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Open add user modal
function openAddUserModal() {
    const modal = document.getElementById('addUserModal');
    if (modal) {
        modal.style.display = 'block';
        document.getElementById('addUserForm').reset();
    }
}

// Close add user modal
function closeAddUserModal() {
    const modal = document.getElementById('addUserModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Add user
function addUser(event) {
    event.preventDefault();
    
    const username = document.getElementById('newUsername').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    const balance = parseInt(document.getElementById('newBalance').value);
    const role = document.getElementById('newRole').value;
    
    // Check if username already exists
    if (adminState.users.find(u => u.username === username)) {
        showNotification('Username already exists', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        username: username,
        password: password,
        email: email,
        balance: balance,
        isAdmin: role === 'admin',
        status: 'active'
    };
    
    adminState.users.push(newUser);
    localStorage.setItem('users', JSON.stringify(adminState.users));
    
    closeAddUserModal();
    renderUsersTable();
    updateStats();
    showNotification('User added successfully', 'success');
}

// Edit user
function editUser(username) {
    const user = adminState.users.find(u => u.username === username);
    if (!user) return;
    
    document.getElementById('editUserId').value = user.username;
    document.getElementById('editUsername').value = user.username;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editBalance').value = user.balance;
    document.getElementById('editRole').value = user.isAdmin ? 'admin' : 'player';
    
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Close edit user modal
function closeEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Update user
function updateUser(event) {
    event.preventDefault();
    
    const username = document.getElementById('editUserId').value;
    const newUsername = document.getElementById('editUsername').value;
    const email = document.getElementById('editEmail').value;
    const balance = parseInt(document.getElementById('editBalance').value);
    const role = document.getElementById('editRole').value;
    
    const userIndex = adminState.users.findIndex(u => u.username === username);
    if (userIndex === -1) return;
    
    // Check if new username already exists (if changed)
    if (newUsername !== username && adminState.users.find(u => u.username === newUsername)) {
        showNotification('Username already exists', 'error');
        return;
    }
    
    // Update user
    adminState.users[userIndex] = {
        ...adminState.users[userIndex],
        username: newUsername,
        email: email,
        balance: balance,
        isAdmin: role === 'admin'
    };
    
    localStorage.setItem('users', JSON.stringify(adminState.users));
    
    closeEditUserModal();
    renderUsersTable();
    updateStats();
    showNotification('User updated successfully', 'success');
}

// Toggle user status
function toggleUserStatus(username) {
    const user = adminState.users.find(u => u.username === username);
    if (!user) return;
    
    user.status = user.status === 'active' ? 'inactive' : 'active';
    localStorage.setItem('users', JSON.stringify(adminState.users));
    
    renderUsersTable();
    updateStats();
    showNotification(`User ${user.status}`, 'success');
}

// Delete user
function deleteUser(username) {
    showConfirmModal(
        'Delete User',
        `Are you sure you want to delete user "${username}"? This action cannot be undone.`,
        () => {
            adminState.users = adminState.users.filter(u => u.username !== username);
            localStorage.setItem('users', JSON.stringify(adminState.users));
            
            renderUsersTable();
            updateStats();
            showNotification('User deleted successfully', 'success');
        }
    );
}

// Open add table modal
function openAddTableModal() {
    const modal = document.getElementById('addTableModal');
    if (modal) {
        modal.style.display = 'block';
        document.getElementById('addTableForm').reset();
    }
}

// Close add table modal
function closeAddTableModal() {
    const modal = document.getElementById('addTableModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Add table
function addTable(event) {
    event.preventDefault();
    
    const name = document.getElementById('tableName').value;
    const entryFee = parseInt(document.getElementById('entryFee').value);
    const minBet = parseInt(document.getElementById('minBet').value);
    const maxBet = parseInt(document.getElementById('maxBet').value);
    const maxPlayers = parseInt(document.getElementById('maxPlayers').value);
    const gameSpeed = document.getElementById('gameSpeed').value;
    const smallBlind = parseInt(document.getElementById('smallBlind').value);
    const ante = parseInt(document.getElementById('ante').value);
    
    // Create new table
    const newTable = {
        id: Date.now(), // Simple ID generation
        name: name,
        status: 'waiting',
        players: 0,
        maxPlayers: maxPlayers,
        entryFee: entryFee,
        minBet: minBet,
        maxBet: maxBet,
        pot: 0,
        gameSpeed: gameSpeed,
        stakeLevel: entryFee <= 10 ? 'micro' : entryFee <= 100 ? 'low' : entryFee <= 1000 ? 'medium' : 'high',
        description: `A ${gameSpeed} speed table with ${maxPlayers} players`,
        smallBlind: smallBlind,
        bigBlind: smallBlind * 2,
        ante: ante
    };
    
    adminState.tables.push(newTable);
    localStorage.setItem('tables', JSON.stringify(adminState.tables));
    
    closeAddTableModal();
    renderTablesTable();
    updateStats();
    showNotification('Table created successfully', 'success');
    
    // Trigger storage event to notify other pages
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'tables',
        newValue: JSON.stringify(adminState.tables)
    }));
}

// Edit table
function editTable(tableId) {
    // Implementation for editing tables
    showNotification('Table editing feature coming soon', 'info');
}

// Toggle table status
function toggleTableStatus(tableId) {
    const table = adminState.tables.find(t => t.id === tableId);
    if (!table) return;
    
    table.status = table.status === 'active' ? 'inactive' : 'active';
    localStorage.setItem('tables', JSON.stringify(adminState.tables));
    
    renderTablesTable();
    updateStats();
    showNotification(`Table ${table.status}`, 'success');
    
    // Trigger storage event to notify other pages
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'tables',
        newValue: JSON.stringify(adminState.tables)
    }));
}

// Delete table
function deleteTable(tableId) {
    showConfirmModal(
        'Delete Table',
        'Are you sure you want to delete this table? This action cannot be undone.',
        () => {
            adminState.tables = adminState.tables.filter(t => t.id !== tableId);
            localStorage.setItem('tables', JSON.stringify(adminState.tables));
            
            renderTablesTable();
            updateStats();
            showNotification('Table deleted successfully', 'success');
            
            // Trigger storage event to notify other pages
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'tables',
                newValue: JSON.stringify(adminState.tables)
            }));
        }
    );
}

// Save settings
function saveSettings() {
    adminState.settings = {
        defaultBalance: parseInt(document.getElementById('defaultBalance').value),
        maxPlayers: parseInt(document.getElementById('maxPlayers').value),
        actionTimeout: parseInt(document.getElementById('actionTimeout').value),
        autoShuffle: document.getElementById('autoShuffle').checked,
        showHistory: document.getElementById('showHistory').checked,
        enableChat: document.getElementById('enableChat').checked
    };
    
    localStorage.setItem('adminSettings', JSON.stringify(adminState.settings));
    showNotification('Settings saved successfully', 'success');
}

// Reset settings
function resetSettings() {
    showConfirmModal(
        'Reset Settings',
        'Are you sure you want to reset all settings to default values?',
        () => {
            adminState.settings = {
                defaultBalance: 1000,
                maxPlayers: 8,
                actionTimeout: 30,
                autoShuffle: true,
                showHistory: true,
                enableChat: true
            };
            
            loadSettings();
            localStorage.setItem('adminSettings', JSON.stringify(adminState.settings));
            showNotification('Settings reset to default', 'success');
        }
    );
}

// Backup data
function backupData() {
    const backup = {
        users: adminState.users,
        tables: adminState.tables,
        settings: adminState.settings,
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `poker-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('Data backup downloaded', 'success');
}

// Clear logs
function clearLogs() {
    showConfirmModal(
        'Clear Logs',
        'Are you sure you want to clear all system logs?',
        () => {
            // In a real app, this would clear server logs
            showNotification('Logs cleared successfully', 'success');
        }
    );
}

// Reset system
function resetSystem() {
    showConfirmModal(
        'Reset System',
        'WARNING: This will reset the entire system and delete all data. This action cannot be undone. Are you absolutely sure?',
        () => {
            localStorage.clear();
            window.location.reload();
        }
    );
}

// Show confirmation modal
function showConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    const titleEl = document.getElementById('confirmTitle');
    const messageEl = document.getElementById('confirmMessage');
    const confirmBtn = document.getElementById('confirmActionBtn');
    
    if (modal && titleEl && messageEl && confirmBtn) {
        titleEl.textContent = title;
        messageEl.textContent = message;
        
        // Remove existing event listeners
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        
        // Add new event listener
        newConfirmBtn.addEventListener('click', () => {
            closeConfirmModal();
            onConfirm();
        });
        
        modal.style.display = 'block';
    }
}

// Close confirmation modal
function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Setup event listeners
function setupEventListeners() {
    // Close modals when clicking outside
    window.onclick = function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    };
    
    // Prevent modal from closing when clicking inside modal content
    document.addEventListener('click', function(event) {
        const modalContent = event.target.closest('.modal-content');
        if (modalContent) {
            event.stopPropagation();
        }
    });
    
    // Close modals with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display === 'block') {
                    modal.style.display = 'none';
                }
            });
        }
    });
}

// Show notification
function showNotification(message, type = 'info') {
    // Use the notification function from script.js
    if (window.showNotification) {
        window.showNotification(message, type);
    } else {
        alert(message);
    }
} 