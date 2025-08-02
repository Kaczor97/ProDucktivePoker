// Leaderboard Data Management
let leaderboardData = [];
let filteredData = [];
let currentUser = null;

// Initialize leaderboard
document.addEventListener('DOMContentLoaded', function() {
    loadLeaderboardData();
    updateStats();
    loadRecentActivity();
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
});

// Load leaderboard data
function loadLeaderboardData() {
    // Show loading state
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('leaderboardBody').innerHTML = '';
    
    // Get users from localStorage or use mock data
    const savedUsers = localStorage.getItem('users');
    let users = [];
    
    if (savedUsers) {
        users = JSON.parse(savedUsers);
    } else {
        // Generate mock data if no users exist
        users = generateMockUsers();
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Transform users into leaderboard entries
    leaderboardData = users.map(user => ({
        id: user.id,
        username: user.username,
        balance: user.balance || 1000,
        handsPlayed: user.handsPlayed || Math.floor(Math.random() * 500) + 50,
        totalWins: user.totalWins || Math.floor(Math.random() * 100) + 10,
        winRate: user.winRate || Math.floor(Math.random() * 30) + 20,
        status: user.status || getRandomStatus(),
        lastActive: user.lastActive || new Date().toISOString(),
        avatar: user.avatar || '🦆'
    }));
    
    // Sort by balance by default
    leaderboardData.sort((a, b) => b.balance - a.balance);
    
    // Apply initial filters
    filterLeaderboard();
    
    // Hide loading state
    setTimeout(() => {
        document.getElementById('loadingState').style.display = 'none';
    }, 500);
}

// Generate mock users for demonstration
function generateMockUsers() {
    const mockUsers = [
        { id: 1, username: 'PokerKing', balance: 25000, handsPlayed: 450, totalWins: 120, winRate: 27, status: 'playing', avatar: '👑' },
        { id: 2, username: 'AceHigh', balance: 18500, handsPlayed: 380, totalWins: 95, winRate: 25, status: 'online', avatar: '🦆' },
        { id: 3, username: 'RoyalFlush', balance: 16200, handsPlayed: 320, totalWins: 88, winRate: 28, status: 'online', avatar: '🦆' },
        { id: 4, username: 'BluffMaster', balance: 14800, handsPlayed: 290, totalWins: 75, winRate: 26, status: 'offline', avatar: '🦆' },
        { id: 5, username: 'CardShark', balance: 13200, handsPlayed: 260, totalWins: 68, winRate: 24, status: 'playing', avatar: '🦆' },
        { id: 6, username: 'LuckyDuck', balance: 11800, handsPlayed: 240, totalWins: 62, winRate: 26, status: 'online', avatar: '🦆' },
        { id: 7, username: 'PokerPro', balance: 10500, handsPlayed: 220, totalWins: 58, winRate: 23, status: 'offline', avatar: '🦆' },
        { id: 8, username: 'DealerChoice', balance: 9200, handsPlayed: 200, totalWins: 52, winRate: 25, status: 'online', avatar: '🦆' },
        { id: 9, username: 'FlopMaster', balance: 8100, handsPlayed: 180, totalWins: 48, winRate: 22, status: 'playing', avatar: '🦆' },
        { id: 10, username: 'RiverRat', balance: 7200, handsPlayed: 160, totalWins: 44, winRate: 24, status: 'online', avatar: '🦆' },
        { id: 11, username: 'TurnTaker', balance: 6500, handsPlayed: 140, totalWins: 40, winRate: 21, status: 'offline', avatar: '🦆' },
        { id: 12, username: 'PotHunter', balance: 5800, handsPlayed: 120, totalWins: 36, winRate: 23, status: 'online', avatar: '🦆' },
        { id: 13, username: 'ChipStacker', balance: 5200, handsPlayed: 100, totalWins: 32, winRate: 20, status: 'playing', avatar: '🦆' },
        { id: 14, username: 'AllInAce', balance: 4600, handsPlayed: 90, totalWins: 28, winRate: 22, status: 'online', avatar: '🦆' },
        { id: 15, username: 'FoldMaster', balance: 4100, handsPlayed: 80, totalWins: 24, winRate: 19, status: 'offline', avatar: '🦆' }
    ];
    
    return mockUsers;
}

// Get random status
function getRandomStatus() {
    const statuses = ['online', 'playing', 'offline'];
    return statuses[Math.floor(Math.random() * statuses.length)];
}

// Filter leaderboard
function filterLeaderboard() {
    const timeFilter = document.getElementById('timeFilter').value;
    const sortBy = document.getElementById('sortBy').value;
    const searchTerm = document.getElementById('playerSearch').value.toLowerCase();
    
    // Apply time filter (simplified for demo)
    filteredData = [...leaderboardData];
    
    // Apply search filter
    if (searchTerm) {
        filteredData = filteredData.filter(player => 
            player.username.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply sorting
    switch (sortBy) {
        case 'balance':
            filteredData.sort((a, b) => b.balance - a.balance);
            break;
        case 'hands':
            filteredData.sort((a, b) => b.handsPlayed - a.handsPlayed);
            break;
        case 'wins':
            filteredData.sort((a, b) => b.totalWins - a.totalWins);
            break;
        case 'winrate':
            filteredData.sort((a, b) => b.winRate - a.winRate);
            break;
    }
    
    // Display results
    displayLeaderboard();
    updatePodium();
    
    // Show/hide empty state
    const emptyState = document.getElementById('emptyState');
    const tableBody = document.getElementById('leaderboardBody');
    
    if (filteredData.length === 0) {
        emptyState.style.display = 'block';
        tableBody.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        tableBody.style.display = 'block';
    }
}

// Search players
function searchPlayers() {
    filterLeaderboard();
}

// Display leaderboard
function displayLeaderboard() {
    const tableBody = document.getElementById('leaderboardBody');
    tableBody.innerHTML = '';
    
    // Show top 10 players
    const topPlayers = filteredData.slice(0, 10);
    
    topPlayers.forEach((player, index) => {
        const entry = document.createElement('div');
        entry.className = 'leaderboard-entry';
        entry.style.animationDelay = `${index * 0.1}s`;
        
        const rankClass = index < 3 ? `rank-${index + 1}` : '';
        
        entry.innerHTML = `
            <div class="rank-col ${rankClass}">${index + 1}</div>
            <div class="player-col">
                <div class="player-avatar">${player.avatar}</div>
                <div class="player-info">
                    <div class="player-name">${player.username}</div>
                    <div class="player-username">@${player.username.toLowerCase()}</div>
                </div>
            </div>
            <div class="balance-col">🦆 ${player.balance.toLocaleString()}</div>
            <div class="hands-col">${player.handsPlayed}</div>
            <div class="wins-col">${player.totalWins}</div>
            <div class="winrate-col">${player.winRate}%</div>
            <div class="status-col">
                <span class="status-badge status-${player.status}">${player.status}</span>
            </div>
        `;
        
        tableBody.appendChild(entry);
    });
}

// Update podium
function updatePodium() {
    const top3 = filteredData.slice(0, 3);
    
    // Update first place
    if (top3[0]) {
        document.getElementById('firstPlace').innerHTML = `
            <div class="podium-rank">1</div>
            <div class="podium-player">
                <div class="player-avatar">${top3[0].avatar}</div>
                <div class="player-info">
                    <div class="player-name">${top3[0].username}</div>
                    <div class="player-balance">🦆 ${top3[0].balance.toLocaleString()} DD</div>
                </div>
            </div>
        `;
    }
    
    // Update second place
    if (top3[1]) {
        document.getElementById('secondPlace').innerHTML = `
            <div class="podium-rank">2</div>
            <div class="podium-player">
                <div class="player-avatar">${top3[1].avatar}</div>
                <div class="player-info">
                    <div class="player-name">${top3[1].username}</div>
                    <div class="player-balance">🦆 ${top3[1].balance.toLocaleString()} DD</div>
                </div>
            </div>
        `;
    }
    
    // Update third place
    if (top3[2]) {
        document.getElementById('thirdPlace').innerHTML = `
            <div class="podium-rank">3</div>
            <div class="podium-player">
                <div class="player-avatar">${top3[2].avatar}</div>
                <div class="player-info">
                    <div class="player-name">${top3[2].username}</div>
                    <div class="player-balance">🦆 ${top3[2].balance.toLocaleString()} DD</div>
                </div>
            </div>
        `;
    }
}

// Update stats
function updateStats() {
    const totalPlayers = leaderboardData.length;
    const totalDD = leaderboardData.reduce((sum, player) => sum + player.balance, 0);
    const avgBalance = totalPlayers > 0 ? Math.round(totalDD / totalPlayers) : 0;
    
    document.getElementById('totalPlayers').textContent = totalPlayers.toLocaleString();
    document.getElementById('totalDD').textContent = totalDD.toLocaleString();
    document.getElementById('avgBalance').textContent = avgBalance.toLocaleString();
}

// Load recent activity
function loadRecentActivity() {
    const activityList = document.getElementById('activityList');
    const activities = generateMockActivities();
    
    activityList.innerHTML = '';
    
    activities.forEach((activity, index) => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        activityItem.style.animationDelay = `${index * 0.1}s`;
        
        activityItem.innerHTML = `
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-content">
                <div class="activity-text">${activity.text}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
            <div class="activity-amount">${activity.amount}</div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

// Generate mock activities
function generateMockActivities() {
    return [
        {
            icon: '🏆',
            text: 'PokerKing won a big pot of 2,500 DD',
            time: '2 minutes ago',
            amount: '+2,500 DD'
        },
        {
            icon: '🎯',
            text: 'AceHigh hit a royal flush',
            time: '5 minutes ago',
            amount: '+1,800 DD'
        },
        {
            icon: '🔥',
            text: 'RoyalFlush went all-in and won',
            time: '8 minutes ago',
            amount: '+3,200 DD'
        },
        {
            icon: '💎',
            text: 'BluffMaster made a successful bluff',
            time: '12 minutes ago',
            amount: '+950 DD'
        },
        {
            icon: '⭐',
            text: 'CardShark joined a high-stakes table',
            time: '15 minutes ago',
            amount: 'Joined'
        }
    ];
}

// Refresh leaderboard data
function refreshLeaderboard() {
    loadLeaderboardData();
    updateStats();
    loadRecentActivity();
    showNotification('Leaderboard refreshed!', 'success');
}

// Auto-refresh every 30 seconds
setInterval(refreshLeaderboard, 30000);

// Add page transition class
document.body.classList.add('page-transition');

// Add stagger animation class to elements
document.addEventListener('DOMContentLoaded', function() {
    const staggerElements = document.querySelectorAll('.leaderboard-entry, .activity-item');
    staggerElements.forEach((element, index) => {
        element.classList.add('stagger-item');
    });
}); 