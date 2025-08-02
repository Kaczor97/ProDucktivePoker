// Game state
let gameState = {
    tableId: null,
    currentUser: null,
    players: [],
    currentPlayer: 0,
    dealer: 0,
    pot: 0,
    currentBet: 0,
    minRaise: 0,
    communityCards: [],
    gamePhase: 'waiting', // waiting, preflop, flop, turn, river, showdown
    deck: [],
    isSpectator: false,
    actionTimer: 30,
    timerInterval: null,
    smallBlind: 25,
    bigBlind: 50,
    ante: 0,
    lastRaise: 0,
    bettingRound: 'preflop', // preflop, flop, turn, river
    activePlayers: [],
    foldedPlayers: [],
    allInPlayers: []
};

// Card definitions
const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const SUIT_SYMBOLS = {
    'hearts': '♥',
    'diamonds': '♦', 
    'clubs': '♣',
    'spades': '♠'
};

// Hand rankings
const HAND_RANKINGS = {
    'high_card': 1,
    'pair': 2,
    'two_pair': 3,
    'three_of_a_kind': 4,
    'straight': 5,
    'flush': 6,
    'full_house': 7,
    'four_of_a_kind': 8,
    'straight_flush': 9,
    'royal_flush': 10
};

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get table ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    gameState.tableId = urlParams.get('table');
    gameState.isSpectator = urlParams.get('watch') === 'true';
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        gameState.currentUser = JSON.parse(savedUser);
        updateUserInfo();
    }
    
    // Initialize game
    initializeGame();
    
    // Set up event listeners
    setupEventListeners();
});

// Initialize game
function initializeGame() {
    if (!gameState.tableId) {
        showNotification('No table specified', 'error');
        setTimeout(() => window.location.href = 'tables.html', 2000);
        return;
    }
    
    // Load table data
    loadTableData();
    
    // Initialize deck
    initializeDeck();
    
    // Set up players
    setupPlayers();
    
    // Start game loop
    startGameLoop();
}

// Load table data
function loadTableData() {
    // In a real app, this would fetch from server
    // For demo, we'll use mock data
    const tableNames = [
        "Beginner's Paradise",
        "Quick Cash", 
        "High Stakes Elite",
        "Midnight Madness",
        "Micro Masters",
        "Speed Demon",
        "Gentleman's Club",
        "Whale's Den"
    ];
    
    const tableName = tableNames[gameState.tableId - 1] || 'Unknown Table';
    document.getElementById('tableName').textContent = tableName;
    document.getElementById('tableStatus').textContent = 'Connected';
    
    // Load table settings from localStorage
    const tables = JSON.parse(localStorage.getItem('tables') || '[]');
    const table = tables.find(t => t.id == gameState.tableId);
    if (table) {
        gameState.smallBlind = table.smallBlind || 25;
        gameState.bigBlind = table.smallBlind * 2;
        gameState.ante = table.ante || 0;
    }
}

// Initialize deck
function initializeDeck() {
    gameState.deck = [];
    for (let suit of SUITS) {
        for (let rank of RANKS) {
            gameState.deck.push({
                suit: suit,
                rank: rank,
                symbol: SUIT_SYMBOLS[suit],
                display: rank + SUIT_SYMBOLS[suit],
                value: RANKS.indexOf(rank)
            });
        }
    }
    shuffleDeck();
}

// Shuffle deck
function shuffleDeck() {
    for (let i = gameState.deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [gameState.deck[i], gameState.deck[j]] = [gameState.deck[j], gameState.deck[i]];
    }
}

// Set up players
function setupPlayers() {
    // Start with empty table - only add current user if they exist
    gameState.players = [];
    gameState.activePlayers = [];
    
    // Add current user if they exist
    if (gameState.currentUser) {
        const currentUser = {
            id: 1,
            name: gameState.currentUser.username,
            stack: gameState.currentUser.balance,
            cards: [],
            bet: 0,
            totalBet: 0,
            folded: false,
            allIn: false,
            isCurrentUser: true,
            isDealer: true, // Current user is dealer when alone
            isCurrentPlayer: false,
            handRank: null,
            bestHand: []
        };
        
        gameState.players.push(currentUser);
        gameState.activePlayers.push(currentUser);
        gameState.dealer = 0;
    }
    
    updatePlayerDisplay();
}

// Update player display
function updatePlayerDisplay() {
    // Clear all player positions first
    for (let i = 1; i <= 8; i++) {
        const position = document.querySelector(`[data-position="${i}"]`);
        if (position) {
            position.style.display = 'none';
            position.className = `player-position player-${i}`;
        }
    }
    
    gameState.players.forEach((player, index) => {
        const position = document.querySelector(`[data-position="${index + 1}"]`);
        if (!position) return;
        
        position.style.display = 'block';
        
        // Update player info box
        const playerInfo = position.querySelector('.player-info');
        if (playerInfo) {
            // Update name
            const name = playerInfo.querySelector('.player-name');
            if (name) {
                name.textContent = player.name;
                // Add current player indicator (red blinking frame)
                if (player.isCurrentPlayer) {
                    name.style.animation = 'blink 1s infinite';
                } else {
                    name.style.animation = 'none';
                }
            }
            
            // Update stack with duck icon
            const stack = playerInfo.querySelector('.player-stack');
            if (stack) {
                stack.innerHTML = `<span class="duck-icon">🦆</span> ${player.stack}`;
                // Current player stack in light blue
                if (player.isCurrentPlayer) {
                    stack.style.color = '#87CEEB';
                } else {
                    stack.style.color = 'white';
                }
            }
        }
        
        // Update cards
        const cards = position.querySelector('.player-cards');
        if (cards) {
            cards.innerHTML = '';
            if (player.cards.length > 0) {
                player.cards.forEach(card => {
                    const cardElement = document.createElement('div');
                    cardElement.className = `card ${card.suit}`;
                    cardElement.textContent = card.display;
                    cards.appendChild(cardElement);
                });
            } else {
                const cardBack1 = document.createElement('div');
                cardBack1.className = 'card card-back';
                cardBack1.textContent = '🂠';
                const cardBack2 = document.createElement('div');
                cardBack2.className = 'card card-back';
                cardBack2.textContent = '🂠';
                cards.appendChild(cardBack1);
                cards.appendChild(cardBack2);
            }
        }
        
        // Update bet
        const bet = position.querySelector('.player-bet');
        if (bet) {
            if (player.bet > 0) {
                bet.style.display = 'block';
                bet.querySelector('.bet-amount').textContent = `🦆 ${player.bet}`;
            } else {
                bet.style.display = 'none';
            }
        }
        
        // Update dealer badge
        const dealerBadge = position.querySelector('.dealer-badge');
        if (dealerBadge) {
            dealerBadge.style.display = player.isDealer ? 'flex' : 'none';
        }
        
        // Update position classes
        if (player.folded) position.classList.add('folded');
        if (player.isCurrentPlayer) position.classList.add('current-player');
        if (player.isCurrentUser) position.classList.add('active');
    });
    
    // Update dealer button position
    updateDealerButton();
}

// Update dealer button
function updateDealerButton() {
    const dealerButton = document.getElementById('dealerButton');
    if (dealerButton) {
        dealerButton.style.display = gameState.gamePhase !== 'waiting' ? 'flex' : 'none';
    }
}

// Update user info
function updateUserInfo() {
    if (gameState.currentUser) {
        document.getElementById('currentUsername').textContent = gameState.currentUser.username;
        document.getElementById('currentBalance').textContent = `🦆 ${gameState.currentUser.balance || 1000} DD`;
    }
}

// Start game loop
function startGameLoop() {
    // Start first hand after a delay
    setTimeout(() => {
        startNewHand();
    }, 2000);
}

