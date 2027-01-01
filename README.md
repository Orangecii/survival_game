# Đảo sinh tồn 2D · V1.0.0

Game sinh tồn trên đảo được viết bằng TypeScript và Canvas 2D. Mục tiêu của V1.0 là tự nuôi sống mình, khám phá hang và phát tín hiệu cứu hộ. Chọn **Chơi mới** để bắt đầu. Nhấn **N** để xem hành trình, **H** để tra sổ tay và **Esc** để lưu game.

## Hành trình cứu hộ

Có bảy nhiệm vụ. Game ghi nhận cả những nhiệm vụ bạn làm sớm. Mục tiêu tiếp theo hiện ở góc dưới bên trái.

1. **Gom 3 gỗ** bằng cách đứng cạnh một cây và nhấn **E** ba lần.
2. **Chế cuốc đá** từ 3 gỗ và 2 đá trong bảng **C**. Mang cuốc đi đào thêm đá để lấy than.
3. **Thu hoạch ngô** bằng cách dựng luống với **B → 6**, dùng **E** để gieo một quả mọng rồi tưới hoặc đợi mưa.
4. **Lấy trứng gà** bằng cách dựng chuồng với **B → 7**. Dùng **E** cho gà ăn một bắp ngô rồi đợi 6 giờ trong game.
5. **Vào hang tinh thể** qua cửa hang phía đông, đánh dấu bằng hình thoi xanh ngọc. Nhấn **E** ở cửa để đổi khu vực. Lối ra nằm ở phía tây hang.
6. **Hạ Hộ vệ đá** ở buồng phía đông. Nên uống nước, ăn và hồi sức ở trại trước khi đi. Mang cuốc đá để đào sắt, than để rèn kiếm và một cây đuốc để soi đường.
7. **Phát tín hiệu cứu hộ** bằng cách chế đèn hiệu, nhóm lại lửa trại ban đầu nếu cần, cầm đèn và nhấn **E** bên lửa. Sau màn kết thúc bạn có thể tiếp tục sống trên đảo.

Tám thành tựu trong mục **Hành trình** được giữ giữa các ván. Tiến độ bảy nhiệm vụ gắn với từng bản lưu.

## Chạy trên máy

