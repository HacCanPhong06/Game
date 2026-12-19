const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');

const cam = { x: 0, y: 0 };

function updateCamera() {
    const viewW = canvas.width || window.innerWidth;
    const viewH = canvas.height || window.innerHeight;
    const maxCamX = Math.max(0, WORLD_W - viewW);
    const maxCamY = Math.max(0, WORLD_H - viewH);
    cam.x = Math.max(0, Math.min(maxCamX, player.x - viewW / 2));
    cam.y = Math.max(0, Math.min(maxCamY, player.y - viewH / 2));
}

function resizeCanvas() {
    const rect = document.getElementById('game-container').getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }
    ctx.imageSmoothingEnabled = false;
    updateCamera();
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 150));

function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function updateFullscreenButton() {
    const btn = document.getElementById('fullscreen-btn');
    if (btn) btn.innerText = isFullscreenActive() ? '✕ Thoát' : '⛶ Full';
}
async function toggleFullscreen() {
    const container = document.getElementById('game-container');
    try {
        if (!isFullscreenActive()) {
            const req = container.requestFullscreen || container.webkitRequestFullscreen;
            if (req) await req.call(container);
        } else {
            const exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (exit) await exit.call(document);
        }
    } catch (_) {
        window.scrollTo(0, 1);
    } finally {
        updateFullscreenButton();
        setTimeout(resizeCanvas, 100);
    }
}
document.addEventListener('fullscreenchange', () => { updateFullscreenButton(); setTimeout(resizeCanvas, 100); });
document.addEventListener('webkitfullscreenchange', () => { updateFullscreenButton(); setTimeout(resizeCanvas, 100); });

// Preview chọn phái
function renderPreviews() {
    ['thieulam', 'vodang', 'ngami'].forEach(sect => {
        const cv = document.getElementById('preview-' + sect);
        if (!cv) return;
        const pc = cv.getContext('2d');
        pc.imageSmoothingEnabled = false;
        pc.clearRect(0, 0, 64, 64);
        drawHeroPixel(pc, sect, 32, 42, 2.5, 1, 0, false);
    });
}
renderPreviews();

let gameRunning = false;
let lastTime = 0;
let timeElapsed = 0;
let shakeTime = 0, shakeMag = 0;
let bossSpawned = false, bossDefeatedCount = 0;

const player = {
    x: 800, y: 550,
    speed: 215,
    radius: 20,
    facing: 1,
    animPhase: 0,
    attackAnim: 0,
    sect: 'vodang',
    name: 'Võ Đang',
    color: '#33ccff',
    level: 1,
    hp: 200, maxHp: 200,
    mp: 160, maxMp: 160,
    exp: 0, maxExp: 100,
    atk: 30,
    gold: 0,
    kills: 0,
    cd1: 0, cd2: 0, cd3: 0
};

resizeCanvas();

let enemies = [], projectiles = [], particles = [], slashArcs = [], rings = [], floatingTexts = [], drops = [];

const keys = {};
window.addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;
    if (!gameRunning) return;
    if (e.key === '1') useSkill(1);
    if (e.key === '2') useSkill(2);
    if (e.key === '3') useSkill(3);
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

// Joystick cảm ứng
let joyVec = { x: 0, y: 0 };
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
let joyTouchId = null;

function handleJoyMove(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const maxR = 30;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
    }
    joyVec.x = dx / maxR;
    joyVec.y = dy / maxR;
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
}

joyZone.addEventListener('touchstart', e => {
    if (e.changedTouches.length > 0) {
        joyTouchId = e.changedTouches[0].identifier;
        handleJoyMove(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
}, { passive: true });
joyZone.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) handleJoyMove(t.clientX, t.clientY);
    }
}, { passive: false });
function resetJoy() {
    joyTouchId = null;
    joyVec.x = 0; joyVec.y = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
}
joyZone.addEventListener('touchend', resetJoy);
joyZone.addEventListener('touchcancel', resetJoy);

