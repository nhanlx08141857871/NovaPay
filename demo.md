# Kịch bản kiểm thử và trình diễn NovaPay

Kịch bản dùng **hai tài khoản đăng nhập** trong môi trường demo. Dành phần lớn thời gian cho Khách hàng. Officer thực hiện các bước cần quyền nhân viên và đối chiếu những thay đổi trên máy Khách hàng.

## 1. Chuẩn bị trước buổi demo

### 1.1 Thiết bị và tài khoản

| Thiết bị | Tài khoản | Email đăng nhập | Mật khẩu demo |
| --- | --- | --- | --- |
| Máy A, trình chiếu chính | Khách hàng — Nguyễn Phan Nhân | `SEED_MEMBER_1_EMAIL` trong `server/.env` | `NovaPay@2026` |
| Máy B, trình chiếu khi cần | Officer — Trần Minh Quân | `SEED_OFFICER_EMAIL` trong `server/.env` | `NovaPay@Officer2026` |

Các số tài khoản nhận trong bảng dữ liệu chỉ dùng để nhập hoặc quét QR. Hai máy duy trì đúng hai vai trò trên trong suốt kịch bản. Xem thêm danh sách tài khoản mẫu trong [TEST_ACCOUNTS.md](docs/TEST_ACCOUNTS.md).

- [ ] Cài cùng bản APK trên hai máy. Bản build tại chỗ nằm ở [app-debug.apk](app/build/outputs/apk/debug/app-debug.apk). Thử mở app và đăng nhập từng vai trò trước khi chiếu.
- [ ] Trên máy A, bật **Camera**, **Vị trí** và **Thông báo** khi app hỏi. Đăng ký vân tay hoặc sinh trắc học thiết bị cho luồng giao dịch giá trị cao. Nếu dùng máy ảo, đặt vị trí mô phỏng tại TP.HCM, ví dụ `10.7326, 106.6998`.
- [ ] Mở sẵn Gmail của Khách hàng trên một tab riêng để lấy OTP. Kiểm tra hộp thư đến, mục Spam và thời gian nhận thư. Khi quay, che mã OTP, PIN, mật khẩu và hộp thư.
- [ ] Kiểm tra **Đăng nhập nhanh demo** trên bản debug. Nếu cần dùng khi trình diễn, thiết lập một lần trên từng máy. Tab này lưu riêng trên thiết bị. Chuẩn bị mật khẩu từ bảng nếu phải nhập lại.
- [ ] Để sẵn một ảnh mẫu trong thư viện máy A để đổi ảnh đại diện. Chuẩn bị ánh sáng trước camera và xác nhận người chụp eKYC cũng là người thực hiện các bước FaceCheck.

### 1.2 Mở Render và kiểm tra các dịch vụ