// Start new hand
function startNewHand() {
    // Reset game state
    gameState.pot = 0;
    gameState.currentBet = 0;
    gameState.lastRaise = 0;
    gameState.communityCards = [];
    gameState.bettingRound = 'preflop';
    gameState.foldedPlayers = [];
    gameState.allInPlayers = [];
    
    // Reset players
    gameState.players.forEach(player => {
        player.cards = [];
        player.bet = 0;
        player.totalBet = 0;
        player.folded = false;
        player.allIn = false;
        player.isCurrentPlayer = false;
        player.handRank = null;
        player.bestHand = [];
    });
    
    // Move dealer button
    gameState.dealer = (gameState.dealer + 1) % gameState.players.length;
    gameState.players.forEach((player, index) => {
        player.isDealer = index === gameState.dealer;
    });
    
    // Collect antes
    collectAntes();
    
    // Deal cards
    dealCards();
    
    // Post blinds
    postBlinds();
    
    // Start betting round
    startBettingRound();
    
    // Update display
    updateGameDisplay();
    updatePlayerDisplay();
}

// Collect antes
function collectAntes() {
    if (gameState.ante > 0) {
        gameState.players.forEach(player => {
            const anteAmount = Math.min(gameState.ante, player.stack);
            player.stack -= anteAmount;
            player.bet = anteAmount;
            player.totalBet = anteAmount;
            gameState.pot += anteAmount;
            
            if (player.stack === 0) {
                player.allIn = true;
                gameState.allInPlayers.push(player);
            }
        });
    }
}

// Post blinds
function postBlinds() {
    const smallBlindPos = (gameState.dealer + 1) % gameState.players.length;
    const bigBlindPos = (gameState.dealer + 2) % gameState.players.length;
    
    // Small blind
    const smallBlindPlayer = gameState.players[smallBlindPos];
    const smallBlindAmount = Math.min(gameState.smallBlind, smallBlindPlayer.stack);
    smallBlindPlayer.stack -= smallBlindAmount;
    smallBlindPlayer.bet = smallBlindAmount;
    smallBlindPlayer.totalBet = smallBlindAmount;
    gameState.pot += smallBlindAmount;
    
    if (smallBlindPlayer.stack === 0) {
        smallBlindPlayer.allIn = true;
        gameState.allInPlayers.push(smallBlindPlayer);
    }
    
    // Big blind
    const bigBlindPlayer = gameState.players[bigBlindPos];
    const bigBlindAmount = Math.min(gameState.bigBlind, bigBlindPlayer.stack);
    bigBlindPlayer.stack -= bigBlindAmount;
    bigBlindPlayer.bet = bigBlindAmount;
    bigBlindPlayer.totalBet = bigBlindAmount;
    gameState.pot += bigBlindAmount;
    gameState.currentBet = bigBlindAmount;
    gameState.minRaise = bigBlindAmount;
    
    if (bigBlindPlayer.stack === 0) {
        bigBlindPlayer.allIn = true;
        gameState.allInPlayers.push(bigBlindPlayer);
    }
    
    // Set first player to act (after big blind)
    gameState.currentPlayer = (bigBlindPos + 1) % gameState.players.length;
    gameState.players[gameState.currentPlayer].isCurrentPlayer = true;
}

// Deal cards
function dealCards() {
    // Deal 2 cards to each player
    for (let i = 0; i < 2; i++) {
        gameState.players.forEach(player => {
            if (player.stack > 0 || player.allIn) {
                const card = gameState.deck.pop();
                player.cards.push(card);
            }
        });
    }
    
    // Show current user's cards
    const currentUser = gameState.players.find(p => p.isCurrentUser);
    if (currentUser && currentUser.cards.length > 0) {
        showPlayerCards(currentUser.cards);
    }
}

