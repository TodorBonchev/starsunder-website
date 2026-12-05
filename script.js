'use strict';

// Source: the game's ShipAbilityRules, ShipSkillGuideText and ShipSkinCatalog.
// These controls preview art and equipment; they never change a player's account.
const fleet = [
    {key:'striker',name:'Striker',role:'Close-range assault',description:'Close the gap with a plasma-charged dash. Turn incoming fire back on the ships that thought they had you.',offense:['Plasma Ram','Aim a damaging dash and drive straight into your target.'],defense:['Reflect Shield','Return bolts and rockets for three seconds. Missiles and beams can still get through.'],skins:['Stock','Sunburst','Frostfire','Solar Crown']},
    {key:'cruiser',name:'Cruiser',role:'Battlefield control',description:'Punish enemies that group together, then make yourself some room. The Cruiser turns crowded space into your advantage.',offense:['Chain Lightning','Strike along your aim and chain lightning across up to three enemies.'],defense:['Repulsor Nova','A moving field pushes enemy ships and deflects projectiles for 3.5 seconds. Walls block its reach.'],skins:['Stock','Blue Shift','Ion Storm','Sky Sovereign']},
    {key:'interceptor',name:'Interceptor',role:'Precision beam fighter',description:'Read the lane. Place your beam. Let defensive drones buy the time you need for the next precise shot.',offense:['Power Laser','Place a piercing beam that holds its firing line for three seconds.'],defense:['Guardian Drones','Two protective drones intercept two projectiles each. They guard you; they do not fire.'],skins:['Stock','Acid Rush','Arctic Jade','Astral Bloom']},
    {key:'machinegunner',name:'Machinegunner',role:'Rocket assault',description:'Fill the lane with rockets and press the attack. A layer of sacrificial armor gives you room to commit.',offense:['Rocket Salvo','Unleash 60 rockets along your aim in a 0.75-second barrage.'],defense:['Ablative Armor','Absorb up to 40 damage with a protective layer that lasts up to six seconds.'],skins:['Stock','Redline','Plasma Forge','Phoenix']},
    {key:'yf23',name:'YF-23',role:'Ambush & repositioning',description:'Change the angle before they can react. Warp into striking distance, then cloak your escape.',offense:['Warp Strike','Warp toward your aim and blast nearby enemies when you arrive.'],defense:['Stealth Veil','Cloak yourself for three seconds of protection from enemy attacks.'],skins:['Stock','Neon Rose','Prism Veil','Celestial Rose']},
    {key:'hunter',name:'Hunter',role:'Guided fire & support',description:'Keep pressure on your target with a guided missile. Deploy a beacon to give nearby allies a place to hold.',offense:['Homing Missile','Launch a guided missile toward your aim.'],defense:['Aegis Beacon','Deploy a destructible field with a shared 80-damage protection pool for nearby allies in clear sight.'],skins:['Stock','Violet Ace','Glacier','Aurora Regent']},
];

function initFleet() {
    const tabs = [...document.querySelectorAll('.ship-tab')];
    const panel = document.getElementById('ship-panel');
    const skins = [...document.querySelectorAll('[data-skin]')];
    const image = document.getElementById('fleet-ship');
    if (!panel || !image || !tabs.length) return;
    let selectedShip = 0;
    let selectedSkin = 0;
    function renderSkin() {
        const ship = fleet[selectedShip];
        const tier = skins[selectedSkin].dataset.skin;
        image.src = `assets/${ship.key}-${tier}.webp`;
        image.alt = `${ship.name}, ${ship.skins[selectedSkin]} ${tier === 'stock' ? 'hull' : 'skin'}`;
        document.getElementById('skin-name').textContent = ship.skins[selectedSkin];
        document.querySelector('.ship-display').dataset.tier = tier;
        skins.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selectedSkin)));
    }
    function selectShip(index) {
        selectedShip = index;
        const ship = fleet[index];
        tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === index)); tab.tabIndex = i === index ? 0 : -1; });
        panel.setAttribute('aria-labelledby', tabs[index].id);
        document.getElementById('hull-number').textContent = String(index + 1).padStart(2,'0');
        document.getElementById('ship-role').textContent = ship.role;
        document.getElementById('ship-name').textContent = ship.name;
        document.getElementById('ship-description').textContent = ship.description;
        document.getElementById('offense-name').textContent = ship.offense[0];
        document.getElementById('offense-description').textContent = ship.offense[1];
        document.getElementById('defense-name').textContent = ship.defense[0];
        document.getElementById('defense-description').textContent = ship.defense[1];
        renderSkin();
    }
    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => selectShip(i));
        tab.addEventListener('keydown', event => {
            const next = event.key === 'ArrowRight' ? (i + 1) % tabs.length : event.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
            if (next < 0) return;
            event.preventDefault();
            selectShip(next);
            tabs[next].focus();
        });
    });
    skins.forEach((button, i) => button.addEventListener('click', () => { selectedSkin = i; renderSkin(); }));
}

function initDifficultyPreview() {
    const copy = [
        'Scout — the gentlest tier, though no longer an easy one. Learn the routes, the ambushes and the guardians here.',
        'Vanguard — enemies and guardians carry more hull and hit harder, and the Smelter deploys two turrets at a time.',
        'Veteran — tougher again, and auto-repair stops lower. For pilots who know all six missions.',
        'Elite — no life back at the objective, an 8-second respawn, and the biggest ambushes and reinforcement waves.',
        'Legend — the hardest campaign there is: a 10-second respawn, the lowest auto-repair, and everything Elite brings, harder.',
    ];
    const buttons = [...document.querySelectorAll('[data-difficulty]')];
    buttons.forEach((button, i) => button.addEventListener('click', () => {
        buttons.forEach((item, k) => item.setAttribute('aria-pressed', String(i === k)));
        document.getElementById('difficulty-description').textContent = copy[i];
    }));
}

function initNavigation() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;
    function close() { toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Open navigation'); nav.classList.remove('is-open'); }
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded',String(open));
        toggle.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
        nav.classList.toggle('is-open',open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click',close));
    document.addEventListener('keydown',event => { if (event.key === 'Escape' && nav.classList.contains('is-open')) { close(); toggle.focus(); } });
    document.addEventListener('click',event => { if (!event.target.closest('.site-header')) close(); });
    window.matchMedia('(min-width: 801px)').addEventListener('change',close);
}

initFleet();
initDifficultyPreview();
initNavigation();
