# Tu Tiên · Chân Kinh 200

Một trò chơi RPG thế giới mở chạy trên browser, dùng bộ tài nguyên pixel CC0 đã được ghép vào dự án (nhân vật, atlas địa hình, NPC, props, icon UI, nguyên liệu và hiệu ứng).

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
| `T` | Bật/tắt tự động đánh, tự chọn mục tiêu và dùng kỹ năng |
| `1`, `2`, `3`, `4` | Sử dụng linh đan tương ứng |
| `F` | Thu hái thảo dược, dùng luyện đan lô hoặc trò chuyện |
| `I` | Kho trang bị và nhân vật |
| `K` | Huyền công và kỹ năng |
| `C` | Đan phương |
| `M` | Bản đồ và di chuyển nhanh |
| `J` | Nhật ký kịch bản và kho tri thức |
| `Esc` | Tạm dừng / đóng bảng |

Tiến trình được tự lưu vào `localStorage` sau mỗi 15 giây và khi tải lại trang.

## Nội dung

- [Kịch bản đầy đủ “Hồi Sinh Linh Mạch”](STORY.md): bốn hồi, đối thoại NPC, codex và hai kết thúc có lựa chọn.
- Bốn lớp: **Kiếm Tu**, **Tà Tu**, **Thể Tu**, **Đan Đạo**, mỗi lớp có ba kỹ năng mở khóa theo cấp.
- Hệ thống kỹ năng bậc **I–V**: mỗi cấp nhận một điểm, nâng bậc để tăng sức mạnh, giảm hồi chiêu và tiết kiệm linh lực; điểm và bậc được lưu cùng tiến trình.
- Chế độ **Tự động đánh** với nút trên HUD hoặc phím `T`, tự di chuyển đến mục tiêu gần nhất và sử dụng kỹ năng khi đủ điều kiện.
- Đồ họa được nâng cấp với atlas địa hình bốn vùng, props/NPC từ RPG Pixel Pack, ánh sáng vùng, hào quang boss, bụi và lá bay; sprite bốn lớp nhân vật được thu nhỏ về 50% để gọn hơn trong thế giới mở.
- Cấp độ tối đa **200**, nhiều cảnh giới tu tiên và đường cong kinh nghiệm riêng.
- Bốn vùng liên thông: Thanh Vân Sơn Môn, Linh Khí Cốc, U Minh Đầm và Thiên Địa Phong.
- Linh thú thường, quỷ ảnh, thạch cốt giáp và ba boss vùng với dấu hiệu tấn công.
- Trang bị vũ khí, giáp, phù và nhẫn; năm phẩm cấp từ Phàm đến Thiên, cấp 1–200.
- Nguyên liệu thu hái, năm công thức đan dược và các hiệu ứng tăng cường.
- Nhiệm vụ đạo lộ, phần thưởng, khám phá vùng, bản đồ mini và di chuyển nhanh.

## Nguồn nghệ thuật CC0

- [JaiGod/rpg-pixel-pack](https://github.com/JaiGod/rpg-pixel-pack) tại commit `7f7c682f49da4a40d7dd4805a27051b76d002950`: sprite sheet cho NPC, linh thú, boss, icon trang bị và cảnh quan. Bộ ảnh/animation được ghi là CC0 1.0; mã nguồn là MIT.
- [psy88620/game-assets](https://github.com/psy88620/game-assets) tại commit `4741995032e62412ed0aff41a9f7d6949e6c77cf`: icon bình đan dược, nhẫn, bùa và giáp bổ sung, phát hành CC0 1.0.
- [spriteai-org/free-cc0-pixel-game-kits](https://github.com/spriteai-org/free-cc0-pixel-game-kits) tại commit `6f454fca9efc6787d0edaee8dcd6ae4bef07836c`: bộ nhân vật CC0 1.0 được duyệt cho bốn lớp — Kestrel (Kiếm Tu), Candy Cane Elf recolor tím (Tà Tu), Gingerbread Soldier (Thể Tu) và Poppy Farmer (Đan Đạo). Metadata Aseprite gốc được giữ cạnh sprite để kiểm tra animation và crop chân dung.

Các tệp đã dùng được lưu trong `src/assets/`; giấy phép và danh sách nguồn chi tiết nằm trong `src/assets/licenses/` (tổng hợp tại `EXTERNAL-SOURCES.md`, manifest RPG Pixel Pack tại `JaiGod-rpg-pixel-pack-SOURCES.md`). Ngoài sprite lớp, game dùng bốn atlas `village`/`forest`/`swamp`/`snow`, NPC/props/công trình từ RPG Pixel Pack, icon UI và nguyên liệu từ RPG Icon Mega-Pack/Kenney Game Icons, và hiệu ứng từ RPG Pixel Pack/Kenney Particle Pack. SpriteAI giữ pixel gốc khi render để không làm mờ đường nét; hiệu ứng là ảnh PNG cục bộ, không dùng pixelfx hay vẽ hình bằng canvas. Renderer chờ ảnh tải xong thay vì vẽ hình thay thế.