Dùng Node.js 24 LTS theo [`.nvmrc`](.nvmrc). Nếu dùng nvm, chạy `nvm install` trong thư mục dự án. Sau khi tải mã nguồn lần đầu, chạy hai lệnh sau.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in trong Terminal, thường là [http://localhost:5173](http://localhost:5173). Khi chỉnh sửa mã, Vite tự cập nhật trang. Dùng `npm install` khi thêm hoặc thay đổi gói phụ thuộc.

**Chơi ngoại tuyến** bằng cách chạy `npm run build` rồi mở `dist/index.html` trong Chrome. Bạn có thể chép riêng tệp này sang máy khác. Sau mỗi lần sửa mã, chạy lại lệnh build để cập nhật bản ngoại tuyến. Tệp `index.html` ở thư mục gốc là đầu vào của Vite và cần máy chủ phát triển để nạp TypeScript.

## Lưu game và cài đặt

- **Tiếp tục** mở bản lưu gần nhất. **Tải game** cho phép chọn một trong ba ô thủ công hoặc ô tự động. Nếu chưa có bản lưu, bạn có thể chọn **Chơi mới** hoặc nhập một tệp.
- Trong game, nhấn **Esc** hoặc bấm nút tạm dừng, chọn **Lưu và tải game** rồi chọn ô. Game yêu cầu xác nhận trước khi ghi đè ô thủ công. Nếu đang mở bảng hoặc xây, **Esc** thoát thao tác đó trước.
- **Tự động lưu** ghi vào ô riêng sau mỗi 30 giây chơi, khi ẩn trang và khi về menu chính. Nếu nhân vật chết, bản lưu còn sống trước đó vẫn được giữ. Khi game tạm dừng, đồng hồ, mùa vụ và chiến đấu đều dừng.
- **Xuất** tải bản lưu của ô đã chọn dưới dạng JSON. **Xuất ván này** lấy ngay trạng thái đang chơi. Ở máy khác, mở **Tải game → Nhập tệp**, chọn tệp, xác nhận rồi lưu lại vào ô thủ công. Hãy xuất trước khi xóa dữ liệu trình duyệt hoặc chuyển giữa bản Vite và bản ngoại tuyến.
- Trò chơi lưu trên trình duyệt, không đồng bộ qua tài khoản. Khi trình duyệt chặn lưu trữ, bạn vẫn có thể chuyển tiến độ bằng tệp. Trong **Cài đặt** có thể bật hoặc tắt tự lưu, bản đồ nhỏ, mục tiêu và hiệu ứng thời tiết. Tắt hiệu ứng chỉ thay đổi hình ảnh.
- Bản lưu chứa mã đảo, nhân vật, ngày giờ, túi và độ bền, công trình, rương, nhiên liệu, mùa vụ, tài nguyên, sinh vật, chiến lợi phẩm, trạng thái chiến đấu, hang, nhiệm vụ, sổ tay và thành tựu. Thời tiết được tính từ mã đảo và giờ trong game.

## Sổ tay sinh tồn

Nhấn **H** hoặc bấm **Sổ tay** cạnh đồng hồ. Game tạm dừng trong lúc đọc. Chọn một trong 11 mục bằng chuột hoặc dùng phím mũi tên khi đang chọn mục. Hai nút ở góc dưới bên phải cũng cho phép lật trang. Nhấn **H**, **Esc** hoặc nút **✕** để quay lại. Lần mở tiếp theo, sổ nhớ mục vừa xem.

Các mục **Điều khiển**, **Sinh tồn**, **Túi đồ**, **Chế tạo** và **Chiến đấu** luôn mở để bạn tra cứu. Chấm xanh trên sổ và bên cạnh tên mục báo có khám phá mới.

- **Vật phẩm** ghi nhận 24 loại đồ khi bạn có chúng trong túi, kể cả đồ tự chế tạo hoặc nấu chín. Chọn một ô mờ để xem gợi ý. Ô đã mở cho biết công dụng, độ bền hoặc giới hạn mỗi chồng và số lượng đang mang.
- **Sinh vật** ghi nhận thỏ, lợn rừng, sói, dơi hang và Hộ vệ đá khi chúng xuất hiện trong khung nhìn. Sau lần gặp đầu, bạn có thể xem tập tính, chỉ số theo ngày hiện tại và chiến lợi phẩm.
- **Xây dựng** liệt kê bảy công trình. Số trước dấu gạch chéo là lượng vật liệu trong túi, số sau là lượng cần dùng.
- **Bản đồ** hiển thị đảo, vị trí của bạn, trại và các công trình. Dùng nút sao chép ở chân sổ để lấy mã đảo, kể cả khi ván chơi đã kết thúc.
- **Mẹo chơi** hướng dẫn tìm vật liệu, chừa lối ra cho căn cứ và chuẩn bị cho đêm đầu.

**Tiến độ khám phá** của vật phẩm và sinh vật được lưu vào `localStorage` của trình duyệt ở địa chỉ đang chơi. Nếu trình duyệt chặn lưu trữ, sổ vẫn giữ kiến thức giữa các ván cho tới khi đóng hoặc tải lại trang. Mỗi ván mới bắt đầu với túi cơ bản, trại ban đầu và địa hình nguyên vẹn. Tải bản lưu để quay lại căn cứ, rương và mùa vụ của ván đó.

## Điều khiển

Dùng **WASD** hoặc **phím mũi tên** để di chuyển, giữ **Shift** để chạy. Nhấn **E** hoặc **Space** để tương tác với mục tiêu đang được gợi ý, **Q** để ăn quả và **R** để chơi lại sau khi chết.

## Xây dựng căn cứ

**Thử dựng rương đầu tiên** bằng cách đứng cạnh một cây và nhấn **E** ba lần để lấy 3 gỗ và 1 sợi cây. Nhấn **B** rồi **4**, chọn ô trống cạnh mình và nhấp chuột. Thoát bằng **Esc**, quay về phía rương và nhấn **E** để mở.

| Phím khi xây | Công trình | Vật liệu          | Cách dùng sau khi thoát chế độ xây                                                              |
| ------------ | ---------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| **1**        | Tường gỗ   | 2 gỗ              | Chặn người, thú và mũi tên                                                                      |
| **2**        | Cổng gỗ    | 2 gỗ, 1 sợi cây   | Nhấn **E** để đóng hoặc mở. Để trống lối đi trước khi đóng                                      |
| **3**        | Lửa trại   | 2 đá, 1 gỗ        | Dùng thêm 1 gỗ với **E** để nhóm lửa. Mỗi gỗ thêm tối đa 4 giờ cháy, giới hạn 14 giờ mỗi bếp    |
| **4**        | Rương      | 3 gỗ, 1 sợi cây   | Nhấn **E** để mở 12 ô. Bấm vào đồ trong túi hoặc rương để chuyển cả chồng và giữ độ bền dụng cụ |
| **5**        | Lều nghỉ   | 4 gỗ, 1 dây thừng | Nhấn **E** để hồi tối đa 35 năng lượng. Mỗi lần nghỉ tiêu hao 8 điểm no và 8 điểm nước          |
| **6**        | Luống ngô  | 1 gỗ, 1 sợi cây   | Gieo 1 quả mọng. Tưới bằng 6 điểm nước hoặc chờ mưa. Sau 6 giờ thu 3 bắp ngô                    |
| **7**        | Chuồng gà  | 3 gỗ, 2 sợi cây   | Cho gà ăn 1 bắp ngô. Sau 6 giờ, nhấn **E** để thu 2 trứng                                       |

Nhấn **E** để chăm sóc và thu hoạch. Luống và chuồng tiếp tục sản xuất khi bạn ở trong hang. Vạch cam báo cây cần tưới. Dấu chấm than vàng báo có thể thu hoạch. Cần thu hết trước khi tháo dỡ. Cầm ngô hoặc trứng rồi nhấn **F** để hồi 36 hoặc 42 điểm no.

- Nhấn **B** hoặc bấm **Xây** để mở thanh công cụ. Di chuột để xem trước, nhấp hoặc nhấn **E** để xác nhận ở ô được tô sáng. Khi chuột ở ngoài bản đồ, **E** chọn ô trước mặt. Nhấn **B** hoặc **Esc** để thoát. Thời gian vẫn trôi khi xây.
- Chọn đất hoặc cát trống trong phạm vi 3,5 ô và không bị vật cản che. Ô xanh cho phép đặt. Ô đỏ cho biết lý do bị chặn. Bạn có thể di chuyển trong khi chọn vị trí.
- Nhấn **X** khi đang xây, rồi chọn công trình có viền vàng để tháo và thu hồi toàn bộ vật liệu xây. Củi đã thêm vào bếp sẽ mất. Cần lấy hết đồ trong rương và chừa đủ chỗ trong túi trước khi tháo. Trại ban đầu luôn được giữ lại.
- Mỗi bếp đang cháy đều chiếu sáng, giúp hồi năng lượng, xua sói và cho phép nướng thịt. Biểu tượng lửa cạnh đồng hồ hiển thị nhiên liệu của bếp gần nhất.

## Chiến đấu và săn thú

Bắt đầu bằng cách chặt hết một cây để lấy 3 gỗ rồi nhặt đá cạnh trại. Nhấn **C** để chế giáo, chọn một phím số từ **1** đến **9** để trang bị rồi nhấn **Esc**.

| Điều khiển     | Tác dụng                                                                           |
| -------------- | ---------------------------------------------------------------------------------- |
| **J**          | Đánh hoặc bắn về phía con vật gần nhất trong tầm, nếu không bị vật cản chắn        |
| **Chuột trái** | Tấn công theo hướng nhấp trên bản đồ                                               |
| **K**          | Né theo hướng di chuyển hoặc hướng đang nhìn. Tốn 6 năng lượng và hồi sau 1,5 giây |
| **E**          | Đứng gần túi đồ rơi để nhặt thịt và da. Cầm thịt sống cạnh lửa đang cháy để nướng  |
| **F**          | Ăn thịt nướng đang cầm để hồi tối đa 50 điểm no                                    |

Góc trên bên trái hiển thị vũ khí, số tên khi cầm cung, độ bền giáp và thời gian hồi đòn. Khi thấy **dấu chấm than và vòng cam**, hãy ra khỏi vòng hoặc né. Bạn cũng có thể đánh ngắt đòn của mọi sinh vật trừ Hộ vệ đá.

- **Thỏ** chạy khi bạn đến gần. **Lợn rừng** đuổi theo nếu bạn tới quá gần hoặc gây sát thương.
- **Sói** xuất hiện vào ban đêm, tránh vùng lửa và biến mất lúc bình minh. Sói mới tăng máu, sát thương và tốc độ theo ngày sinh tồn, đến ngày 8 thì dừng tăng.
- **Dơi hang** bay nhanh và có thể đánh ngắt quãng. **Hộ vệ đá** đánh trong bán kính 78 px sau khi cảnh báo. Đòn đánh của bạn không ngắt được cú đập của Hộ vệ. Dùng **K** né khỏi vùng cam rồi phản công. Hộ vệ rơi 3 quặng sắt và 3 tinh thể.
- **Kiếm sắt** gây 38 sát thương lên từng mục tiêu phía trước trong tầm 55 px. Mỗi nhát trúng chỉ mất một điểm độ bền dù trúng nhiều mục tiêu.
- Tay không gây 9 sát thương, rìu 17, giáo 26, cung 32. Đòn đánh tốn năng lượng. Vũ khí cận chiến chỉ mòn khi đánh trúng. Mỗi phát bắn tốn một mũi tên và một điểm độ bền của cung.
- Nếu túi đầy, đồ rơi vẫn nằm trên đất để bạn quay lại. Giáp da tự có tác dụng khi nằm trong túi, không cần cầm trên tay.

## Túi đồ và chế tạo

Nhấn **I** để mở túi hoặc **C** để xem công thức. Game tạm dừng khi mở bảng. Nhấn **Esc** để quay lại.

- Túi có 18 ô. Chín ô đầu nằm trên thanh nhanh. Kéo thả trong túi để đổi chỗ hoặc gộp các chồng đồ cùng loại. Bạn cũng có thể chọn món rồi nhấn **1–9** để đưa vào ô tương ứng.
- Khi đi trên đảo, nhấn **1–9** hoặc bấm vào thanh nhanh để cầm một món. Nhấn **E** cạnh cây, đá, bụi quả, nước hoặc lửa để tương tác. Nhấn **F** để dùng quả hoặc băng đang cầm. **Q** ăn quả từ bất kỳ ô nào.
- Đốn hết cây cho 3 gỗ và 1 sợi cây. Hái bụi quả cho 2 quả và 1 thảo dược. Nhặt đá bằng tay cho 2 đá. Có một tảng đá cách trại một ô về bên phải và hai ô về phía dưới.
- Với mỗi nguyên liệu, số trước dấu gạch chéo là lượng đang có, số sau là lượng cần dùng. Nếu thiếu chỗ, đồ trong túi và tài nguyên ngoài đảo được giữ nguyên. Nút **Bỏ 1** xóa một vật phẩm khỏi túi.

| Công thức       | Nguyên liệu                   | Công dụng                                               |
| --------------- | ----------------------------- | ------------------------------------------------------- |
| Rìu đá          | 2 gỗ, 2 đá                    | Đốn hết cây trong một nhát                              |
| Cuốc đá         | 3 gỗ, 2 đá                    | Khai thác 4 đá và 1 than mỗi lần                        |
| Giáo đá         | 3 gỗ, 1 đá                    | Đánh xa 64 px, 24 lần trúng                             |
| Cung            | 3 gỗ, 2 dây thừng             | Bắn xa 360 px, 32 phát                                  |
| 5 mũi tên       | 1 gỗ, 1 đá                    | Cung tự lấy tên từ các ô trong túi                      |
| Giáp da         | 3 da thú, 1 dây thừng         | Giảm 40% sát thương từ thú trong 16 đòn, không cộng dồn |
| Đuốc            | 1 gỗ, 1 than                  | Tăng gấp đôi bán kính chiếu sáng khi cầm                |
| Băng cứu thương | 3 thảo dược                   | Hồi tối đa 30 máu                                       |
| Dây thừng       | 2 sợi cây                     | Dùng để dựng lều, làm cung, may giáp hoặc nâng cấp túi  |
| Túi mở rộng     | 2 dây thừng, 2 gỗ             | Tăng lên 24 ô, một lần mỗi ván                          |
| Kiếm sắt        | 3 quặng sắt, 1 gỗ, 1 than     | Chém nhiều mục tiêu, dùng được 48 nhát trúng            |
| Đèn hiệu        | 3 tinh thể, 2 quặng sắt, 3 gỗ | Thắp ở trại ban đầu để hoàn thành hành trình            |

Rìu và cuốc có độ bền 12 lần sử dụng. Rìu dùng chung độ bền cho chặt cây và chiến đấu. Khi chơi lại, bạn bắt đầu với túi cơ bản và một quả mọng.

## Khám phá đảo

Mỗi ván mới tạo một đảo **128 × 128 ô**. Camera bám theo nhân vật trong khung nhìn 800 × 576 px và dừng ở biên bản đồ. Trại nằm gần tâm đảo. Đi về phía trái từ điểm xuất phát để tìm hồ nước.

**Bốn vùng trên đảo** gồm đồng cỏ trung tâm, rừng thông phía bắc cho thêm sợi, rừng quả phía tây cho thêm quả mọng và đồi khô nhiều đá phía nam. Bạn mất nước nhanh hơn ở đồi khô. Trong hang, vỉa đỏ chứa sắt và vỉa xanh chứa tinh thể. Có thể khai thác bằng cuốc đá. Bạn chỉ có thể xây dựng ở mặt đảo.

**Thời tiết** thay đổi theo khung 6 giờ. Trời trong có mức tiêu hao nước cơ bản, nắng gắt làm mất thêm 2 điểm nước mỗi giờ, mưa giảm 1 điểm và tưới các luống đã gieo. Sương mù làm giảm tầm nhìn.

Nhấn **M** để ẩn hoặc hiện bản đồ nhỏ. Chấm trắng đánh dấu người chơi, hình thoi cam đánh dấu trại kể cả khi lửa tắt. Lều và rương có dấu vàng, bếp mới có dấu cam khi cháy và nâu khi tắt. Khung trắng cho biết phần đảo đang nhìn thấy.

**Chơi lại cùng một đảo** bằng cách lấy mã ở chân sổ tay và thêm tham số `?seed=` kèm mã đó vào cuối địa chỉ, chẳng hạn `index.html?seed=1234`. Mã hợp lệ là số nguyên từ 0 đến 4294967295. Với địa chỉ này, phím **R** sau khi chết sẽ tạo lại địa hình và tài nguyên ban đầu. Vị trí sói vẫn ngẫu nhiên. Bỏ phần `?seed=1234` để mỗi ván tạo đảo mới.

## Kiến trúc

[`src/main.ts`](src/main.ts) kết nối các ES Module, tạo ván, gắn điều khiển và bắt đầu vòng lặp. Hạ tầng chung nằm ở cấp `src/`. Mỗi tính năng có thư mục riêng trong `src/features/`, với phần hiển thị trong `ui/` của tính năng đó.

| Đường dẫn                                                | Trách nhiệm                                                                                                                                     |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/core/`](src/core/)                                 | `Game` giữ trạng thái một ván. `GameLoop` quản lý khung hình. `InputManager` đọc bàn phím. `EventBus` chuyển thông báo khi trạng thái thay đổi. |
| [`src/config/`](src/config/)                             | Các thông số của trò chơi, bản đồ, khung nhìn, chiến đấu và túi đồ                                                                              |
| [`src/data/`](src/data/)                                 | Vật phẩm, công thức, chi phí xây dựng, nội dung sổ tay, vũ khí, chỉ số và đồ rơi của thú                                                        |
| [`src/features/player/`](src/features/player/)           | Nhân vật, xử lý di chuyển và vẽ nhân vật                                                                                                        |
| [`src/features/survival/`](src/features/survival/)       | Tiêu hao chỉ số, tương tác, thu thập và sử dụng đồ                                                                                              |
| [`src/features/inventory/`](src/features/inventory/)     | Xếp chồng, đổi ô, độ bền, thanh nhanh và cửa sổ túi                                                                                             |
| [`src/features/crafting/`](src/features/crafting/)       | Kiểm tra nguyên liệu, chỗ trống, nâng cấp túi và hiển thị công thức                                                                             |
| [`src/features/building/`](src/features/building/)       | Kiểm tra vị trí, dựng và tháo công trình, vận hành cổng và lều, vẽ công trình và thanh công cụ                                                  |
| [`src/features/save/`](src/features/save/)               | Đóng gói và kiểm tra bản lưu. [Menu](src/ui/menu/) quản lý các ô, nhập xuất tệp và cài đặt                                                      |
| [`src/features/farming/`](src/features/farming/)         | Gieo hạt, tưới, nuôi gà, tăng trưởng và thu hoạch                                                                                               |
| [`src/features/environment/`](src/features/environment/) | Thời tiết theo mã đảo và vị trí các quần xã                                                                                                     |
| [`src/features/progress/`](src/features/progress/)       | Nhiệm vụ, thành tựu và điều kiện phát tín hiệu cứu hộ                                                                                           |
| [`src/features/discovery/`](src/features/discovery/)     | Ghi nhận vật phẩm trong túi và sinh vật trong khung nhìn. [GuideProgress.ts](src/ui/guide/GuideProgress.ts) đọc và lưu tiến độ trên trình duyệt |
| [`src/features/combat/`](src/features/combat/)           | Chọn mục tiêu, sát thương, đường bay của tên, né và hiệu ứng                                                                                    |
| [`src/features/enemies/`](src/features/enemies/)         | Tạo thú, điều khiển hành vi, di chuyển và vẽ thú                                                                                                |
| [`src/world/`](src/world/)                               | Sinh đảo theo mã, va chạm, tài nguyên, lửa và tìm đường bằng A*                                                                                 |
| [`src/rendering/`](src/rendering/)                       | Camera, nền, cây, ánh sáng và thứ tự vẽ trên Canvas                                                                                             |
| [`src/ui/`](src/ui/)                                     | Thanh trạng thái, [sổ tay](src/ui/guide/), bản đồ nhỏ, màn hình kết thúc, tiện ích DOM và CSS chung                                             |
| [`src/utils/`](src/utils/)                               | Tọa độ, nội suy và số ngẫu nhiên theo mã đảo                                                                                                    |

Để sửa cách **gộp vật phẩm trong túi**, xem [Inventory.ts](src/features/inventory/Inventory.ts). Số món mỗi chồng nằm trong [items.ts](src/data/items.ts). Bố cục từng ô nằm trong [InventoryUI.ts](src/features/inventory/ui/InventoryUI.ts) và [inventory.css](src/features/inventory/ui/inventory.css). Khi thay đổi luật chơi, thêm kiểm thử tương ứng vào `tests/`.

### Luồng cập nhật

Mỗi khung hình, `Game.update()` nhận thời gian và hướng di chuyển, cập nhật nhân vật, chỉ số sinh tồn, thế giới, chiến đấu và thú. Sau đó `Renderer` vẽ khung hình và `HUD` cập nhật các thanh chỉ số. Khi mở menu, túi, rương hoặc sổ tay, vòng lặp tạm dừng mô phỏng. Thanh nhanh nhận thông báo từ `Inventory.changed` và `Game.ended`. Khi chơi lại, giao diện ngừng theo dõi ván cũ rồi đăng ký với ván mới.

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
