'use strict';

// Source: the game's ShipAbilityRules, ShipSkillGuideText and ShipSkinCatalog.
// These controls preview art and equipment; they never change a player's account.
const fleet = [
    {key:'striker',name:'Striker',role:'Close-range assault',description:'Close the gap with a plasma-charged dash. Turn incoming fire back on the ships that thought they had you.',offense:['Plasma Ram','Aim a damaging dash and drive straight into your target.','plasma_ram'],defense:['Reflect Shield','Return bolts and rockets for 2.75 seconds. Missiles and beams can still get through.','shield2'],skins:['Stock','Sundash','Sun Dog','Helios']},
    {key:'cruiser',name:'Cruiser',role:'Battlefield control',description:'Punish enemies that group together, then make yourself some room. The Cruiser turns crowded space into your advantage.',offense:['Chain Lightning','Strike along your aim and chain lightning across up to three enemies.','chain_lightning'],defense:['Repulsor Nova','For 3.5 seconds, repel ships and shots in a 120° arc ahead of you. Your primary deals 65% damage while the field is active.','repulsor_nova'],skins:['Stock','Tidal','Icebreaker','High Tide']},
    {key:'interceptor',name:'Interceptor',role:'Precision beam fighter',description:'Read the lane. Place your beam. Let defensive drones buy the time you need for the next precise shot.',offense:['Power Laser','Place a piercing beam that holds its firing line for three seconds.','power_laser'],defense:['Guardian Drones','Two drones intercept incoming shots with 20 HP each. Beams pass through.','guardian_drones'],skins:['Stock','Grasshopper','Malachite','Canopy']},
    {key:'machinegunner',name:'Machinegunner',role:'Rocket assault',description:'Fill the lane with rockets and press the attack. A layer of sacrificial armor gives you room to commit.',offense:['Rocket Salvo','Unleash 60 rockets along your aim in a 0.75-second barrage.','rocket_burst'],defense:['Ablative Armor','Absorb up to 40 damage with a protective layer that lasts up to six seconds.','ablative_armor'],skins:['Stock','Hot Rod','Afterburn','Firebird']},
    {key:'yf23',name:'YF-23',role:'Ambush & repositioning',description:'Change the angle before they can react. Warp into striking distance, then cloak your escape.',offense:['Warp Strike','Warp toward your aim and blast nearby enemies when you arrive.','shadow_warp'],defense:['Stealth Veil','Cloak yourself for three seconds of protection from enemy attacks.','stealth_veil'],skins:['Stock','Pop Rocket','Prism','Rose Royale']},
    {key:'hunter',name:'Hunter',role:'Guided fire & support',description:'Keep pressure on your target with a guided missile. Deploy a beacon to give nearby allies a place to hold.',offense:['Homing Missile','Launch a guided missile toward your aim.','homing_missile'],defense:['Aegis Beacon','Deploy a destructible field with a shared 80-damage protection pool for nearby allies in clear sight.','aegis_beacon'],skins:['Stock','Nightjar','Ion Wing','Starweaver']},
    {key:'vesper',name:'Vesper',role:'Hit and run',description:'Line up a triple hit as your blades cross. If the target survives, dash past them and keep firing as you turn.',offense:['Fan Blades','Launch three blades. The outer pair curves back across your aim 12 units ahead.','fan_blades'],defense:['Slipstream','Dash, break missile locks and dodge projectiles for two seconds. Cover stops the dash.','slipstream'],skins:['Stock','Night Racer','Rosethorn','Eclipse']},
    {key:'anvil',name:'Anvil',role:'Area control',description:'Pull a squad out of position, then give your teammates time to move up behind a screen of flak.',offense:['Gravity Well','Pull enemies in for one second before the well explodes. Cover blocks both the pull and the blast.','gravity_well'],defense:['Flak Screen','Send out six pulses that each clear up to two incoming shots. Missiles take priority. Beams pass through.','flak_screen'],skins:['Stock','Redline','Frostforge','Sun King']},
    {key:'solace',name:'Solace',role:'Combat medic',description:'Keep a wounded teammate in sight. Hit an exposed hull to patch your own ship, then repair both of you at once.',offense:['Siphon Lance','Strike the first enemy in a line. Recover half the hull damage you deal, up to 12 HP.','siphon_lance'],defense:['Repair Wave','Restore up to 34 HP to your hull and 24 HP to the most damaged ally in sight within nine units.','repair_wave'],skins:['Stock','Sea Glass','Orchid','Dawnlight']},
    {key:'manta',name:'Manta',role:'Close-range duelist',description:'Drag a rival into close range with Tidal Edge. Parry their return fire to kick yourself clear.',offense:['Tidal Edge','Sweep a 100° arc. Push close ships away and pull in enemies 6–12 units out for extra damage. Cover blocks the sweep.','tidal_edge'],defense:['Breakwater','Clear up to eight incoming shots, missiles first. The recoil kicks you back.','breakwater'],skins:['Stock','Riptide','Abyss','Pearl Crown']},
];