// Show player cards
function showPlayerCards(cards) {
    const playerHand = document.getElementById('playerHand');
    if (playerHand && cards.length >= 2) {
        playerHand.style.display = 'block';
        document.getElementById('playerCard1').textContent = cards[0].display;
        document.getElementById('playerCard1').className = `card ${cards[0].suit}`;
        document.getElementById('playerCard2').textContent = cards[1].display;
        document.getElementById('playerCard2').className = `card ${cards[1].suit}`;
    }
}

// Start betting round
function startBettingRound() {
    gameState.gamePhase = gameState.bettingRound;
    gameState.actionTimer = 30;
    
    updateGameDisplay();
    
    // Check if it's current user's turn
    if (isCurrentUserTurn()) {
        showActionPanel();
        startActionTimer();
    } else {
        // AI players will act automatically
        setTimeout(() => {
            performAIAction();
        }, 2000);
    }
}

// Update current player
function updateCurrentPlayer() {
    // Clear current player
    gameState.players.forEach(player => {
        player.isCurrentPlayer = false;
    });
    
    // Find next active player
    let nextPlayer = (gameState.currentPlayer + 1) % gameState.players.length;
    let attempts = 0;
    
    while (attempts < gameState.players.length) {
        const player = gameState.players[nextPlayer];
        if (!player.folded && (player.stack > 0 || player.allIn)) {
            gameState.currentPlayer = nextPlayer;
            player.isCurrentPlayer = true;
            break;
        }
        nextPlayer = (nextPlayer + 1) % gameState.players.length;
        attempts++;
    }
    
    updatePlayerDisplay();
}

// Check if it's current user's turn
function isCurrentUserTurn() {
    const currentPlayer = gameState.players[gameState.currentPlayer];
    return currentPlayer && currentPlayer.isCurrentUser && !currentPlayer.folded;
}

// Start action timer
function startActionTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    gameState.timerInterval = setInterval(() => {
        gameState.actionTimer--;
        updateActionTimer();
        
        if (gameState.actionTimer <= 0) {
            // Auto-fold if time runs out
            playerAction('fold');
        }
    }, 1000);
}

// Update action timer
function updateActionTimer() {
    const timerElement = document.getElementById('actionTimer');
    if (timerElement) {
        timerElement.textContent = gameState.actionTimer;
        
        if (gameState.actionTimer <= 10) {
            timerElement.style.color = '#ef4444';
        } else if (gameState.actionTimer <= 20) {
            timerElement.style.color = '#fbbf24';
        } else {
            timerElement.style.color = '#cbd5e1';
        }
    }
}

// Show action panel
function showActionPanel() {
    const actionPanel = document.getElementById('actionPanel');
    if (actionPanel) {
        actionPanel.style.display = 'block';
        updateActionButtons();
    }
}

// Hide action panel
function hideActionPanel() {
    const actionPanel = document.getElementById('actionPanel');
    if (actionPanel) {
        actionPanel.style.display = 'none';
    }
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
}

// Update action buttons
function updateActionButtons() {
    const currentPlayer = gameState.players[gameState.currentPlayer];
    if (!currentPlayer) return;
    
    const callAmount = gameState.currentBet - currentPlayer.totalBet;
    const canCheck = callAmount === 0;
    const canCall = callAmount > 0 && callAmount <= currentPlayer.stack;
    const canRaise = currentPlayer.stack > gameState.currentBet;
    
    // Update button visibility and text
    const checkBtn = document.querySelector('.btn-check');
    const callBtn = document.querySelector('.btn-call');
    const raiseBtn = document.querySelector('.btn-raise');
    
    if (checkBtn) checkBtn.style.display = canCheck ? 'block' : 'none';
    if (callBtn) {
        callBtn.style.display = canCall ? 'block' : 'none';
        callBtn.textContent = canCall ? `CALL ${callAmount}` : 'CALL';
    }
    if (raiseBtn) raiseBtn.style.display = canRaise ? 'block' : 'none';
    
    // Update betting controls
    if (canRaise) {
        showBettingControls();
    } else {
        hideBettingControls();
    }
}