function startGame(sect) {
    player.sect = sect;
    if (sect === 'thieulam') {
        player.name = 'Thiếu Lâm'; player.color = '#ffaa00';
        player.maxHp = 280; player.hp = 280; player.maxMp = 90; player.mp = 90; player.atk = 34;
        document.getElementById('s1-icon').innerText = '🥢'; document.getElementById('s1-name').innerText = 'La Hán';
        document.getElementById('s2-icon').innerText = '🐉'; document.getElementById('s2-name').innerText = 'Đạt Ma';
    } else if (sect === 'vodang') {
        player.name = 'Võ Đang'; player.color = '#33ccff';
        player.maxHp = 200; player.hp = 200; player.maxMp = 160; player.mp = 160; player.atk = 30;
        document.getElementById('s1-icon').innerText = '🗡️'; document.getElementById('s1-name').innerText = 'Kiếm Khí';
        document.getElementById('s2-icon').innerText = '☯️'; document.getElementById('s2-name').innerText = 'Bát Quái';
    } else {
        player.name = 'Nga Mi'; player.color = '#ff80bf';
        player.maxHp = 220; player.hp = 220; player.maxMp = 150; player.mp = 150; player.atk = 27;
        document.getElementById('s1-icon').innerText = '❄️'; document.getElementById('s1-name').innerText = 'Băng Tâm';
        document.getElementById('s2-icon').innerText = '🌸'; document.getElementById('s2-name').innerText = 'Phong Sương';
    }

    document.getElementById('ui-name').innerText = player.name;
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('hud-top-left').style.display = 'block';
    document.getElementById('hud-top-right').style.display = 'flex';
    document.getElementById('hud-bottom').style.display = 'flex';
    document.getElementById('joystick-zone').style.display = 'block';
    document.getElementById('fullscreen-btn').style.display = 'block';

    initWorldMap();
    for (let i = 0; i < 10; i++) spawnEnemy(false);
    resizeCanvas();

    gameRunning = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

function spawnEnemy(isBoss = false) {
    let ex, ey;
    do {
        ex = Math.random() * (WORLD_W - 140) + 70;
        ey = Math.random() * (WORLD_H - 140) + 70;
    } while (Math.hypot(ex - player.x, ey - player.y) < 220);

    const ls = 1 + (player.level - 1) * 0.25;
    if (isBoss) {
        enemies.push({
            x: ex, y: ey, facing: 1, animPhase: 0, isBoss: true, hitFlash: 0,
            name: 'Hắc Trư Vương', radius: 34,
            hp: Math.floor(420 * ls), maxHp: Math.floor(420 * ls),
            atk: Math.floor(24 * ls), speed: 70, exp: 180, attackTimer: 0
        });
        addFloatingText(ex, ey - 55, 'BOSS HOÀNG KIM XUẤT HIỆN!', '#ffd700');
        rings.push({ x: ex, y: ey, r: 10, maxR: 150, color: '#ffd700', life: 0.7, maxLife: 0.7 });
    } else {
        enemies.push({
            x: ex, y: ey, facing: 1, animPhase: Math.random() * 10, isBoss: false, hitFlash: 0,
            name: 'Heo Rừng', radius: 22,
            hp: Math.floor(95 * ls), maxHp: Math.floor(95 * ls),
            atk: Math.floor(10 * ls), speed: 58, exp: 35, attackTimer: 0
        });
    }
}

function spawnParticles(x, y, color, count = 10, speed = 130) {
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.8);
        particles.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, size: 3+Math.random()*3, color, life: 0.35+Math.random()*0.25, maxLife: 0.6 });
    }
}

function getNearestEnemy(maxDist) {
    let best = null, minD = maxDist;
    enemies.forEach(en => {
        const d = Math.hypot(en.x - player.x, en.y - player.y);
        if (d < minD) { minD = d; best = en; }
    });
    return best;
}

