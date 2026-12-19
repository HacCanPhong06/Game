const WORLD_W = 1600;
const WORLD_H = 1100;

let trees = [];
let petals = [];
let flowers = [];

function initWorldMap() {
    trees = [];
    flowers = [];
    petals = [];

    for (let i = 0; i < 38; i++) {
        const tx = Math.random() * (WORLD_W - 120) + 60;
        const ty = Math.random() * (WORLD_H - 120) + 60;
        // Tránh đặt cây trên sông, cầu hoặc đường chính
        if (Math.abs(tx - 800) < 120) continue;
        if (Math.abs(ty - 550) < 90) continue;
        trees.push({
            x: tx, y: ty,
            s: 0.9 + Math.random() * 0.45,
            sakura: Math.random() > 0.45
        });
    }

    for (let i = 0; i < 90; i++) {
        flowers.push({
            x: Math.random() * WORLD_W,
            y: Math.random() * WORLD_H,
            c: Math.random() > 0.45 ? '#ffb3d1' : (Math.random() > 0.5 ? '#ffe066' : '#ffffff')
        });
    }

    for (let i = 0; i < 28; i++) {
        petals.push({
            x: Math.random() * WORLD_W,
            y: Math.random() * WORLD_H,
            vx: 14 + Math.random() * 16,
            vy: 10 + Math.random() * 14,
            s: 2 + Math.random() * 2.5
        });
    }
}

function drawWorldGround(ctx, timeElapsed) {
    // Cỏ nền
    ctx.fillStyle = '#315725';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Ô cỏ pixel
    for (let x = 0; x < WORLD_W; x += 32) {
        for (let y = 0; y < WORLD_H; y += 32) {
            if (((x / 32) + (y / 32)) % 2 === 0) {
                ctx.fillStyle = '#38632b';
                ctx.fillRect(x, y, 32, 32);
            }
        }
    }

    // Dòng suối xanh ngọc chạy dọc giữa map
    ctx.fillStyle = '#1e5c63';
    ctx.fillRect(720, 0, 160, WORLD_H);
    ctx.fillStyle = '#287a82';
    ctx.fillRect(736, 0, 128, WORLD_H);
    // Sóng nước động
    ctx.fillStyle = 'rgba(190, 245, 250, 0.28)';
    for (let y = 0; y < WORLD_H; y += 38) {
        const waveX = 750 + Math.sin(timeElapsed * 2.5 + y * 0.05) * 14;
        ctx.fillRect(waveX, y, 34, 4);
        ctx.fillRect(waveX + 54, y + 18, 28, 3);
    }

    // Bờ đá hai bên suối
    ctx.fillStyle = '#736f65';
    ctx.fillRect(710, 0, 14, WORLD_H);
    ctx.fillRect(876, 0, 14, WORLD_H);

    // Đường đất đá ngang
    ctx.fillStyle = '#634d34';
    ctx.fillRect(0, 495, WORLD_W, 110);
    ctx.fillStyle = '#856947';
    ctx.fillRect(0, 507, WORLD_W, 86);
    // Lát đá cổ
    ctx.fillStyle = '#9e825d';
    for (let x = 16; x < WORLD_W; x += 56) {
        if (x > 690 && x < 900) continue;
        ctx.fillRect(x, 518, 30, 18);
        ctx.fillRect(x + 18, 552, 26, 18);
    }

    // Cầu gỗ bắc qua suối (tâm map)
    ctx.fillStyle = '#4a2e16';
    ctx.fillRect(700, 492, 200, 116);
    for (let x = 708; x < 892; x += 18) {
        ctx.fillStyle = '#7d4f27';
        ctx.fillRect(x, 500, 14, 100);
        ctx.fillStyle = '#9c6638';
        ctx.fillRect(x + 2, 502, 10, 96);
    }
    // Lan can cầu gỗ
    ctx.fillStyle = '#5c3618';
    ctx.fillRect(700, 492, 200, 8);
    ctx.fillRect(700, 600, 200, 8);

    // Hoa nhỏ dưới đất
    flowers.forEach(f => px(ctx, f.x, f.y, 4, 4, f.c));
}
