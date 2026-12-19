// Hệ thống vẽ Pixel Sprite + Hỗ trợ nạp file PNG ngoài (nếu có trong thư mục assets/)
const EXTERNAL_SPRITES = {};

function px(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawHeroPixel(c, sect, x, y, scale, facing, animPhase, attacking) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(facing * scale, scale);

    const bob = Math.sin(animPhase * 8) * (Math.abs(Math.sin(animPhase * 4)) > 0.2 ? 0.8 : 0.3);
    const legL = Math.sin(animPhase * 10) * 1.4;
    const legR = -legL;

    px(c, -4, 4 + legL * 0.4, 3, 4, '#2b2016');
    px(c, 1, 4 + legR * 0.4, 3, 4, '#2b2016');
    px(c, -4, 7 + legL * 0.4, 3, 1.5, '#111');
    px(c, 1, 7 + legR * 0.4, 3, 1.5, '#111');

    if (sect === 'thieulam') {
        px(c, -5, -3 + bob, 10, 8, '#e67e00');
        px(c, -5, -3 + bob, 3, 8, '#ffaa00');
        px(c, -5, 2 + bob, 10, 2, '#5c3a21');
        px(c, -7, -2 + bob, 2, 5, '#f2c19b');
        px(c, 5, -2 + bob, 2, 5, '#f2c19b');
        px(c, -4, -10 + bob, 8, 7, '#f2c19b');
        px(c, -4, -11 + bob, 8, 3, '#d9b292');
        px(c, -1.5, -5 + bob, 1.2, 1.2, '#111');
        px(c, 2.3, -5 + bob, 1.2, 1.2, '#111');
        for (let i = -3; i <= 3; i += 1.5) px(c, i - 0.5, -3 + Math.abs(i)*0.5 + bob, 1.3, 1.3, '#6b3e1e');
        c.save();
        c.translate(5, -1 + bob);
        c.rotate(attacking ? 1.15 : 0.45 + Math.sin(animPhase * 3) * 0.08);
        px(c, -1, -12, 2, 24, '#ffd700');
        px(c, -1, -12, 2, 3, '#fff099');
        px(c, -1, 9, 2, 3, '#fff099');
        c.restore();
    } else if (sect === 'vodang') {
        px(c, -5, -3 + bob, 10, 9, '#1f6fa8');
        px(c, -3, -3 + bob, 6, 9, '#e6f5ff');
        px(c, -5, 1 + bob, 10, 2, '#203f5e');
        px(c, -1, 1 + bob, 2, 2, '#00e5ff');
        px(c, -7, -2 + bob, 2.5, 6, '#3897d3');
        px(c, 4.5, -2 + bob, 2.5, 6, '#3897d3');
        px(c, -4, -10 + bob, 8, 7, '#f5cfb0');
        px(c, -4.5, -12 + bob, 9, 3, '#222');
        px(c, -2, -14 + bob, 4, 2.5, '#1a1a1a');
        px(c, -3, -12 + bob, 6, 1, '#d9f2ff');
        px(c, -1.5, -6 + bob, 1.3, 1.3, '#111');
        px(c, 2.2, -6 + bob, 1.3, 1.3, '#111');
        c.save();
        c.translate(5, 0 + bob);
        c.rotate(attacking ? 1.2 : -0.4 + Math.sin(animPhase * 4) * 0.06);
        px(c, -1, -2, 2, 4, '#444');
        px(c, -2.5, -2, 5, 1.5, '#ffd700');
        px(c, -0.8, -14, 1.6, 12, '#66e0ff');
        px(c, -0.3, -15, 0.6, 12, '#e0fbff');
        c.restore();
    } else {
        px(c, -5, -3 + bob, 10, 9, '#f29cb8');
        px(c, -3, -3 + bob, 6, 9, '#fff0f5');
        px(c, -5, 1 + bob, 10, 1.5, '#c94c76');
        const rw = Math.sin(animPhase * 7) * 1.5;
        px(c, -8, -1 + bob + rw, 3, 2, '#ffb6c1');
        px(c, -9.5, 1 + bob + rw * 1.2, 2, 3, '#ffcce0');
        px(c, -4, -10 + bob, 8, 7, '#fbe0ca');
        px(c, -5, -12 + bob, 10, 4, '#2d1b1e');
        px(c, -5, -8 + bob, 1.5, 7, '#2d1b1e');
        px(c, 3.5, -8 + bob, 1.5, 7, '#2d1b1e');
        px(c, -3.5, -12.5 + bob, 7, 1, '#a0e7ff');
        px(c, -1.5, -6 + bob, 1.3, 1.3, '#222');
        px(c, 2.2, -6 + bob, 1.3, 1.3, '#222');
        c.save();
        c.translate(5, 0 + bob);
        c.rotate(attacking ? 1.15 : -0.35);
        px(c, -0.8, -2, 1.6, 3.5, '#8c6239');
        px(c, -2, -2, 4, 1.2, '#b3f0ff');
        px(c, -0.7, -13, 1.4, 11, '#b3f0ff');
        px(c, -0.3, -14, 0.6, 11, '#fff');
        c.restore();
    }
    c.restore();
}