function useSkill(num) {
    if (!gameRunning) return;
    if (num === 1 && player.cd1 <= 0) {
        player.cd1 = 0.38;
        player.attackAnim = 0.2;
        const nearest = getNearestEnemy(300);
        const tx = nearest ? nearest.x : player.x + 80 * player.facing;
        const ty = nearest ? nearest.y : player.y;
        const angle = Math.atan2(ty - player.y, tx - player.x);
        player.facing = tx >= player.x ? 1 : -1;

        if (player.sect === 'thieulam') {
            slashArcs.push({ x: player.x, y: player.y, angle, r: 64, color: '#ffcc00', life: 0.2, maxLife: 0.2 });
            enemies.forEach(en => {
                if (Math.hypot(en.x - (player.x + Math.cos(angle)*38), en.y - (player.y + Math.sin(angle)*38)) < 75) {
                    damageEnemy(en, player.atk, '#ffaa00');
                }
            });
        } else {
            const count = player.sect === 'ngami' ? 2 : 1;
            for (let i = 0; i < count; i++) {
                const sp = count === 2 ? (i === 0 ? -0.1 : 0.1) : 0;
                projectiles.push({
                    x: player.x, y: player.y - 6,
                    vx: Math.cos(angle + sp) * 470,
                    vy: Math.sin(angle + sp) * 470,
                    dmg: player.sect === 'ngami' ? player.atk * 0.72 : player.atk,
                    color: player.color, radius: 7, life: 0.85
                });
            }
        }
    } else if (num === 2 && player.cd2 <= 0 && player.mp >= 20) {
        player.mp -= 20;
        player.cd2 = 2.6;
        player.attackAnim = 0.32;
        shakeTime = 0.25; shakeMag = 6;
        const title = player.sect === 'thieulam' ? 'Đạt Ma Độ Giang!' : (player.sect === 'vodang' ? 'Bát Quái Kiếm Trận!' : 'Phong Sương Toái Ảnh!');
        addFloatingText(player.x, player.y - 52, title, player.color);
        rings.push({ x: player.x, y: player.y, r: 16, maxR: 155, color: player.color, life: 0.5, maxLife: 0.5 });
        spawnParticles(player.x, player.y, player.color, 24, 210);
        enemies.forEach(en => {
            if (Math.hypot(en.x - player.x, en.y - player.y) < 155) damageEnemy(en, player.atk * 2.4, player.color);
        });
    } else if (num === 3 && player.cd3 <= 0 && player.mp >= 15) {
        player.mp -= 15;
        player.cd3 = 4.0;
        const heal = Math.floor(player.maxHp * 0.45);
        player.hp = Math.min(player.maxHp, player.hp + heal);
        addFloatingText(player.x, player.y - 44, `+${heal} HP`, '#00ff66');
        rings.push({ x: player.x, y: player.y, r: 10, maxR: 65, color: '#00ff66', life: 0.45, maxLife: 0.45 });
    }
}

function damageEnemy(en, dmg, col) {
    const crit = Math.random() < 0.22;
    const val = Math.floor(dmg * (crit ? 1.65 : 0.9 + Math.random() * 0.25));
    en.hp -= val;
    en.hitFlash = 0.12;
    addFloatingText(en.x, en.y - 34, crit ? `BẠO ${val}!` : `-${val}`, crit ? '#ff3333' : '#ffff00');
    spawnParticles(en.x, en.y, col, crit ? 9 : 4, 100);
}

function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
}

function gainExp(amt) {
    player.exp += amt;
    while (player.exp >= player.maxExp) {
        player.exp -= player.maxExp;
        player.level++;
        player.maxExp = Math.floor(player.maxExp * 1.4);
        player.maxHp += 45; player.hp = player.maxHp;
        player.maxMp += 22; player.mp = player.maxMp;
        player.atk += 8;
        addFloatingText(player.x, player.y - 54, `LÊN CẤP ${player.level}!`, '#ffd700');
    }
}

function gameLoop(ts) {
    let dt = (ts - lastTime) / 1000;
    lastTime = ts;
    if (dt > 0.1) dt = 0.1;
    timeElapsed += dt;
    update(dt);
    draw();
    if (gameRunning) requestAnimationFrame(gameLoop);
}

