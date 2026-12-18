'use strict';

// Source: the game's ShipAbilityRules, ShipSkillGuideText and ShipSkinCatalog.
// These controls preview art and equipment; they never change a player's account.
const fleet = [
    {key:'striker',name:'Striker',role:'Close-range assault',description:'Close the gap with a plasma-charged dash. Turn incoming fire back on the ships that thought they had you.',offense:['Plasma Ram','Aim a damaging dash and drive straight into your target.'],defense:['Reflect Shield','Return bolts and rockets for 2.75 seconds. Missiles and beams can still get through.'],skins:['Stock','Sundash','Sun Dog','Helios']},
    {key:'cruiser',name:'Cruiser',role:'Battlefield control',description:'Punish enemies that group together, then make yourself some room. The Cruiser turns crowded space into your advantage.',offense:['Chain Lightning','Strike along your aim and chain lightning across up to three enemies.'],defense:['Repulsor Nova','For 3.5 seconds, repel ships and shots in a 120° arc ahead of you. Walls block the field.'],skins:['Stock','Tidal','Icebreaker','High Tide']},
    {key:'interceptor',name:'Interceptor',role:'Precision beam fighter',description:'Read the lane. Place your beam. Let defensive drones buy the time you need for the next precise shot.',offense:['Power Laser','Place a piercing beam that holds its firing line for three seconds.'],defense:['Guardian Drones','Two drones intercept incoming shots with 20 HP each. Beams pass through.'],skins:['Stock','Grasshopper','Malachite','Canopy']},
    {key:'machinegunner',name:'Machinegunner',role:'Rocket assault',description:'Fill the lane with rockets and press the attack. A layer of sacrificial armor gives you room to commit.',offense:['Rocket Salvo','Unleash 60 rockets along your aim in a 0.75-second barrage.'],defense:['Ablative Armor','Absorb up to 40 damage with a protective layer that lasts up to six seconds.'],skins:['Stock','Hot Rod','Afterburn','Firebird']},
    {key:'yf23',name:'YF-23',role:'Ambush & repositioning',description:'Change the angle before they can react. Warp into striking distance, then cloak your escape.',offense:['Warp Strike','Warp toward your aim and blast nearby enemies when you arrive.'],defense:['Stealth Veil','Cloak yourself for three seconds of protection from enemy attacks.'],skins:['Stock','Pop Rocket','Prism','Rose Royale']},
    {key:'hunter',name:'Hunter',role:'Guided fire & support',description:'Keep pressure on your target with a guided missile. Deploy a beacon to give nearby allies a place to hold.',offense:['Homing Missile','Launch a guided missile toward your aim.'],defense:['Aegis Beacon','Deploy a destructible field with a shared 80-damage protection pool for nearby allies in clear sight.'],skins:['Stock','Nightjar','Ion Wing','Starweaver']},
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

// ScoriaDailyChallenge in the 1.66 client changes the mission at midnight UTC.
// The first mission always lends a Striker. Other missions rotate hulls each cycle.
function scoriaDaily(now) {
    const courses = [
        ['First Contact', 85], ['Breaking In', 150], ['Relay Run', 180],
        ['Sealed Vault', 160], ['Convoy Home', 100], ['Reactor Meltdown', 315],
    ];
    const day = Math.floor((now - Date.UTC(2026, 11, 16)) / 86400000);
    const mission = ((day % courses.length) + courses.length) % courses.length;
    const cycle = Math.floor(day / courses.length);
    const index = mission === 0 ? 0 : ((cycle + mission) % fleet.length + fleet.length) % fleet.length;
    const [title, seconds] = courses[mission];
    const gold = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    return { title, ship: fleet[index], gold };
}

function initDaily() {
    const image = document.getElementById('daily-ship');
    if (!image) return;
    let timer;
    function refresh() {
        clearTimeout(timer);
        if (document.hidden) return;
        const now = new Date();
        const {title, ship, gold} = scoriaDaily(now);
        const date = now.toLocaleDateString('en-GB', {day:'numeric', month:'short', timeZone:'UTC'});
        image.src = 'assets/' + ship.key + '-stock.webp';
        document.getElementById('daily-date').textContent = 'Today / ' + date + ' UTC';
        document.getElementById('daily-mission').textContent = title;
        document.getElementById('daily-target').textContent = ship.name + ' · Gold time ' + gold;
        const midnight = now.setUTCHours(24, 0, 0, 0);
        timer = setTimeout(refresh, midnight - Date.now());
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
}

function initDifficultyPreview() {
    const copy = [
        "Scout — Learn the routes and watch for openings. Start with three lives and earn one back at the objective.",
        'Veteran — Guardians attack faster, patrols keep up the pressure and auto-repair stops sooner.',
        'Legend — Clear all six missions on Scout or all six on Veteran to unlock. No bonus lives and a 10-second respawn.',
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
initDaily();