function initFleet() {
    const tabs = [...document.querySelectorAll('.ship-tab')];
    const panel = document.getElementById('ship-panel');
    const skins = [...document.querySelectorAll('[data-skin]')];
    const image = document.getElementById('fleet-ship');
    if (!panel || !image || !tabs.length) return;
    let selectedShip = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
    let selectedSkin = 0;
    function renderSkin() {
        const ship = fleet[selectedShip];
        const tier = skins[selectedSkin].dataset.skin;
        image.src = `assets/${ship.key}-${tier}.webp?v=167`;
        image.alt = `${ship.name}, ${ship.skins[selectedSkin]} ${tier === 'stock' ? 'hull' : 'skin'}`;
        document.getElementById('skin-name').textContent = ship.skins[selectedSkin];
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
        for (const slot of ['offense', 'defense']) {
            const [name, description, icon] = ship[slot];
            document.getElementById(slot + '-name').textContent = name;
            document.getElementById(slot + '-description').textContent = description;
            document.getElementById(slot + '-icon').src = 'assets/abilities/' + icon + '.webp';
        }
        renderSkin();
    }
    selectShip(selectedShip);
    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => selectShip(i));
        tab.addEventListener('keydown', event => {
            const columns = getComputedStyle(tab.parentElement).gridTemplateColumns.split(' ').length;
            const delta = {ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns}[event.key];
            const next = delta ? (i + tabs.length + delta) % tabs.length
                : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
            if (next < 0) return;
            event.preventDefault();
            selectShip(next);
            tabs[next].focus();
        });
    });
    skins.forEach((button, i) => button.addEventListener('click', () => { selectedSkin = i; renderSkin(); }));
}

// ScoriaDailyChallenge rotates the original six loaners even as the selectable fleet grows.
const dailyHulls = ['striker','cruiser','interceptor','machinegunner','yf23','hunter'];

// Match DelveRng.Hash3 with unsigned 32-bit arithmetic. Date is the UTC YYYYMMDD integer.
function dailyGear(date, mission) {
    let h = Math.imul(0x53434F52, 0x9E3779B1) + Math.imul(date, 0x85EBCA77) + Math.imul(mission, 0xC2B2AE3D);
    h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D);
    h = Math.imul(h ^ (h >>> 12), 0x297A2D39);
    const mix = (h ^ (h >>> 15)) >>> 0;
    const weapon = ['Auto Rifle','Sniper','Shotgun','Rockets','Pistol'][mix % 5];
    const element = ['Freeze','Fire','Acid','Shock'][Math.floor(mix / 5) % 4];
    // CampaignUpgradeKind order in CampaignUpgrades.qtn.
    const modifier = [
        'Kills explode for 30 damage.', 'Each kill repairs 8% hull.',
        'Primary hits charge lightning.', 'Deal 40% more damage at 35% hull or less.',
        'Kills boost speed by 35% for four seconds.', 'Revive once at 35% hull.'
    ][Math.floor(mix / 20) % 6];
    return { loadout: element + ' ' + weapon, modifier };
}

function scoriaDaily(now) {
    const courses = [
        ['First Contact', 85], ['Breaking In', 150], ['Relay Run', 180],
        ['Sealed Vault', 160], ['Convoy Home', 100], ['Reactor Meltdown', 315],
    ];
    const day = Math.floor((now - Date.UTC(2026, 11, 16)) / 86400000);
    const mission = ((day % courses.length) + courses.length) % courses.length;
    const cycle = Math.floor(day / courses.length);
    const count = dailyHulls.length;
    const index = mission === 0 ? 0 : ((cycle + mission) % count + count) % count;
    const ship = fleet.find(item => item.key === dailyHulls[index]);
    const date = now.getUTCFullYear() * 10000 + (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
    const [title, seconds] = courses[mission];
    const gold = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    return { title, ship, gold, ...dailyGear(date, mission) };
}

function initDaily() {
    const image = document.getElementById('daily-ship');
    if (!image) return;
    let timer;
    function refresh() {
        clearTimeout(timer);
        if (document.hidden) return;
        const now = new Date();
        const {title, ship, gold, loadout, modifier} = scoriaDaily(now);
        const date = now.toLocaleDateString('en-GB', {day:'numeric', month:'short', timeZone:'UTC'});
        image.src = 'assets/' + ship.key + '-stock.webp';
        document.getElementById('daily-date').textContent = 'Scoria Daily · ' + date + ' UTC';
        document.getElementById('daily-mission').textContent = title;
        document.getElementById('daily-target').textContent = ship.name + ' · Gold time ' + gold;
        document.getElementById('daily-loadout').textContent = loadout;
        document.getElementById('daily-modifier').textContent = modifier;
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
        'Legend — Clear all six story missions on Scout or all six on Veteran to unlock. No bonus lives and a 10-second respawn.',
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

// The cards are normal MP4 links without dialog support. Choose the camera once
// per viewing so rotating a phone mid-film doesn't reset playback or captions.
function initFilms() {
    const player = document.getElementById('film-player');
    if (!player || !player.showModal) return;
    const video = player.querySelector('video');
    const fallback = player.querySelector('p');
    const cards = new Map(Array.from(document.querySelectorAll('.film-card'), card => [card.dataset.film, card]));

    for (const link of document.querySelectorAll('a[data-film]')) {
        const card = cards.get(link.dataset.film);
        if (!card) continue;
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            const portrait = card.dataset.portrait && window.matchMedia('(orientation: portrait)').matches;
            const source = portrait ? card.dataset.portrait : card.href;
            player.classList.toggle('portrait', Boolean(portrait));
            player.querySelector('h2').textContent = card.dataset.title;
            fallback.hidden = true;
            fallback.querySelector('a').href = source;
            const captions = document.createElement('track');
            captions.kind = 'captions';
            captions.srclang = 'en';
            captions.label = 'English';
            captions.src = card.href.replace(/\.mp4$/, '.en.vtt');
            video.replaceChildren(captions);
            video.src = source;
            player.showModal();
            // The native controls remain available if playback requires a second tap.
            video.play().catch(() => { if (video.error) fallback.hidden = false; });
        });
    }
    video.addEventListener('error', () => { if (player.open) fallback.hidden = false; });
    player.addEventListener('click', event => {
        if (event.target === player) player.close();
    });
    player.addEventListener('close', () => {
        if (player.open) return;
        video.pause();
        video.removeAttribute('src');
        video.replaceChildren();
        video.load();
    });
}

initFilms();