1. Mở [Render Dashboard](https://dashboard.render.com/), vào dịch vụ `novapay-api-3xco` và giữ sẵn tab **Logs**. Kiểm tra bản deploy đang **Live** và có các thay đổi OTP tiết kiệm, PIN giao dịch giá trị cao và duyệt ảnh eKYC.
2. Mở [đường dẫn kiểm tra backend](https://novapay-api-3xco.onrender.com/health). Đợi phản hồi `200` với `{"ok":true}` rồi mới chạy bước có gọi API. Nếu dịch vụ Free đã ngủ, yêu cầu đầu tiên có thể mất khoảng một phút. Khi nghỉ lâu, mở lại `/health` trước khi tiếp tục. [Cơ chế khởi động lại của Render](https://render.com/docs/free#spinning-down-on-idle)
3. Kiểm tra APK đang trỏ đúng máy chủ Render. Gọi thử một thao tác tra cứu người nhận từ app để xác nhận app kết nối được. Các luồng OTP, Stripe và đối chiếu khuôn mặt cần kiểm tra riêng dù `/health` đã ổn.
4. Chuẩn bị một lượt chuyển khoản nhỏ để kiểm tra **Brevo gửi OTP**, một lượt tải bản đồ tại điểm có đường bộ và một câu hỏi ngắn để kiểm tra chatbot. Xác nhận môi trường Stripe đã dùng khóa test ở cả APK và backend.
5. Mở [Firebase Console](https://console.firebase.google.com/project/novapay-71326/overview) nếu cần đối chiếu trạng thái tài khoản hoặc hóa đơn trong buổi chạy thử. Kịch bản dùng Rules và chỉ mục hiện tại.

### 1.3 Chuẩn bị mã QR

- [ ] Chuẩn bị **QR chuyển đến tài khoản nội bộ `1001000002`** trước khi quay. Nếu đã có ảnh QR của tài khoản này, lưu ảnh trên máy tính hoặc máy B. Nếu cần tạo mới, dùng công cụ tạo QR ở chế độ **văn bản** và nhập nguyên một trong các nội dung sau.

```text
1001000002
```

Hoặc dùng nội dung bên dưới để điền sẵn số tiền và ghi chú.

```text
novapay://transfer?accountNumber=1001000002&bankCode=NOVAPAY&amount=100000&note=Demo%20QR%20NovaPay
```

- [ ] Để ảnh QR trên màn hình thứ hai, độ sáng đủ cao và có viền trắng. Quét thử một lần trước khi quay rồi thoát màn xác nhận. Khi chạy thật, kiểm tra app điền đúng tài khoản nhận và tra được tên **Nguyễn Thành Đạt**.
- [ ] Mã QR do máy A tự hiển thị ở chi tiết `1001000001` dùng để minh họa chức năng **nhận tiền**. Dùng mã `1001000002` để chạy ca chuyển tiền từ máy A.

### 1.4 Chuẩn bị thẻ Stripe Test

Chọn **Stripe Sandbox/Test mode** và dùng số thẻ kiểm thử dưới đây. Mọi số tiền trong kịch bản là số liệu mô phỏng. [Tài liệu thẻ kiểm thử Stripe](https://docs.stripe.com/testing)

| Mục đích | Số thẻ | Hạn | CVC | ZIP/mã bưu chính nếu form hỏi |
| --- | --- | --- | --- | --- |
| Nạp thành công | `4242 4242 4242 4242` | `12/34` hoặc tháng/năm trong tương lai | `123` | `70000` |
| Kiểm tra từ chối | `4000 0000 0000 0002` | `12/34` hoặc tháng/năm trong tương lai | `123` | `70000` |

Số tiền đề xuất cho mỗi lượt nạp là **200.000 ₫**. Ghi lại số dư trước lúc mở Stripe PaymentSheet để đối chiếu khi thanh toán thành công hoặc bị từ chối.

### 1.5 Chuẩn bị dữ liệu để nhập nhanh

| Luồng | Dữ liệu demo |
| --- | --- |
| Tài khoản nguồn | Thanh toán `1001000001` của Khách hàng trên máy A |
| Hai loại tài khoản còn lại | Tiết kiệm `2001000001`, khoản vay `3001000001` |
| Chuyển nội bộ | `1001000002` — Nguyễn Thành Đạt, số tiền gợi ý `100.000 ₫` |
| Chuyển liên ngân hàng mô phỏng | Vietcombank `VCB`, `0071000889911`, Trần Văn Bình, số tiền gợi ý `150.000 ₫` |
| Giao dịch giá trị cao | Chuyển nội bộ tới `1001000002`, số tiền `6.000.000 ₫` |
| Hóa đơn điện EVN TP.HCM | `PE0100001234` — `850.000 ₫` |
| Hóa đơn nước SAWACO Nhà Bè | `NU0700005678` — `240.000 ₫` |
| Thử tra cứu hóa đơn đã trả | `NU0700008888` — trạng thái mẫu `PAID`. Màn tra cứu hóa đơn chưa trả có thể trả danh sách rỗng. |
| Mã điện giá trị cao dự phòng | `PE0100009999` — `6.200.000 ₫`. Ca FaceCheck chính dùng chuyển nội bộ để kịch bản hai tài khoản dễ lặp lại. |
| Nạp điện thoại mô phỏng | `0902000001`, Viettel, `100.000 ₫` |
| Dịch vụ mẫu | Vé CGV IMAX `150.000 ₫`/vé × 2. Các tab còn lại có chuyến bay SGN–Đà Nẵng, khách sạn Dalat Heritage và tai nghe NovaAudio Pro. |
| Mở tiết kiệm | `5.000.000 ₫`, kỳ hạn `6 tháng`, nguồn `1001000001` |
| Trả khoản vay | `3001000001`. Kiểm tra số tiền kỳ trả đang hiển thị, dữ liệu seed là `6.200.000 ₫`/tháng. |
| Tìm trong lịch sử | Nội dung `Demo QR NovaPay`, mã giao dịch trên biên lai hoặc số tiền `100000` |
| Chatbot | “Cho tôi xem giao dịch tháng này”, “Mở thanh toán tiền điện”, “Tôi muốn nạp điện thoại” |
| Tạo hồ sơ ở màn Officer | Tên “Khách hàng Demo”, email thử nghiệm chưa tồn tại thuộc nhóm, số điện thoại và giấy tờ giả lập phù hợp định dạng trong form. Hồ sơ này chỉ dùng để minh họa thao tác tạo. |

### 1.6 Chốt trạng thái ban đầu

- [ ] Kiểm tra tài khoản Khách hàng đang **ACTIVE**, tài khoản thanh toán đang hoạt động, số dư đủ cho các ca đã chọn và hạn mức mỗi lần/ngày đủ cho chuyển `6.000.000 ₫` và trả kỳ vay. Ghi số dư hiện tại thay vì giả định bằng số dư seed.
- [ ] Kiểm tra hai mã điện/nước chính còn khoản chưa trả. Các ca thanh toán, tạo đơn, rút tiền và trả vay sẽ thay đổi dữ liệu. Kiểm thử đầy đủ trước và giữ khoản chưa trả cho lần trình diễn, hoặc chuẩn bị dữ liệu trên môi trường demo riêng nếu cần chạy lại.
- [ ] Chuẩn bị **PIN giao dịch 6 số** của Khách hàng. PIN thiết bị, PIN giao dịch, mật khẩu và OTP là bốn thông tin khác nhau. Nếu cần quay cảnh thiết lập PIN, thực hiện ca `KH-03` trước các bước phụ thuộc PIN.
- [ ] Kiểm tra hồ sơ `VERIFIED` có ảnh eKYC thật. Nếu còn ảnh mẫu seed, Officer vào **Quản lý khách hàng**, tìm Khách hàng máy A, chọn **Chụp eKYC tại quầy** rồi duyệt hồ sơ. Khách hàng vừa chụp dùng chính khuôn mặt đó để thử FaceCheck và đổi ảnh.
- [ ] Ghi trước lãi suất 6 tháng và hạn mức hiện hành để có thể trả về giá trị cũ sau buổi demo. Dùng dữ liệu seed làm mốc tham khảo. Chạy `npm run seed` chỉ khi đã chủ động chọn một môi trường demo để đặt lại dữ liệu và đã cấu hình các biến mật khẩu seed cần thiết.

## 2. Kịch bản tài khoản Officer

Chạy `NV-01` đến `NV-03` lúc mở đầu hoặc ở buổi diễn tập. `NV-04` chỉ thực hiện khi Khách hàng đã gửi ảnh chờ. `NV-05` giữ đến cuối.

| Ca kiểm thử | Thao tác trên máy B | Kết quả cần thấy |
| --- | --- | --- |
| **NV-01 · Đăng nhập và bảng điều khiển** | Đăng nhập Officer; xem KPI, hàng đợi duyệt, khu vực hậu kiểm FaceCheck và Nhật ký kiểm toán. Bấm làm mới. | Mở đúng bảng điều khiển Nhân viên, các số liệu tải được. Khi có hồ sơ cần hậu kiểm, mở mục này để xem bản ghi; trạng thái rỗng là hợp lệ nếu chưa có ca cần hậu kiểm. |
| **NV-02 · Tạo, sửa và chụp eKYC tại quầy** | Vào **Quản lý khách hàng** → tạo hồ sơ thử nghiệm bằng dữ liệu bảng chuẩn bị → tìm lại → sửa một trường liên hệ và lưu. Mở nút chụp tại quầy. Nếu cần quay cảnh chụp thật, thực hiện trên hồ sơ demo với sự đồng ý của người chụp. | Hồ sơ mới có tài khoản thanh toán, tìm lại được và hiện thông tin vừa sửa. Nếu hoàn tất chụp tại quầy, hồ sơ vào hàng đợi `PENDING`. Lịch sử kiểm toán ghi nhận các thao tác đã thực hiện. |
| **NV-03 · Cập nhật lãi suất** | Ghi lại lãi suất 6 tháng, đổi thử từ `5,2%` sang `5,4%` nếu dữ liệu ban đầu đúng giá trị seed. Trên máy A mở lại hoặc làm mới màn **Mở sổ**, chọn 6 tháng để đối chiếu. Khôi phục lãi suất cũ sau kiểm thử. | Biểu lãi suất và dự tính trên màn mở sổ phản ánh mức mới. Có bản ghi **Cập nhật lãi suất**. |
| **NV-04 · Duyệt ảnh eKYC và xem nhật ký** | Sau `KH-04`, mở **Duyệt eKYC**, tìm khách hàng đang chờ, xem ảnh mới, chọn **Phê duyệt**. Trong buổi kiểm thử đầy đủ, cho khách hàng gửi thêm một ảnh và thử **Từ chối** ở lượt sau. Chạm sự kiện trong **Nhật ký kiểm toán**. | Lượt duyệt đưa hồ sơ về `VERIFIED` và dùng ảnh đã duyệt mới. Lượt từ chối ảnh đổi khôi phục `VERIFIED` bằng ảnh đã xác minh trước đó. Nhật ký nhóm theo ngày, có trạng thái và chi tiết khi chạm. |
| **NV-05 · Khóa và mở khóa tài khoản** | Cuối buổi, để máy A ở Trang chủ. Trên máy B khóa Khách hàng, thử lại đăng nhập trên máy A, rồi mở khóa từ trang Nhân viên và thử đăng nhập lại. | Phiên khách hàng bị kết thúc. Đăng nhập khi khóa hiện **“Tài khoản của bạn đã bị khóa bởi ngân hàng. Vui lòng liên hệ quầy giao dịch.”** Mở khóa xong đăng nhập lại được. Nhật ký có sự kiện khóa và mở khóa. |

## 3. Kịch bản tài khoản Khách hàng

### 3.1 Đăng nhập, hồ sơ, bảo mật và tài khoản

| Ca kiểm thử | Thao tác trên máy A | Kết quả cần thấy |
| --- | --- | --- |
| **KH-01 · Đăng nhập và phiên** | Thử sai mật khẩu một lần, sau đó đăng nhập đúng. Thử đăng xuất và vào lại bằng **Đăng nhập nhanh demo**. Trong lượt diễn tập, mở **Quên mật khẩu?** và gửi email cho chính tài khoản demo để kiểm tra luồng gửi thư. | Sai thông tin có thông báo đúng. Đăng nhập đúng mở Trang chủ Khách hàng. Đăng nhập demo dùng thông tin đã lưu trên máy sau lần thiết lập. Nhận được thư đặt lại nếu chạy ca Quên mật khẩu. |
| **KH-02 · Cá nhân và ảnh đại diện** | Vào **Cá nhân**, xem hồ sơ, sửa số điện thoại hoặc địa chỉ, chọn ảnh mẫu từ thư viện và lưu. Rời màn rồi mở lại. | Thông tin và ảnh đã lưu hiển thị lại. Trình chọn ảnh hoạt động và khi hủy chọn, ảnh hiện tại được giữ. |
| **KH-03 · PIN, hạn mức và đăng nhập sinh trắc học** | Mở **Cài đặt bảo mật**, thiết lập hoặc kiểm tra PIN giao dịch. Thử chỉnh hạn mức với PIN hợp lệ và trả về mức ban đầu. Nếu thiết bị hỗ trợ, bật đăng nhập sinh trắc học, đăng xuất và thử đăng nhập bằng vân tay. | PIN hợp lệ được chấp nhận, hạn mức cập nhật đúng. Đăng nhập sinh trắc học mở được phiên trên thiết bị đã thiết lập. |
| **KH-04 · Đổi ảnh eKYC** | Vào **Cài đặt bảo mật → Đổi ảnh eKYC**. Thử PIN sai một lần để kiểm tra camera chưa mở, sau đó dùng PIN đúng. Chụp rõ mặt chính chủ và gửi. Chuyển sang máy B thực hiện `NV-04`, rồi quay lại máy A kiểm tra hồ sơ và thông báo. | Camera chỉ mở sau xác minh PIN. Ảnh khớp được gửi và hồ sơ chuyển **Chờ duyệt**. Sau quyết định của Officer, app phản ánh trạng thái và thông báo tương ứng. Hoàn tất duyệt trước các ca giao dịch cần eKYC. |
| **KH-05 · Trang chủ và ba loại tài khoản** | Bật/tắt hiển thị số dư; xem biểu đồ thu/chi và mở chi tiết thanh toán, tiết kiệm, khoản vay. Mở QR nhận tiền từ tài khoản thanh toán. | Trang chủ phản ánh dữ liệu hiện hành. Thanh toán có số dư, hạn mức và QR. Tiết kiệm có kỳ hạn, lãi suất và lãi dự kiến. Khoản vay có dư nợ, kỳ trả và ngày đến hạn. |

### 3.2 Chuyển tiền, nạp/rút và tiết kiệm

| Ca kiểm thử | Thao tác trên máy A | Kết quả cần thấy |
| --- | --- | --- |
| **KH-06 · Quét QR và chuyển nội bộ** | Mở **Chuyển tiền → Quét QR**, quét mã `1001000002` đã chuẩn bị. Xác nhận người nhận, nhập `100.000 ₫` nếu QR chưa điền, ghi chú `Demo QR NovaPay`. Nhập đúng OTP email và lưu người nhận nếu có tùy chọn. | App tự điền đúng tài khoản, tra đúng tên. Sau OTP, số dư nguồn giảm đúng và có biên lai, lịch sử tiền ra. Mở lại danh bạ để kiểm tra người nhận được lưu nếu đã chọn. |
| **KH-07 · Chuyển liên ngân hàng** | Chọn Vietcombank, nhập số tài khoản và tên ở bảng chuẩn bị, dùng `150.000 ₫`, xác nhận bằng OTP. Thử chọn lại người nhận từ danh bạ trong một lượt khác. | Hiển thị đúng thông tin người nhận, giao dịch mô phỏng có mã biên lai và có bản ghi tiền ra. |
| **KH-08 · Giao dịch giá trị cao** | Chuyển nội bộ `6.000.000 ₫` đến `1001000002`. Làm FaceCheck bằng mặt chính chủ, xác thực sinh trắc học trên thiết bị theo màn hình, sau đó nhập OTP email và **PIN giao dịch**. | Quy trình từng bước hiển thị rõ. Giao dịch hoàn tất sau khi FaceCheck và các bước xác nhận hợp lệ. Số dư và biên lai khớp, nhật ký hậu kiểm có bản ghi nếu giao dịch được gắn cờ. |
| **KH-09 · Nạp tiền Stripe** | Mở **Nạp/Rút tiền → Nạp trực tuyến**, chọn tài khoản nhận tiền, nhập `200.000 ₫`, xác minh OTP rồi dùng thẻ test thành công trong `1.4`. Trong buổi kiểm thử đầy đủ, thử thêm một lượt bằng thẻ test từ chối. | Khi đang nhập thẻ, số dư chưa tăng. Thanh toán thành công cộng đúng một lần và tạo tiền vào, biên lai, thông báo. Lượt thẻ từ chối giữ nguyên số dư. |
| **KH-10 · Rút tiền** | Chọn **Rút tiền**, nhập `100.000 ₫` từ `1001000001` và xác nhận OTP. | Số dư giảm đúng theo giá trị và phí hiển thị nếu có. Biên lai và lịch sử ghi một khoản tiền ra. |
| **KH-11 · Mở và tất toán tiết kiệm** | Mở sổ `5.000.000 ₫`, 6 tháng. Kiểm tra dự tính lãi, nhập PIN nếu hồ sơ đã thiết lập và nhập OTP email. Mở sổ vừa tạo, xem dự tính tất toán trước hạn và xác nhận bằng PIN nếu được yêu cầu cùng một **OTP mới**. | Trước mỗi lần nhập OTP hợp lệ, số dư chưa đổi. Mở thành công tạo sổ mới và trừ tiền gốc. Tất toán thành công hoàn tiền theo dự tính, chuyển sổ sang đã đóng và có thông báo. |
| **KH-12 · Trả khoản vay** | Mở khoản vay `3001000001`, chọn thanh toán kỳ trả từ tài khoản thanh toán, xem số tiền rồi hoàn tất các bước xác nhận. Nếu số tiền thực trả vượt `5.000.000 ₫`, thực hiện quy trình `KH-08`. | Dư nợ, lịch hoặc trạng thái kỳ trả cập nhật theo biên lai và có giao dịch tương ứng trong lịch sử. |

### 3.3 Tiện ích, lịch sử, bản đồ và chatbot

| Ca kiểm thử | Thao tác trên máy A | Kết quả cần thấy |
| --- | --- | --- |
| **KH-13 · Hóa đơn điện và nước** | Vào **Thanh toán hóa đơn**. Tra `PE0100001234` ở Tiền điện rồi tra `NU0700005678` ở Tiền nước. Đối chiếu nhà cung cấp và số tiền, thanh toán từng khoản bằng OTP. Tra lại sau mỗi lần. | Hóa đơn trả thành công, khoản đã trả biến mất khỏi danh sách chưa thanh toán. Có biên lai và tiền ra tương ứng. |
| **KH-14 · Nạp điện thoại và đặt dịch vụ** | Nạp `100.000 ₫` cho `0902000001`, Viettel. Mở các tab Chuyến bay, Xem phim, Khách sạn, Mua sắm. Chọn 2 vé CGV IMAX và xác nhận thanh toán. Mở **Đơn đã đặt**. | Nạp điện thoại có biên lai. Danh mục tải đúng nhóm. Đơn xem phim có số lượng 2 và tổng tiền `300.000 ₫` theo giá seed. |
| **KH-15 · Lịch sử, sao kê, biên lai và thông báo** | Mở Lịch sử. Thử **Tất cả → Tiền vào → Tiền ra**, chọn một tài khoản, thử khoảng ngày và tìm theo ghi chú hoặc mã giao dịch. Chạm giao dịch, thử lưu/chia sẻ biên lai PNG hoặc PDF theo tùy chọn. Xuất sao kê PDF. Mở chuông, đánh dấu đã đọc và chạm thông báo giao dịch. | Nạp Stripe xuất hiện ở Tiền vào, chuyển/rút ở Tiền ra, các bộ lọc và tổng tiền khớp danh sách. PDF khớp khoảng ngày và tài khoản đang xem. Thông báo đúng loại, mở được màn liên quan khi có liên kết. |
| **KH-16 · Bản đồ chi nhánh và Google Maps** | Mở **Chi nhánh & ATM** với GPS. Quan sát vị trí và điểm gợi ý, chọn một điểm khác trên bản đồ. Bấm **Chỉ đường bằng Google Maps**. Thử lại khi tắt vị trí hoặc ở ngoài khu vực có chi nhánh trong buổi diễn tập. | Có tuyến đi bộ và thời lượng khi dịch vụ trả tuyến. Google Maps hoặc trình duyệt mở đúng đích. Khi có GPS hợp lệ ngoài khu vực, app giữ vị trí thật và báo thiếu điểm gần. Khi không lấy được GPS, app có thể dùng vị trí mặc định được ghi nhãn. |
| **KH-17 · Trợ lý AI** | Gửi lần lượt ba câu hỏi từ bảng chuẩn bị. Nhấn nút dưới câu trả lời để mở Lịch sử tháng, Thanh toán hóa đơn hoặc Nạp điện thoại. | Trả lời tiếng Việt, nút mở đúng chức năng, số liệu hỏi đáp khớp dữ liệu đang xem khi câu hỏi có yêu cầu số liệu. Ghi nhận trường hợp chatbot dùng câu trả lời dự phòng nếu dịch vụ AI tạm lỗi. |
| **KH-18 · Tạm khóa tài khoản thanh toán** | Trong Cài đặt bảo mật, chọn tạm khóa tài khoản thanh toán. Thử bắt đầu chuyển tiền, sau đó mở lại bằng PIN và kiểm tra giao dịch được phép tiếp tục. | Tài khoản thanh toán bị chặn giao dịch trong lúc tạm khóa, nhưng phiên Khách hàng vẫn mở được. Sau khi mở lại, tài khoản hoạt động. Ca này kiểm tra `FROZEN` của tài khoản thanh toán, còn `NV-05` kiểm tra `LOCKED` của hồ sơ đăng nhập. |

## 4. Ca kiểm thử biên nên chạy khi diễn tập

| Ca | Thao tác | Kết quả cần thấy |
| --- | --- | --- |
| **B-01 · Dữ liệu chuyển tiền sai** | Chọn tài khoản nhận trùng tài khoản nguồn, nhập số tài khoản không tồn tại hoặc số tiền vượt hạn mức. | Hiện lỗi phù hợp, số dư giữ nguyên. |
| **B-02 · OTP sai hoặc hết hạn** | Ở một giao dịch nhỏ, nhập một OTP sai, kiểm tra lỗi rồi dùng mã đúng. Ở lượt khác đợi OTP hết hạn và yêu cầu gửi lại. | OTP sai/hết hạn bị từ chối. Sau khi nhận mã mới có thể tiếp tục nếu phiên còn đủ điều kiện. |
| **B-03 · Hủy trước khi thanh toán** | Hủy Stripe PaymentSheet hoặc thoát trước bước xác nhận OTP. | Số dư giữ nguyên và lịch sử không có giao dịch thành công từ lượt đã hủy. |
| **B-04 · Lịch sử rỗng hoặc lỗi tải** | Chọn khoảng không có giao dịch. Trong lượt khác, ngắt mạng trong lúc đổi phạm vi rồi kết nối lại và thử lại. | Hiện trạng thái rỗng hoặc lỗi phù hợp với phản hồi thực tế. Khi dữ liệu tải lỗi, app không dùng kết quả thiếu để xuất sao kê. |
| **B-05 · Quyền bị từ chối** | Từ chối quyền camera, vị trí hoặc thông báo, sau đó cấp lại từng quyền cần dùng. | Màn yêu cầu quyền hoặc báo trạng thái phù hợp, app vẫn mở được. Thử lại chức năng sau khi cấp quyền. |
| **B-06 · Sinh trắc học, PIN và phiên** | Khi đủ thiết bị, thử hủy sinh trắc học, nhập một PIN sai và kiểm tra lại sau khi đăng nhập đúng. Nếu cần minh chứng tính năng đổi mật khẩu trong app, thực hiện ở buổi test riêng rồi cập nhật lại tài liệu và thông tin đã lưu trên thiết bị. | Hủy hoặc nhập sai khiến thao tác nhạy cảm dừng đúng bước. Sau xác thực hợp lệ, thao tác tiếp tục đúng luồng. |
| **B-07 · Định danh lần đầu** | Trong môi trường diễn tập, nếu tài khoản Khách hàng được chọn từ đầu là hồ sơ mới, vào **Cá nhân → Định danh eKYC**, chụp ảnh và gửi. Officer dùng máy B duyệt. | Hồ sơ đi từ chưa xác minh tới chờ duyệt rồi đã xác minh. Khi dùng tài khoản chính đã `VERIFIED`, ghi ca này là không áp dụng và chạy `KH-04`. |


## 5. Thứ tự trình diễn gợi ý trong 9–10 phút

Chạy **một đường thành công ngắn** cho mỗi nhóm chính khi quay. Dùng toàn bộ bảng ca kiểm thử khi diễn tập hoặc khi giảng viên hỏi sâu. Các bước phụ thuộc Officer dùng máy B trong thời gian ngắn, rồi chuyển về máy A.

| Thời lượng | Màn hình | Nội dung |
| --- | --- | --- |
| 0:00–0:50 | B rồi A | Cho thấy hai vai trò, dashboard và trang chủ. Trên B mở nhanh quản lý khách hàng hoặc biểu lãi suất và nhật ký. |
| 0:50–2:00 | A → B → A | Mở chi tiết các tài khoản, đổi ảnh đại diện, gửi ảnh eKYC mới bằng PIN và cho Officer duyệt. |
| 2:00–3:30 | A | Quét QR trên màn hình đã chuẩn bị, xác nhận OTP, mở biên lai. Minh họa bước FaceCheck và PIN giao dịch giá trị cao nếu thời gian cho phép. |
| 3:30–5:00 | A | Nạp Stripe Test và đối chiếu tiền vào. Mở sổ tiết kiệm với OTP. |
| 5:00–6:40 | A | Thanh toán một hóa đơn, lướt nạp điện thoại, đặt dịch vụ và chi tiết kỳ trả nợ. |
| 6:40–8:20 | A | Lọc Tiền vào/Tiền ra, xem sao kê, mở thông báo, chỉ đường và nhấn nút điều hướng của chatbot. |
| 8:20–10:00 | A + B | Officer mở chi tiết audit log, khóa Khách hàng để thấy thông báo trên máy A, rồi mở khóa và xác nhận đăng nhập lại. |

### Minh chứng nên chụp

- **Officer** — Dashboard, tạo/sửa hồ sơ, duyệt đúng ảnh eKYC, cập nhật lãi suất và chi tiết nhật ký.
- **Khách hàng** — Trang chủ và ba loại tài khoản, PIN/OTP tiết kiệm, QR, biên lai, Stripe Test, tiện ích, danh sách Tiền vào/Tiền ra, PDF, bản đồ và chatbot.
- **Hai máy** — Màn Officer khóa tài khoản và thông báo đăng nhập bị khóa trên máy A. Dừng hoặc che hình lúc nhập mật khẩu, OTP, PIN và lúc chuyển qua hộp thư.

## 6. Xử lý nhanh khi demo bị gián đoạn

| Hiện tượng | Kiểm tra theo thứ tự |
| --- | --- |
| Backend tải chậm hoặc API báo `404` | Mở lại `/health`, xem Logs và phiên bản Live của Render, đối chiếu URL backend trong APK. Kiểm tra bản đã deploy có các API tiết kiệm và eKYC hiện hành. |
| Gmail chưa nhận OTP | Kiểm tra email đúng tài khoản, hộp thư Spam và thời hạn mã. Xem log gửi của backend, đợi đến khi nút gửi lại dùng được rồi nhập mã mới nhất. |
| Quét QR không điền đúng | Mở mã ở chế độ văn bản, đối chiếu số `1001000002`, tăng sáng màn hình QR và đặt mã đủ xa để camera lấy nét. |
| Hóa đơn tra không ra | Kiểm tra tab điện/nước, mã khách hàng và trạng thái khoản đã trả. Dùng mã chưa trả đã chuẩn bị cho buổi demo. |
| Stripe không mở hoặc nạp chưa cập nhật | Kiểm tra OTP, Stripe Test mode và khóa APK/backend thuộc cùng môi trường. Xem trạng thái giao dịch ở lịch sử và Stripe trước khi tạo lượt nạp khác. |
| FaceCheck báo thiếu ảnh hoặc không khớp | Kiểm tra ảnh gốc đã được Officer duyệt, người thực hiện và ánh sáng. Nếu API AI tạm lỗi, ghi nhận kết quả và tiếp tục ca khác trước. |
| Bản đồ không vẽ được tuyến | Kiểm tra quyền vị trí, kết nối, tọa độ và cấu hình OpenRouteService. Dùng nút Google Maps để mở đúng điểm cần đến. |
| Khách hàng không đăng nhập lại được sau ca khóa | Mở khóa từ máy Officer, làm mới danh sách và thử lại bằng thông tin demo hiện hành trên máy A. |

**Sau buổi demo** — Mở khóa hồ sơ và tài khoản thanh toán nếu có thử khóa. Khôi phục lãi suất và hạn mức đã ghi ban đầu. Lưu các mã giao dịch, ảnh minh chứng và kết quả từng ca theo trạng thái **Đạt / Chưa đạt / Chưa chạy**.
