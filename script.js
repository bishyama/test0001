const PRIZES = [
    { id: 'grand_prize', name: '挙式料全額プレゼント', rarity: 'legendary', icon: '🔔', description: '挙式料が無料に！または豪華ディナー券としてご利用いただけます。', weight: 1 },
    { id: 'theme_park', name: 'テーマパークペアチケット', rarity: 'epic', icon: '🎡', description: '有名テーマパークのペアチケット。二人のデートを応援します。', weight: 4 },
    { id: 'catalog_gift', name: 'カタログギフト', rarity: 'rare', icon: '🎁', description: '新生活で「ちょっと良いもの」が選べる実用的なカタログ。', weight: 10 },
    { id: 'cafe_card', name: 'カフェのギフトカード', rarity: 'uncommon', icon: '☕', description: '有名カフェの500円分カード。見学の帰りに二人でお茶を。', weight: 25 },
    { id: 'sweets_set', name: 'オリジナルお菓子セット', rarity: 'common', icon: '🍪', description: 'パティシエ特製のお菓子セット。末永くお幸せに。', weight: 60 }
];

const state = {
    isPulling: false,
    inventory: JSON.parse(localStorage.getItem('venue_visit_gacha_inventory')) || {}
};

// DOM Elements
const pullButton = document.getElementById('pullButton');
const leverArm = document.getElementById('leverArm');
const capsulesContainer = document.getElementById('capsulesContainer');
const capsuleExit = document.getElementById('capsuleExit');
const revealModal = document.getElementById('revealModal');
const closeModal = document.getElementById('closeModal');
const inventoryDisplay = document.getElementById('inventory');

const prizeIcon = document.getElementById('prizeIcon');
const prizeName = document.getElementById('prizeName');
const prizeRarity = document.getElementById('prizeRarity');
const prizeDescription = document.getElementById('prizeDescription');

// Initialize visual capsules
function initCapsules() {
    capsulesContainer.innerHTML = '';
    const colors = ['white', 'blue', 'gold', 'purple'];
    for (let i = 0; i < 24; i++) {
        const capsule = document.createElement('div');
        capsule.className = `capsule ${colors[Math.floor(Math.random() * colors.length)]}`;
        capsule.style.transform = `translate(${Math.random() * 20 - 10}px, ${Math.random() * 10}px) rotate(${Math.random() * 360}deg)`;
        capsulesContainer.appendChild(capsule);
    }
}

// Logic to pick a prize based on weight
function pickPrize() {
    const totalWeight = PRIZES.reduce((sum, p) => sum + p.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const prize of PRIZES) {
        if (random < prize.weight) return prize;
        random -= prize.weight;
    }
    return PRIZES[0];
}

async function pullGacha() {
    if (state.isPulling) return;
    state.isPulling = true;
    pullButton.disabled = true;

    // 1. Lever Animation
    leverArm.classList.add('pulling');
    
    // 2. Machine Shaking
    const machine = document.querySelector('.gacha-machine');
    machine.classList.add('shaking');

    await new Promise(r => setTimeout(r, 1000));
    leverArm.classList.remove('pulling');

    // 3. Capsule Falling
    const prize = pickPrize();
    const fallingCapsule = document.createElement('div');
    const rarityClass = prize.rarity === 'common' ? 'white' : prize.rarity === 'uncommon' ? 'blue' : prize.rarity === 'rare' ? 'blue' : prize.rarity === 'epic' ? 'purple' : 'gold';
    fallingCapsule.className = `capsule ${rarityClass} capsule-falling`;
    capsuleExit.appendChild(fallingCapsule);

    await new Promise(r => setTimeout(r, 800));
    machine.classList.remove('shaking');

    // 4. Reveal Prize
    showReveal(prize);
    addToInventory(prize);
}

function showReveal(prize) {
    prizeIcon.textContent = prize.icon;
    prizeName.textContent = prize.name;
    prizeRarity.textContent = prize.rarity.toUpperCase();
    prizeRarity.className = `prize-rarity rarity-${prize.rarity}`;
    prizeDescription.textContent = prize.description;
    
    // Update glow color
    const glow = document.querySelector('.rarity-glow');
    const colors = {
        common: 'rgba(255, 255, 255, 0.4)',
        uncommon: 'rgba(77, 148, 255, 0.4)',
        rare: 'rgba(77, 148, 255, 0.6)',
        epic: 'rgba(179, 102, 255, 0.7)',
        legendary: 'rgba(212, 175, 55, 0.8)'
    };
    glow.style.background = `radial-gradient(circle, ${colors[prize.rarity]} 0%, transparent 70%)`;

    revealModal.classList.add('active');
}

function addToInventory(prize) {
    if (state.inventory[prize.id]) {
        state.inventory[prize.id].count++;
    } else {
        state.inventory[prize.id] = { ...prize, count: 1 };
    }
    localStorage.setItem('venue_visit_gacha_inventory', JSON.stringify(state.inventory));
    updateInventoryUI();
}

function updateInventoryUI() {
    inventoryDisplay.innerHTML = '';
    Object.values(state.inventory).forEach(item => {
        const div = document.createElement('div');
        div.className = 'inventory-item';
        div.innerHTML = `
            ${item.icon}
            <span class="count">${item.count}</span>
        `;
        div.title = `${item.name} (${item.rarity})`;
        inventoryDisplay.appendChild(div);
    });
}

// Event Listeners
pullButton.addEventListener('click', pullGacha);
leverArm.addEventListener('click', pullGacha);

closeModal.addEventListener('click', () => {
    revealModal.classList.remove('active');
    capsuleExit.innerHTML = '';
    state.isPulling = false;
    pullButton.disabled = false;
});

// Init
initCapsules();
updateInventoryUI();