function drawMonsterPixel(c, x, y, facing, animPhase, isBoss, isHit) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    const s = isBoss ? 3.2 : 2.2;
    c.scale(facing * s, s);
    const bob = Math.sin(animPhase * 9) * 0.7;
    const bodyCol = isHit ? '#ff6666' : (isBoss ? '#3b1e54' : '#7a4924');
    const backCol = isHit ? '#ffaaaa' : (isBoss ? '#ffd700' : '#4a2b13');
    const snoutCol = isBoss ? '#ff69b4' : '#d98a82';

    const leg = Math.sin(animPhase * 12) * 1.1;
    px(c, -5, 4 + leg * 0.5, 2.2, 3, '#22150c');
    px(c, 2.5, 4 - leg * 0.5, 2.2, 3, '#22150c');
    px(c, -7, -3 + bob, 14, 8, bodyCol);
    px(c, -6, -5 + bob, 12, 3, bodyCol);
    px(c, -5, -6.5 + bob, 2, 2, backCol);
    px(c, -2, -7 + bob, 2.5, 2.5, backCol);
    px(c, 1.5, -6.5 + bob, 2, 2, backCol);
    px(c, 5, -1 + bob, 3.5, 4, snoutCol);
    px(c, 5.5, 1 + bob, 1.4, 3, '#fff');
    px(c, 7.8, 0.5 + bob, 1.3, 2.5, '#f0f0f0');
    px(c, 3, -3 + bob, 2, 1.5, isBoss ? '#ff0000' : '#fff');
    px(c, 4, -2.5 + bob, 1, 1, '#000');

    if (isBoss) {
        px(c, -3, -9.5 + bob, 6, 2.5, '#ffd700');
        px(c, -3, -11 + bob, 1.2, 1.5, '#ffd700');
        px(c, -0.6, -11.5 + bob, 1.2, 2, '#ff2400');
        px(c, 1.8, -11 + bob, 1.2, 1.5, '#ffd700');
    }
    c.restore();
}

// Vẽ cây Đào Hoa Nguyên pixel
function drawSakuraTree(c, x, y, s) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.fillRect(x - 18*s, y + 6*s, 36*s, 9*s);
    px(c, x - 5*s, y - 6*s, 10*s, 15*s, '#4d2f24');
    px(c, x - 1*s, y - 6*s, 3*s, 15*s, '#694235');
    px(c, x - 20*s, y - 24*s, 40*s, 19*s, '#c94f82');
    px(c, x - 16*s, y - 33*s, 32*s, 16*s, '#f078aa');
    px(c, x - 9*s, y - 38*s, 18*s, 10*s, '#ffb3d1');
}

function drawGreenTree(c, x, y, s) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.fillRect(x - 18*s, y + 6*s, 36*s, 9*s);
    px(c, x - 5*s, y - 6*s, 10*s, 15*s, '#5c3c24');
    px(c, x - 20*s, y - 24*s, 40*s, 19*s, '#1e4d1e');
    px(c, x - 16*s, y - 33*s, 32*s, 16*s, '#2b6b2b');
    px(c, x - 9*s, y - 38*s, 18*s, 10*s, '#3e8e3e');
}