function update(dt) {
    player.cd1 = Math.max(0, player.cd1 - dt);
    player.cd2 = Math.max(0, player.cd2 - dt);
    player.cd3 = Math.max(0, player.cd3 - dt);
    player.attackAnim = Math.max(0, player.attackAnim - dt);
    player.mp = Math.min(player.maxMp, player.mp + 6 * dt);
    shakeTime = Math.max(0, shakeTime - dt);

    let dx = joyVec.x, dy = joyVec.y;
    if (keys['w'] || keys['arrowup']) dy -= 1;
    if (keys['s'] || keys['arrowdown']) dy += 1;
    if (keys['a'] || keys['arrowleft']) dx -= 1;
    if (keys['d'] || keys['arrowright']) dx += 1;

    const moving = Math.hypot(dx, dy) > 0.08;
    if (moving) {
        const len = Math.hypot(dx, dy);
        if (Math.abs(dx) > 0.05) player.facing = dx > 0 ? 1 : -1;
        player.x += (dx / Math.max(1, len)) * player.speed * dt;
        player.y += (dy / Math.max(1, len)) * player.speed * dt;
    }
    player.x = Math.max(30, Math.min(WORLD_W - 30, player.x));
    player.y = Math.max(35, Math.min(WORLD_H - 35, player.y));
    player.animPhase += dt * (moving ? 1.8 : 0.4);

    updateCamera();

    petals.forEach(p => {
        p.x = (p.x + p.vx * dt) % WORLD_W;
        p.y = (p.y + p.vy * dt) % WORLD_H;
    });

    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        let hit = false;
        for (const en of enemies) {
            if (Math.hypot(p.x - en.x, p.y - en.y) < en.radius + p.radius) {
                damageEnemy(en, p.dmg, p.color);
                hit = true; break;
            }
        }
        if (hit || p.life <= 0) projectiles.splice(i, 1);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        en.hitFlash = Math.max(0, en.hitFlash - dt);
        en.animPhase += dt;
        if (en.hp <= 0) {
            gainExp(en.exp);
            player.kills++;
            drops.push({ x: en.x, y: en.y, amount: en.isBoss ? 180 : 18 + Math.floor(Math.random()*18), isGoldIngot: en.isBoss, life: 14 });
            if (en.isBoss) { bossSpawned = false; bossDefeatedCount++; }
            else if (!bossSpawned && player.kills % 10 === 0) { bossSpawned = true; setTimeout(() => spawnEnemy(true), 600); }
            enemies.splice(i, 1);
            if (!en.isBoss) setTimeout(() => spawnEnemy(false), 1600);
            continue;
        }
        const d = Math.hypot(player.x - en.x, player.y - en.y);
        if (d < 260 && d > player.radius + en.radius) {
            en.facing = player.x >= en.x ? 1 : -1;
            en.x += ((player.x - en.x) / d) * en.speed * dt;
            en.y += ((player.y - en.y) / d) * en.speed * dt;
        } else if (d <= player.radius + en.radius + 8) {
            en.attackTimer -= dt;
            if (en.attackTimer <= 0) {
                en.attackTimer = 1.1;
                player.hp -= en.atk;
                addFloatingText(player.x, player.y - 36, `-${en.atk}`, '#ff4444');
                if (player.hp <= 0) { alert('Đại hiệp đã ngã xuống!'); location.reload(); }
            }
        }
    }

    for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i]; d.life -= dt;
        if (Math.hypot(player.x - d.x, player.y - d.y) < 42) {
            player.gold += d.amount;
            addFloatingText(d.x, d.y - 10, `+${d.amount}`, '#ffd700');
            drops.splice(i, 1);
        } else if (d.life <= 0) drops.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) { const pt = particles[i]; pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.life -= dt; if (pt.life <= 0) particles.splice(i, 1); }
    for (let i = slashArcs.length - 1; i >= 0; i--) { slashArcs[i].life -= dt; if (slashArcs[i].life <= 0) slashArcs.splice(i, 1); }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += (r.maxR - r.r)*9*dt; r.life -= dt; if (r.life <= 0) rings.splice(i, 1); }
    for (let i = floatingTexts.length - 1; i >= 0; i--) { floatingTexts[i].y -= 30*dt; floatingTexts[i].life -= dt; if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1); }

    document.getElementById('ui-level').innerText = player.level;
    document.getElementById('hp-bar').style.width = `${Math.max(0, (player.hp/player.maxHp)*100)}%`;
    document.getElementById('hp-text').innerText = `${Math.max(0, Math.ceil(player.hp))} / ${player.maxHp}`;
    document.getElementById('mp-bar').style.width = `${(player.mp/player.maxMp)*100}%`;
    document.getElementById('mp-text').innerText = `${Math.floor(player.mp)} / ${player.maxMp}`;
    document.getElementById('exp-bar').style.width = `${(player.exp/player.maxExp)*100}%`;
    document.getElementById('ui-gold').innerText = player.gold;
    document.getElementById('ui-kills').innerText = player.kills;
    document.getElementById('ui-boss-status').innerText = bossSpawned ? '!' : bossDefeatedCount;
    document.getElementById('cd-1').style.height = `${(player.cd1/0.38)*100}%`;
    document.getElementById('cd-2').style.height = `${(player.cd2/2.6)*100}%`;
    document.getElementById('cd-3').style.height = `${(player.cd3/4.0)*100}%`;
}

