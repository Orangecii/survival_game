# Đảo sinh tồn 2D · V0.5.1

Game sinh tồn trên đảo viết bằng TypeScript và Canvas 2D. V0.5.1 tổ chức mã theo từng tính năng và giữ luật chơi của V0.5.

## Chạy trên máy

Dùng Node.js 24 LTS theo [`.nvmrc`](.nvmrc). Nếu dùng nvm, chạy `nvm install` trong thư mục dự án. Sau khi tải mã nguồn lần đầu, chạy hai lệnh sau.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in trong Terminal, thường là [http://localhost:5173](http://localhost:5173). Khi chỉnh sửa mã, Vite tự cập nhật trang. Dùng `npm install` khi thêm hoặc thay đổi gói phụ thuộc.

**Chơi ngoại tuyến** bằng cách chạy `npm run build` rồi mở `dist/index.html` trong Chrome. Bạn có thể chép riêng tệp này sang máy khác. Sau mỗi lần sửa mã, chạy lại lệnh build để cập nhật bản ngoại tuyến. Tệp `index.html` ở thư mục gốc là đầu vào của Vite và cần máy chủ phát triển để nạp TypeScript.

## Điều khiển

Dùng **WASD** hoặc **phím mũi tên** để di chuyển, giữ **Shift** để chạy. Nhấn **E** hoặc **Space** để tương tác với mục tiêu đang được gợi ý, **Q** để ăn quả và **R** để chơi lại sau khi chết.

## Chiến đấu và săn thú

Bắt đầu bằng cách chặt hết một cây để lấy 3 gỗ rồi nhặt đá cạnh trại. Nhấn **C** để chế giáo, chọn một phím số từ **1** đến **9** để trang bị rồi nhấn **Esc**.

| Điều khiển     | Tác dụng                                                                           |
| -------------- | ---------------------------------------------------------------------------------- |
| **J**          | Đánh hoặc bắn về phía con vật gần nhất trong tầm, nếu không bị vật cản chắn        |
| **Chuột trái** | Tấn công theo hướng nhấp trên bản đồ                                               |
| **K**          | Né theo hướng di chuyển hoặc hướng đang nhìn. Tốn 6 năng lượng và hồi sau 1,5 giây |
| **E**          | Đứng gần túi đồ rơi để nhặt thịt và da. Cầm thịt sống cạnh lửa đang cháy để nướng  |
| **F**          | Ăn thịt nướng đang cầm để hồi tối đa 50 điểm no                                    |

Góc trên bên trái hiển thị vũ khí, số tên khi cầm cung, độ bền giáp và thời gian hồi đòn. Khi thấy **dấu chấm than và vòng cam**, hãy ra khỏi vòng, né hoặc đánh trúng con vật để ngắt đòn.

- **Thỏ** chạy khi bạn đến gần. **Lợn rừng** đuổi theo nếu bạn tới quá gần hoặc gây sát thương.
- **Sói** xuất hiện vào ban đêm, tránh vùng lửa và biến mất lúc bình minh. Sói mới tăng máu, sát thương và tốc độ theo ngày sinh tồn, đến ngày 8 thì dừng tăng.
- Tay không gây 9 sát thương, rìu 17, giáo 26, cung 32. Đòn đánh tốn năng lượng. Vũ khí cận chiến chỉ mòn khi đánh trúng. Mỗi phát bắn tốn một mũi tên và một điểm độ bền của cung.
- Nếu túi đầy, đồ rơi vẫn nằm trên đất để bạn quay lại. Giáp da tự có tác dụng khi nằm trong túi, không cần cầm trên tay.

## Túi đồ và chế tạo

Nhấn **I** để mở túi hoặc **C** để xem công thức. Game tạm dừng khi mở bảng. Nhấn **Esc** để quay lại.

- Túi có 18 ô. Chín ô đầu nằm trên thanh nhanh. Kéo thả trong túi để đổi chỗ hoặc gộp các chồng đồ cùng loại. Bạn cũng có thể chọn món rồi nhấn **1–9** để đưa vào ô tương ứng.
- Khi đi trên đảo, nhấn **1–9** hoặc bấm vào thanh nhanh để cầm một món. Nhấn **E** cạnh cây, đá, bụi quả, nước hoặc lửa để tương tác. Nhấn **F** để dùng quả hoặc băng đang cầm. **Q** ăn quả từ bất kỳ ô nào.
- Đốn hết cây cho 3 gỗ và 1 sợi cây. Hái bụi quả cho 2 quả và 1 thảo dược. Nhặt đá bằng tay cho 2 đá. Có một tảng đá cách trại một ô về bên phải và hai ô về phía dưới.
- Với mỗi nguyên liệu, số trước dấu gạch chéo là lượng đang có, số sau là lượng cần dùng. Nếu thiếu chỗ, đồ trong túi và tài nguyên ngoài đảo được giữ nguyên. Nút **Bỏ 1** xóa một vật phẩm khỏi túi.

| Công thức       | Nguyên liệu           | Công dụng                                               |
| --------------- | --------------------- | ------------------------------------------------------- |
| Rìu đá          | 2 gỗ, 2 đá            | Đốn hết cây trong một nhát                              |
| Cuốc đá         | 3 gỗ, 2 đá            | Khai thác 4 đá và 1 than mỗi lần                        |
| Giáo đá         | 3 gỗ, 1 đá            | Đánh xa 64 px, 24 lần trúng                             |
| Cung            | 3 gỗ, 2 dây thừng     | Bắn xa 360 px, 32 phát                                  |
| 5 mũi tên       | 1 gỗ, 1 đá            | Cung tự lấy tên từ các ô trong túi                      |
| Giáp da         | 3 da thú, 1 dây thừng | Giảm 40% sát thương từ thú trong 16 đòn, không cộng dồn |
| Đuốc            | 1 gỗ, 1 than          | Tăng gấp đôi bán kính chiếu sáng khi cầm                |
| Băng cứu thương | 3 thảo dược           | Hồi tối đa 30 máu                                       |
| Dây thừng       | 2 sợi cây             | Dùng để nâng cấp túi                                    |
| Túi mở rộng     | 2 dây thừng, 2 gỗ     | Tăng lên 24 ô, một lần mỗi ván                          |

Rìu và cuốc có độ bền 12 lần sử dụng. Rìu dùng chung độ bền cho chặt cây và chiến đấu. Khi chơi lại, bạn bắt đầu với túi cơ bản và một quả mọng.

## Khám phá đảo

Mỗi ván mới tạo một đảo **128 × 128 ô**. Camera bám theo nhân vật trong khung nhìn 800 × 576 px và dừng ở biên bản đồ. Trại nằm gần tâm đảo. Đi về phía trái từ điểm xuất phát để tìm hồ nước.

Nhấn **M** để ẩn hoặc hiện bản đồ nhỏ. Chấm trắng đánh dấu người chơi, hình thoi cam đánh dấu trại kể cả khi lửa tắt. Khung trắng cho biết phần đảo đang nhìn thấy.

**Chơi lại cùng một đảo** bằng cách thêm mã hiện dưới khung chơi vào cuối địa chỉ, chẳng hạn `index.html?seed=1234`. Mã hợp lệ là số nguyên từ 0 đến 4294967295. Với địa chỉ này, phím **R** sau khi chết sẽ tạo lại địa hình và tài nguyên ban đầu. Vị trí sói vẫn ngẫu nhiên. Bỏ phần `?seed=1234` để mỗi ván tạo đảo mới.

## Kiến trúc V0.5.1

[`src/main.ts`](src/main.ts) kết nối các ES Module, tạo ván, gắn điều khiển và bắt đầu vòng lặp. Hạ tầng chung nằm ở cấp `src/`. Mỗi tính năng có thư mục riêng trong `src/features/`, với phần hiển thị trong `ui/` của tính năng đó.

| Đường dẫn                                            | Trách nhiệm                                                                                                                                     |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/core/`](src/core/)                             | `Game` giữ trạng thái một ván. `GameLoop` quản lý khung hình. `InputManager` đọc bàn phím. `EventBus` chuyển thông báo khi trạng thái thay đổi. |
| [`src/config/`](src/config/)                         | Các thông số của trò chơi, bản đồ, khung nhìn, chiến đấu và túi đồ                                                                              |
| [`src/data/`](src/data/)                             | Khai báo vật phẩm, nguyên liệu và kết quả chế tạo, vũ khí, chỉ số và đồ rơi của thú                                                             |
| [`src/features/player/`](src/features/player/)       | Nhân vật, xử lý di chuyển và vẽ nhân vật                                                                                                        |
| [`src/features/survival/`](src/features/survival/)   | Tiêu hao chỉ số, tương tác, thu thập và sử dụng đồ                                                                                              |
| [`src/features/inventory/`](src/features/inventory/) | Xếp chồng, đổi ô, độ bền, thanh nhanh và cửa sổ túi                                                                                             |
| [`src/features/crafting/`](src/features/crafting/)   | Kiểm tra nguyên liệu, chỗ trống, nâng cấp túi và hiển thị công thức                                                                             |
| [`src/features/combat/`](src/features/combat/)       | Chọn mục tiêu, sát thương, đường bay của tên, né và hiệu ứng                                                                                    |
| [`src/features/enemies/`](src/features/enemies/)     | Tạo thú, điều khiển hành vi, di chuyển và vẽ thú                                                                                                |
| [`src/world/`](src/world/)                           | Sinh đảo theo mã, va chạm, tài nguyên, lửa và tìm đường bằng A*                                                                                 |
| [`src/rendering/`](src/rendering/)                   | Camera, nền, cây, ánh sáng và thứ tự vẽ trên Canvas                                                                                             |
| [`src/ui/`](src/ui/)                                 | Thanh trạng thái, bản đồ nhỏ, màn hình kết thúc, tiện ích DOM và CSS chung                                                                      |
| [`src/utils/`](src/utils/)                           | Tọa độ, nội suy và số ngẫu nhiên theo mã đảo                                                                                                    |

Để sửa cách **gộp vật phẩm trong túi**, xem [Inventory.ts](src/features/inventory/Inventory.ts). Số món mỗi chồng nằm trong [items.ts](src/data/items.ts). Bố cục từng ô nằm trong [InventoryUI.ts](src/features/inventory/ui/InventoryUI.ts) và [inventory.css](src/features/inventory/ui/inventory.css). Khi thay đổi luật chơi, thêm kiểm thử tương ứng vào `tests/`.

### Luồng cập nhật

Mỗi khung hình, `Game.update()` nhận thời gian và hướng di chuyển, cập nhật nhân vật, chỉ số sinh tồn, thế giới, chiến đấu và thú. Sau đó `Renderer` vẽ khung hình và `HUD` cập nhật các thanh chỉ số. Khi mở túi, vòng lặp tạm dừng mô phỏng. Thanh nhanh nhận thông báo từ `Inventory.changed` và `Game.ended`. Khi chơi lại, giao diện ngừng theo dõi ván cũ rồi đăng ký với ván mới.

Luật chơi chạy độc lập với trình duyệt. ESLint kiểm tra các phụ thuộc từ phần mô phỏng vào UI hoặc Canvas. Mã giao diện đọc trạng thái và gọi hành động của các hệ thống. Chỉ đăng ký vòng lặp và bộ xử lý bàn phím một lần.

Vị trí nhân vật, vật cản, lửa và sói đều tính theo tọa độ thế giới. Khi vẽ, camera dịch cảnh theo vị trí người chơi và chỉ duyệt các ô trong khung nhìn cùng một ô viền. Ngoài tầm nhìn, cây và bụi đã thu hoạch vẫn được cập nhật cho tới khi mọc lại.

Thời gian mọc lại của cây, bụi quả và thời gian chờ của các hành động tính bằng giây thực. Đồng hồ, nhiên liệu và mức tiêu hao chỉ số tính theo giờ trong game. Mặc định một giờ trong game bằng bốn giây thực.

## Kiểm tra và đóng gói

| Lệnh                   | Tác dụng                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| `npm test`             | Chạy Vitest một lần cho [kiểm thử đơn vị](tests/unit/) và [kiểm thử tích hợp](tests/integration/) |
| `npm run test:watch`   | Tự chạy lại kiểm thử khi sửa mã                                                                   |
| `npm run lint`         | Kiểm tra mã và quy tắc phụ thuộc bằng ESLint                                                      |
| `npm run format`       | Định dạng bằng Prettier                                                                           |
| `npm run format:check` | Kiểm tra định dạng                                                                                |
| `npm run typecheck`    | Kiểm tra kiểu TypeScript ở chế độ strict                                                          |
| `npm run build`        | Kiểm tra kiểu và đóng gói JavaScript, CSS vào `dist/index.html`                                   |
| `npm run preview`      | Chạy máy chủ để xem bản đã đóng gói                                                               |
| `npm run check`        | Chạy lint, kiểm tra định dạng, kiểm thử và build như trên CI                                      |

[GitHub Actions](.github/workflows/ci.yml) chạy `npm ci` và `npm run check` mỗi khi có push hoặc pull request. Sau khi thành công, có thể tải `dao-sinh-ton-offline` từ phần Artifacts của lần chạy và giải nén để chơi. Thư mục `dist/` được tạo tự động và nằm trong `.gitignore`.

## Hai phiên bản theo lượt

- Mở [classic.html](classic.html) để chơi trên trình duyệt.
- Chạy `python3 game.py` để chơi trong Terminal.

Hai bản này có mã nguồn riêng, độc lập với bản 2D trong `src/`.
