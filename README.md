# Tu Tiên · Chân Kinh 200

Một trò chơi RPG thế giới mở chạy trên browser, lấy cảm hứng từ các hiệu ứng pixel mã nguồn mở của [pixelfx](https://github.com/patch-gg/pixelfx/tree/main).

## Chạy trò chơi

```bash
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal. Để tạo bản production:

```bash
npm run build
npm run preview
```

## Điều khiển

| Phím | Chức năng |
| --- | --- |
| `WASD` / phím mũi tên | Di chuyển trong thế giới mở |
| Chuột trái / `Space` | Tấn công theo hướng chuột |
| `Q`, `E`, `R` | Ba kỹ năng theo lớp nhân vật |
| `1`, `2`, `3`, `4` | Sử dụng linh đan tương ứng |
| `F` | Thu hái thảo dược, dùng luyện đan lô hoặc trò chuyện |
| `I` | Kho trang bị và nhân vật |
| `K` | Huyền công và kỹ năng |
| `C` | Đan phương |
| `M` | Bản đồ và di chuyển nhanh |
| `Esc` | Tạm dừng / đóng bảng |

Tiến trình được tự lưu vào `localStorage` sau mỗi 15 giây và khi tải lại trang.

## Nội dung

- Bốn lớp: **Kiếm Tu**, **Tà Tu**, **Thể Tu**, **Đan Đạo**, mỗi lớp có ba kỹ năng mở khóa theo cấp.
- Cấp độ tối đa **200**, nhiều cảnh giới tu tiên và đường cong kinh nghiệm riêng.
- Bốn vùng liên thông: Thanh Vân Sơn Môn, Linh Khí Cốc, U Minh Đầm và Thiên Địa Phong.
- Linh thú thường, quỷ ảnh, thạch cốt giáp và ba boss vùng với dấu hiệu tấn công.
- Trang bị vũ khí, giáp, phù và nhẫn; năm phẩm cấp từ Phàm đến Thiên, cấp 1–200.
- Nguyên liệu thu hái, năm công thức đan dược và các hiệu ứng tăng cường.
- Nhiệm vụ đạo lộ, phần thưởng, khám phá vùng, bản đồ mini và di chuyển nhanh.

## Pixelfx attribution

Các tệp hiệu ứng và core trong `src/vendor/pixelfx/` được lấy từ nhánh `main` của
[patch-gg/pixelfx](https://github.com/patch-gg/pixelfx/tree/main) tại commit `5294518ce7c72e48b6100a744596e0acf57f2826`, bao gồm:

- `melee/sword-slash`
- `fire/fireball` và `fire/campfire`
- `ice/ice-crystal`
- `nature/healing-bloom`
- `pickups/crystal-shard`
- `arcane/magic-circle-cast`
- `shadow/shadow-flames` và `shadow/shadow-tendrils`

Pixelfx được phân phối theo giấy phép MIT. Giấy phép gốc và thông báo bản quyền được giữ tại
`src/vendor/pixelfx/LICENSE`. Các hiệu ứng gốc cũng tham chiếu tài nguyên Sprite Fusion theo giấy phép MIT của Hugo Duprez.

## Nguồn nghệ thuật CC0

- [JaiGod/rpg-pixel-pack](https://github.com/JaiGod/rpg-pixel-pack) tại commit `7f7c682f49da4a40d7dd4805a27051b76d002950`: sprite sheet cho NPC, linh thú, boss, icon trang bị và cảnh quan. Bộ ảnh/animation được ghi là CC0 1.0; mã nguồn là MIT.
- [psy88620/game-assets](https://github.com/psy88620/game-assets) tại commit `4741995032e62412ed0aff41a9f7d6949e6c77cf`: icon bình đan dược, nhẫn, bùa và giáp bổ sung, phát hành CC0 1.0.
- [spriteai-org/free-cc0-pixel-game-kits](https://github.com/spriteai-org/free-cc0-pixel-game-kits) tại commit `6f454fca9efc6787d0edaee8dcd6ae4bef07836c`: bộ nhân vật CC0 1.0 được duyệt cho bốn lớp — Kestrel (Kiếm Tu), Candy Cane Elf recolor tím (Tà Tu), Gingerbread Soldier (Thể Tu) và Poppy Farmer (Đan Đạo). Metadata Aseprite gốc được giữ cạnh sprite để kiểm tra animation và crop chân dung.

Các tệp đã dùng được lưu trong `src/assets/`; giấy phép gốc nằm trong `src/assets/licenses/`. SpriteAI giữ pixel gốc khi render để không làm mờ đường nét; pixelfx vẫn phụ trách hiệu ứng. Renderer có fallback đồ họa để game vẫn hiển thị trong khi ảnh đang tải.