function drawMinimap() {
    const w = miniCanvas.width, h = miniCanvas.height;
    miniCtx.fillStyle = '#243d1d';
    miniCtx.fillRect(0, 0, w, h);
    miniCtx.fillStyle = '#287a82';
    miniCtx.fillRect((720/WORLD_W)*w, 0, (160/WORLD_W)*w, h);
    miniCtx.fillStyle = '#8b5a2b';
    miniCtx.fillRect((700/WORLD_W)*w, (492/WORLD_H)*h, (200/WORLD_W)*w, (116/WORLD_H)*h);
    enemies.forEach(en => {
        miniCtx.fillStyle = en.isBoss ? '#ffd700' : '#ff3333';
        miniCtx.fillRect((en.x/WORLD_W)*w - 1.5, (en.y/WORLD_H)*h - 1.5, 3, 3);
    });
    miniCtx.fillStyle = '#00ffff';
    miniCtx.fillRect((player.x/WORLD_W)*w - 2, (player.y/WORLD_H)*h - 2, 4, 4);
}

function draw() {
    ctx.save();
    let sx = 0, sy = 0;
    if (shakeTime > 0) { sx = (Math.random()-0.5)*shakeMag*2; sy = (Math.random()-0.5)*shakeMag*2; }
    ctx.translate(-Math.round(cam.x) + sx, -Math.round(cam.y) + sy);

    drawWorldGround(ctx, timeElapsed);

    rings.forEach(r => {
        ctx.save(); ctx.globalAlpha = Math.max(0, r.life/r.maxLife);
        ctx.strokeStyle = r.color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(r.x, r.y+8, r.r, r.r*0.65, 0, 0, Math.PI*2); ctx.stroke();
        ctx.restore();
    });

    drops.forEach(d => {
        px(ctx, d.x-5, d.y-3, 10, 7, d.isGoldIngot ? '#ffd700' : '#e6c24d');
    });

    const list = [{ y: player.y, type: 'player' }];
    enemies.forEach(en => list.push({ y: en.y, type: 'enemy', en }));
    trees.forEach(t => list.push({ y: t.y, type: 'tree', t }));
    list.sort((a, b) => a.y - b.y);

    list.forEach(item => {
        if (item.type === 'tree') {
            if (item.t.sakura) drawSakuraTree(ctx, item.t.x, item.t.y, item.t.s);
            else drawGreenTree(ctx, item.t.x, item.t.y, item.t.s);
        } else if (item.type === 'enemy') {
            const en = item.en;
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath(); ctx.ellipse(en.x, en.y + 14, en.isBoss?28:18, 7, 0, 0, Math.PI*2); ctx.fill();
            drawMonsterPixel(ctx, en.x, en.y, en.facing, en.animPhase, en.isBoss, en.hitFlash > 0);
            const bw = en.isBoss ? 52 : 34;
            ctx.fillStyle = '#000'; ctx.fillRect(en.x-bw/2, en.y-(en.isBoss?44:28), bw, 5);
            ctx.fillStyle = en.isBoss ? '#ffd700' : '#ff2400';
            ctx.fillRect(en.x-bw/2+1, en.y-(en.isBoss?43:27), (bw-2)*Math.max(0, en.hp/en.maxHp), 3);
        } else {
            ctx.strokeStyle = player.color; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(player.x, player.y+17, 20, 8, 0, 0, Math.PI*2); ctx.stroke();
            drawHeroPixel(ctx, player.sect, player.x, player.y, 2.4, player.facing, player.animPhase, player.attackAnim > 0);
        }
    });

    slashArcs.forEach(s => {
        ctx.save(); ctx.globalAlpha = s.life/s.maxLife;
        ctx.strokeStyle = s.color; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, s.angle-0.9, s.angle+0.9); ctx.stroke();
        ctx.restore();
    });

    projectiles.forEach(p => {
        px(ctx, p.x-p.radius, p.y-p.radius, p.radius*2, p.radius*2, p.color);
        px(ctx, p.x-p.radius/2, p.y-p.radius/2, p.radius, p.radius, '#fff');
    });

    particles.forEach(pt => {
        ctx.save(); ctx.globalAlpha = Math.max(0, pt.life/pt.maxLife);
        px(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);
        ctx.restore();
    });

    ctx.fillStyle = '#ffcce0';
    petals.forEach(p => ctx.fillRect(p.x, p.y, p.s, p.s));

    floatingTexts.forEach(ft => {
        ctx.save(); ctx.globalAlpha = Math.max(0, ft.life/ft.maxLife);
        ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
        ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
    });

    ctx.restore();
    drawMinimap();
}
