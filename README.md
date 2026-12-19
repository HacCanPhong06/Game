# Võ Lâm Truyền Kỳ — Pixel GitHub Edition

Cấu trúc dự án tách gọn để dễ đẩy lên **GitHub Pages** và thay thế sprite/tileset sau này.

## Cấu trúc thư mục
- `index.html` — Giao diện chính (Full viewport, Joystick, Minimap, 3 nút kỹ năng tròn, Fullscreen)
- `css/style.css` — Giao diện responsive tối ưu màn hình ngang & dọc trên điện thoại
- `js/assets.js` — Bộ vẽ Pixel Sprite (Thiếu Lâm, Võ Đang, Nga Mi, Heo Rừng, Boss, Đào Hoa Nguyên)
- `js/map.js` — Bản đồ lớn **Đào Hoa Nguyên** (1600x1100) có suối nước động, cầu gỗ, hoa anh đào rơi
- `js/game.js` — Engine game (camera theo nhân vật, joystick ảo, combat, minimap)
- `assets/sprites/`, `assets/tiles/`, `assets/ui/` — Thư mục để bồ bỏ thêm file `.png` pixel riêng nếu muốn

## Cách đưa lên GitHub Pages
1. Tạo repo mới trên GitHub và upload toàn bộ file trong zip này lên nhánh `main`.
2. Vào **Settings → Pages → Branch: `main` / `/root` → Save**.
3. Mở link `https://<ten-tai-khoan>.github.io/<ten-repo>/` trên Chrome điện thoại — có thể bấm **⛶ Full** hoặc **Thêm vào màn hình chính** để chơi toàn màn hình.
