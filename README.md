# Võ Lâm Truyền Kỳ — Pixel GitHub Edition v2

Bản v2 đã fix lỗi mất nút ở màn hình dọc và lỗi lệch camera / mất nhân vật khi xoay ngang hoặc bật Fullscreen.

## Điểm mới v2
- `css/style.css`: Dùng `position: fixed; inset: 0;` và tăng `bottom` + `safe-area-inset-bottom` để nút không bị cắt bởi thanh điều hướng Android/iOS.
- `js/game.js`: Đồng bộ `resizeCanvas()` với `getBoundingClientRect()`, cập nhật lại `cam` ngay khi đổi hướng / fullscreen, và bỏ tự động khóa xoay `orientation.lock('landscape')` để tránh giật khung.
