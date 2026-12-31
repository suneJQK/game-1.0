# Duyệt tài nguyên nhân vật

Bảng `character-options.png` là bản so sánh ban đầu. Bảng `spriteai-class-mapping.png` ghi lại ánh xạ đã được người dùng duyệt và đã tích hợp vào game.

## Quyết định đã duyệt

- **Kiếm Tu**: Kestrel the Adventurer.
- **Tà Tu**: Candy Cane Elf, recolor tông tím.
- **Thể Tu**: Gingerbread Soldier.
- **Đan Đạo**: Poppy the Farmer.

Nguồn là [SpriteAI free-cc0-pixel-game-kits](https://github.com/spriteai-org/free-cc0-pixel-game-kits), giấy phép CC0 1.0. Ảnh chân dung được cắt từ đúng khung nguồn; Candy dùng khung `idle_e` đầu tiên, không dùng khung đi bộ. Metadata Aseprite gốc được giữ trong `src/assets/characters/spriteai/metadata/` để kiểm tra tọa độ animation và portrait.

Hiệu ứng hiện dùng PNG cục bộ; thay nhân vật không làm thay đổi ánh xạ bốn lớp đã duyệt. Gameplay, cấp độ tối đa 200 và hệ thống trang bị/đan dược không thay đổi.

## Phương án đã tải trước khi chọn

1. **Giữ sprite hiện tại**: JaiGod `rpg-pixel-pack`, art CC0; source code MIT.
   https://github.com/JaiGod/rpg-pixel-pack
2. **psy88620 `game-assets`**: CC0-1.0; 27 nhân vật/quái 32×32, có 4 hướng đi, combat và portraits 64×64.
   https://github.com/psy88620/game-assets
3. **SpriteAI `free-cc0-pixel-game-kits`**: CC0-1.0; đã chọn bốn mẫu từ Emberforge, Christmas Village và Honeybell Seaside Farm.
   https://github.com/spriteai-org/free-cc0-pixel-game-kits
4. **Liberated Pixel Cup generator**: 64×64 modular; license của từng artwork có thể là CC0, CC-BY, CC-BY-SA, OGA-BY hoặc GPL. Chưa dùng vì cần kiểm tra credits/license của từng layer.
   https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator
