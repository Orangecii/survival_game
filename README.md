# Đảo sinh tồn 2D

Mở trực tiếp [index.html](index.html) bằng trình duyệt hiện đại để chơi. Khi sao chép game, giữ hai thư mục `css/` và `js/` cạnh `index.html`. Bản 2D chạy ngoại tuyến, không cần cài thư viện hay khởi động máy chủ.

Dùng **WASD** hoặc **phím mũi tên** để di chuyển, giữ **Shift** để chạy. Nhấn **E** hoặc **Space** để tương tác với mục tiêu đang được gợi ý, **Q** để ăn quả và **R** để chơi lại sau khi chết.

## Túi đồ và chế tạo

Nhấn **I** để mở túi hoặc **C** để xem công thức. Game tạm dừng khi mở bảng. Nhấn **Esc** để quay lại.

- Túi có 18 ô. Chín ô đầu nằm trên thanh nhanh. Kéo thả trong túi để đổi chỗ hoặc gộp các chồng đồ cùng loại. Bạn cũng có thể chọn món rồi nhấn **1–9** để đưa vào ô tương ứng.
- Khi đi trên đảo, nhấn **1–9** hoặc bấm vào thanh nhanh để cầm một món. Nhấn **E** cạnh cây, đá, bụi quả, nước hoặc lửa để tương tác. Nhấn **F** để dùng quả hoặc băng đang cầm. **Q** ăn quả từ bất kỳ ô nào.
- Đốn hết cây cho 3 gỗ và 1 sợi cây. Hái bụi quả cho 2 quả và 1 thảo dược. Nhặt đá bằng tay cho 2 đá. Có một tảng đá cách trại một ô về bên phải và hai ô về phía dưới.
- Với mỗi nguyên liệu, số trước dấu gạch chéo là lượng đang có, số sau là lượng cần dùng. Nếu thiếu chỗ, đồ trong túi và tài nguyên ngoài đảo được giữ nguyên. Nút **Bỏ 1** xóa một vật phẩm khỏi túi.

| Công thức | Nguyên liệu | Công dụng |
| --- | --- | --- |
| Rìu đá | 2 gỗ, 2 đá | Đốn hết cây trong một nhát |
| Cuốc đá | 3 gỗ, 2 đá | Khai thác 4 đá và 1 than mỗi lần |
| Đuốc | 1 gỗ, 1 than | Tăng gấp đôi bán kính chiếu sáng khi cầm |
| Băng cứu thương | 3 thảo dược | Hồi tối đa 30 máu |
| Dây thừng | 2 sợi cây | Dùng để nâng cấp túi |
| Túi mở rộng | 2 dây thừng, 2 gỗ | Tăng lên 24 ô, một lần mỗi ván |

Rìu và cuốc có độ bền 12 lần sử dụng. Chỉ lần thu hoạch thành công bằng đúng dụng cụ mới tiêu hao độ bền. Khi chơi lại, bạn bắt đầu với túi cơ bản và một quả mọng.

## Khám phá đảo

Mỗi ván mới tạo một đảo **128 × 128 ô**. Camera bám theo nhân vật trong khung nhìn 800 × 576 px và dừng ở biên bản đồ. Trại nằm gần tâm đảo. Đi về phía trái từ điểm xuất phát để tìm hồ nước.

Nhấn **M** để ẩn hoặc hiện bản đồ nhỏ. Chấm trắng đánh dấu người chơi, hình thoi cam đánh dấu trại kể cả khi lửa tắt. Khung trắng cho biết phần đảo đang nhìn thấy.

**Chơi lại cùng một đảo** bằng cách thêm mã hiện dưới khung chơi vào cuối địa chỉ, chẳng hạn `index.html?seed=1234`. Mã hợp lệ là số nguyên từ 0 đến 4294967295. Với địa chỉ này, phím **R** sau khi chết sẽ tạo lại địa hình và tài nguyên ban đầu. Vị trí sói vẫn ngẫu nhiên. Bỏ phần `?seed=1234` để mỗi ván tạo đảo mới.

## Các tệp của bản 2D

| Tệp | Phần phụ trách |
| --- | --- |
| [index.html](index.html) | Khung trang, Canvas, hướng dẫn và thứ tự nạp script |
| [css/style.css](css/style.css) | Bố cục, màu sắc, thanh chỉ số và màn hình kết thúc |
| [js/main.js](js/main.js) | Khởi động, vòng lặp khung hình và chơi lại |
| [js/config.js](js/config.js) | Kích thước bản đồ và khung nhìn, vị trí xuất phát, lửa trại và tốc độ thời gian |
| [js/game.js](js/game.js) | Trạng thái một ván, đồng hồ, thông báo và thứ tự cập nhật |
| [js/terrain.js](js/terrain.js) | Tạo đường bờ, hồ, bãi cát, rừng và tài nguyên theo mã đảo |
| [js/world.js](js/world.js) | Trạng thái bản đồ, va chạm, mọc lại và nhiên liệu |
| [js/camera.js](js/camera.js) | Bám theo nhân vật, giới hạn biên và xác định các ô cần vẽ |
| [js/landscape.js](js/landscape.js) | Vẽ nền tĩnh với màu cỏ, bờ cát và độ sâu của nước |
| [js/minimap.js](js/minimap.js) | Vẽ bản đồ nhỏ, khung nhìn và các dấu vị trí |
| [js/player.js](js/player.js) | Di chuyển và các chỉ số sinh tồn |
| [js/inventory.js](js/inventory.js) | Định nghĩa vật phẩm, xếp chồng, chuyển ô và độ bền |
| [js/crafting.js](js/crafting.js) | Công thức, kiểm tra nguyên liệu và nâng cấp túi |
| [js/inventory-ui.js](js/inventory-ui.js) | Thanh nhanh, cửa sổ túi và chế tạo |
| [js/item-icons.js](js/item-icons.js) | Biểu tượng SVG cho vật phẩm |
| [css/inventory.css](css/inventory.css) | Bố cục thanh nhanh và cửa sổ túi |
| [js/interactions.js](js/interactions.js) | Chọn mục tiêu, uống nước, hái và ăn quả, chặt cây, thêm củi |
| [js/enemies.js](js/enemies.js) | Sói xuất hiện, truy đuổi, tránh lửa và tấn công |
| [js/input.js](js/input.js) | Ánh xạ bàn phím sang di chuyển và hành động |
| [js/renderer.js](js/renderer.js) | Vẽ nền, nước, ánh sáng, sắp xếp đối tượng và hiển thị gợi ý |
| [js/sprites.js](js/sprites.js) | Hình vẽ nhân vật, sói, cây, bụi quả, đá và lửa |
| [js/ui.js](js/ui.js) | Cập nhật thanh chỉ số, đồng hồ, vật phẩm và màn hình kết thúc |

## Luồng cập nhật

Các script dùng `defer` để chạy theo thứ tự trong HTML sau khi trình duyệt đọc xong trang. Khi thêm tệp mới, đặt thẻ script trước tệp sử dụng nó và giữ `main.js` ở cuối.

Mỗi khung hình, `main.js` đọc hướng di chuyển, gọi `Game.update()`, vẽ Canvas rồi cập nhật giao diện. Khi chơi lại, `start()` tạo ván và nền mới. Vòng lặp và các hàm xử lý bàn phím chỉ được đăng ký một lần.

Vị trí nhân vật, vật cản, lửa và sói đều tính theo tọa độ thế giới. Khi vẽ, camera dịch cảnh theo vị trí người chơi và chỉ duyệt các ô trong khung nhìn cùng một ô viền. Ngoài tầm nhìn, cây và bụi đã thu hoạch vẫn được cập nhật cho tới khi mọc lại.

Thời gian mọc lại của cây, bụi quả và thời gian chờ của các hành động tính bằng giây thực. Đồng hồ, nhiên liệu và mức tiêu hao chỉ số tính theo giờ trong game. Mặc định một giờ trong game bằng bốn giây thực.

## Kiểm thử

Chạy `node --test tests/game.test.cjs` từ thư mục dự án với Node.js 18 trở lên để kiểm tra luật chơi. Bộ kiểm thử dùng thư viện có sẵn của Node.js và chạy độc lập với trình duyệt.

## Hai phiên bản theo lượt

- Mở [classic.html](classic.html) để chơi trên trình duyệt.
- Chạy `python3 game.py` để chơi trong Terminal.

Hai bản này có mã nguồn riêng. Các thay đổi trong `js/` và `css/` chỉ áp dụng cho bản 2D.