// Player action
function playerAction(action) {
    const currentPlayer = gameState.players[gameState.currentPlayer];
    if (!currentPlayer || !currentPlayer.isCurrentUser) return;
    
    hideActionPanel();
    
    switch (action) {
        case 'fold':
            currentPlayer.folded = true;
            gameState.foldedPlayers.push(currentPlayer);
            addChatMessage('System', `${currentPlayer.name} folded`);
            break;
            
        case 'check':
            addChatMessage('System', `${currentPlayer.name} checked`);
            break;
            
        case 'call':
            const callAmount = gameState.currentBet - currentPlayer.totalBet;
            if (callAmount > 0) {
                const actualCall = Math.min(callAmount, currentPlayer.stack);
                currentPlayer.stack -= actualCall;
                currentPlayer.bet = actualCall;
                currentPlayer.totalBet += actualCall;
                gameState.pot += actualCall;
                
                if (currentPlayer.stack === 0) {
                    currentPlayer.allIn = true;
                    gameState.allInPlayers.push(currentPlayer);
                }
                
                addChatMessage('System', `${currentPlayer.name} called ${actualCall}`);
            }
            break;
            
        case 'raise':
            const raiseAmount = parseInt(document.getElementById('betSlider').value);
            if (raiseAmount > gameState.currentBet) {
                const actualRaise = Math.min(raiseAmount, currentPlayer.stack);
                currentPlayer.stack -= actualRaise;
                currentPlayer.bet = actualRaise - currentPlayer.totalBet;
                currentPlayer.totalBet = actualRaise;
                gameState.pot += currentPlayer.bet;
                gameState.currentBet = actualRaise;
                gameState.lastRaise = actualRaise - gameState.currentBet;
                gameState.minRaise = gameState.lastRaise;
                
                if (currentPlayer.stack === 0) {
                    currentPlayer.allIn = true;
                    gameState.allInPlayers.push(currentPlayer);
                }
                
                addChatMessage('System', `${currentPlayer.name} raised to ${actualRaise}`);
            }
            break;
    }
    
    // Advance to next player
    advanceTurn();
}

// Show betting controls
function showBettingControls() {
    const bettingControls = document.getElementById('bettingControls');
    if (bettingControls) {
        bettingControls.style.display = 'block';
        
        const currentPlayer = gameState.players[gameState.currentPlayer];
        const minRaise = Math.max(gameState.minRaise, gameState.currentBet + gameState.minRaise);
        const maxRaise = currentPlayer.stack;
        
        const slider = document.getElementById('betSlider');
        slider.min = minRaise;
        slider.max = maxRaise;
        slider.value = minRaise;
        
        updateBetAmount();
    }
}

// Hide betting controls
function hideBettingControls() {
    const bettingControls = document.getElementById('bettingControls');
    if (bettingControls) {
        bettingControls.style.display = 'none';
    }
}

// Update bet amount
function updateBetAmount() {
    const slider = document.getElementById('betSlider');
    const betAmount = document.getElementById('betAmount');
    if (slider && betAmount) {
        betAmount.textContent = `🦆 ${slider.value}`;
    }
}

// Advance turn
function advanceTurn() {
    updateCurrentPlayer();
    
    // Check if betting round is complete
    const activePlayers = gameState.players.filter(p => !p.folded && (p.stack > 0 || p.allIn));
    const allBetsEqual = activePlayers.every(p => p.totalBet === gameState.currentBet || p.allIn);
    
    if (allBetsEqual) {
        // Move to next phase
        advanceGamePhase();
    } else {
        // Continue betting round
        if (isCurrentUserTurn()) {
            showActionPanel();
            startActionTimer();
        } else {
            setTimeout(() => {
                performAIAction();
            }, 2000);
        }
    }
}

// Advance game phase
function advanceGamePhase() {
    switch (gameState.bettingRound) {
        case 'preflop':
            gameState.bettingRound = 'flop';
            dealCommunityCards(3);
            break;
        case 'flop':
            gameState.bettingRound = 'turn';
            dealCommunityCards(1);
            break;
        case 'turn':
            gameState.bettingRound = 'river';
            dealCommunityCards(1);
            break;
        case 'river':
            // Showdown
            determineWinner();
            return;
    }
    
    // Reset betting for new round
    gameState.currentBet = 0;
    gameState.lastRaise = 0;
    gameState.minRaise = gameState.bigBlind;
    gameState.players.forEach(player => {
        player.bet = 0;
        player.totalBet = 0;
    });
    
    // Start new betting round
    gameState.currentPlayer = (gameState.dealer + 1) % gameState.players.length;
    startBettingRound();
}

// Deal community cards
function dealCommunityCards(count) {
    for (let i = 0; i < count; i++) {
        const card = gameState.deck.pop();
        gameState.communityCards.push(card);
    }
    updateCommunityCards();
}

// Update community cards
function updateCommunityCards() {
    const cardSlots = ['flop1', 'flop2', 'flop3', 'turn', 'river'];
    
    cardSlots.forEach((slotId, index) => {
        const slot = document.getElementById(slotId);
        if (slot && gameState.communityCards[index]) {
            const card = gameState.communityCards[index];
            slot.textContent = card.display;
            slot.className = `card-slot has-card ${card.suit}`;
        } else if (slot) {
            slot.textContent = '';
            slot.className = 'card-slot';
        }
    });
}

// Perform AI action - REMOVED: No AI bots in tables
function performAIAction() {
    // AI actions removed - tables are empty unless players join
    // This function is kept for compatibility but does nothing
}

// Determine winner
function determineWinner() {
    gameState.gamePhase = 'showdown';
    
    // Evaluate hands for all active players
    const activePlayers = gameState.players.filter(p => !p.folded);
    
    activePlayers.forEach(player => {
        const handResult = evaluateHand(player.cards, gameState.communityCards);
        player.handRank = handResult.rank;
        player.bestHand = handResult.bestHand;
    });
    
    // Find winner(s)
    const winners = findWinners(activePlayers);
    
    // Distribute pot
    const winAmount = Math.floor(gameState.pot / winners.length);
    winners.forEach(winner => {
        winner.stack += winAmount;
        addChatMessage('System', `${winner.name} won ${winAmount} with ${winner.handRank}`);
    });
    
    // Update display
    updateGameDisplay();
    updatePlayerDisplay();
    
    // Show winner notification
    if (winners.length === 1) {
        showNotification(`${winners[0].name} wins the pot!`, 'success');
    } else {
        showNotification(`Split pot between ${winners.map(w => w.name).join(', ')}`, 'success');
    }
    
    // Start new hand after delay
    setTimeout(() => {
        startNewHand();
    }, 5000);
}

// Evaluate hand
function evaluateHand(holeCards, communityCards) {
    const allCards = [...holeCards, ...communityCards];
    const combinations = getCombinations(allCards, 5);
    
    let bestHand = null;
    let bestRank = 0;
    
    combinations.forEach(combo => {
        const result = getHandRank(combo);
        if (result.rank > bestRank) {
            bestRank = result.rank;
            bestHand = combo;
        }
    });
    
    return {
        rank: bestRank,
        bestHand: bestHand
    };
}

// Get combinations
function getCombinations(cards, r) {
    if (r === 1) return cards.map(card => [card]);
    if (r === cards.length) return [cards];
    
    const combinations = [];
    for (let i = 0; i <= cards.length - r; i++) {
        const head = cards[i];
        const tailCombos = getCombinations(cards.slice(i + 1), r - 1);
        tailCombos.forEach(combo => {
            combinations.push([head, ...combo]);
        });
    }
    return combinations;
}

// Get hand rank
function getHandRank(cards) {
    const sorted = cards.sort((a, b) => b.value - a.value);
    const values = sorted.map(c => c.value);
    const suits = sorted.map(c => c.suit);
    
    // Check for flush
    const isFlush = suits.every(s => s === suits[0]);
    
    // Check for straight
    const isStraight = values.every((v, i) => i === 0 || v === values[i-1] - 1);
    
    // Count values
    const valueCounts = {};
    values.forEach(v => valueCounts[v] = (valueCounts[v] || 0) + 1);
    const counts = Object.values(valueCounts).sort((a, b) => b - a);
    
    // Determine hand type
    if (isFlush && isStraight && values[0] === 12) return { rank: 10, name: 'Royal Flush' };
    if (isFlush && isStraight) return { rank: 9, name: 'Straight Flush' };
    if (counts[0] === 4) return { rank: 8, name: 'Four of a Kind' };
    if (counts[0] === 3 && counts[1] === 2) return { rank: 7, name: 'Full House' };
    if (isFlush) return { rank: 6, name: 'Flush' };
    if (isStraight) return { rank: 5, name: 'Straight' };
    if (counts[0] === 3) return { rank: 4, name: 'Three of a Kind' };
    if (counts[0] === 2 && counts[1] === 2) return { rank: 3, name: 'Two Pair' };
    if (counts[0] === 2) return { rank: 2, name: 'Pair' };
    return { rank: 1, name: 'High Card' };
}

// Find winners
function findWinners(players) {
    const maxRank = Math.max(...players.map(p => p.handRank));
    return players.filter(p => p.handRank === maxRank);
}

// Update game display
function updateGameDisplay() {
    // Update pot
    const potAmount = document.getElementById('potAmount');
    if (potAmount) {
        potAmount.textContent = `🦆 ${gameState.pot}`;
    }
    
    // Update game phase
    const gamePhase = document.getElementById('gamePhase');
    if (gamePhase) {
        const phaseNames = {
            'waiting': 'Waiting for players...',
            'preflop': 'Pre-flop',
            'flop': 'Flop',
            'turn': 'Turn',
            'river': 'River',
            'showdown': 'Showdown'
        };
        gamePhase.textContent = phaseNames[gameState.gamePhase] || gameState.gamePhase;
    }
    
    // Update current action
    const currentAction = document.getElementById('currentAction');
    if (currentAction) {
        const currentPlayer = gameState.players[gameState.currentPlayer];
        if (currentPlayer) {
            currentAction.textContent = `${currentPlayer.name}'s turn`;
        }
    }
}

// Chat functions
// Chat functionality removed - no longer needed
function addChatMessage(sender, message) {
    // Chat removed from game interface
}

function sendChatMessage() {
    // Chat removed from game interface
}

function handleChatKeyPress(event) {
    // Chat removed from game interface
}

function toggleChat() {
    // Chat removed from game interface
}

// Settings and history functions
function toggleSettings() {
    const settingsModal = document.querySelector('.settings-modal');
    if (settingsModal) {
        settingsModal.style.display = settingsModal.style.display === 'block' ? 'none' : 'block';
    }
}

function toggleHistory() {
    const historyModal = document.querySelector('.history-modal');
    if (historyModal) {
        historyModal.style.display = historyModal.style.display === 'block' ? 'none' : 'block';
    }
}

function leaveTable() {
    if (confirm('Are you sure you want to leave the table?')) {
        window.location.href = 'tables.html';
    }
}

// Set up event listeners
function setupEventListeners() {
    // Betting slider
    const betSlider = document.getElementById('betSlider');
    if (betSlider) {
        betSlider.addEventListener('input', updateBetAmount);
    }
    
    // Chat functionality removed
}

// Notification function
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    if (notification) {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
} 