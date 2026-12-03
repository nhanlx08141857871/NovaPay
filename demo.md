# Kịch Bản Kiểm Thử Toàn Diện & Lời Thoại Demo — NovaPay

Tài liệu này phục vụ đồng thời hai mục tiêu:
1. **Quay video demo toàn bộ chức năng:** Chạy lần lượt từ Phần 1 đến Phần 3 để ghi hình đầy đủ cả phân hệ **Nhân viên ngân hàng (`OFFICER`)** và **Khách hàng (`CUSTOMER`)**, kèm sẵn lời thoại cho từng thao tác ấn.
2. **Demo trực tiếp trước lớp / giảng viên (8–10 phút):** Dùng timeline rút gọn ở **Phần 4**, kết hợp bảng xử lý câu hỏi/ca biên ở **Phần 3** và xử lý sự cố ở **Phần 5**.

> **Lưu ý bố cục trình bày:** Trong mỗi ca kiểm thử:
> - **Thao tác ấn:** Ghi đúng từng nút bấm, tab, ô nhập, hộp thoại đang hiển thị trên ứng dụng.
> - **Quan sát kết quả:** Những thay đổi trên giao diện cần đối chiếu để chứng minh tính đúng đắn.
> - **Lời thoại:** Câu nói gợi ý ngắn gọn, tự nhiên, làm rõ giá trị kỹ thuật ngay lúc tay thao tác.

---

## 0. Chuẩn Bị Trước Khi Quay Video / Demo Trước Lớp

### 0.1 Thiết bị & Tài khoản vận hành

Dùng **một điện thoại Android** và luân phiên đăng nhập hai vai trò. Sau mỗi lần chuyển vai trò, đăng xuất tài khoản hiện tại rồi kiểm tra tên và màn hình đích của tài khoản mới.

| Vai trò | Tài khoản demo | Email cấu hình | Mật khẩu mặc định | Dữ liệu sử dụng |
| --- | --- | --- | --- | --- |
| `OFFICER` | **Officer — Trần Minh Quân** | `SEED_OFFICER_EMAIL` (`server/.env`) | `NovaPay@Officer2026` | Quản lý khách hàng, duyệt eKYC, lãi suất, nhật ký kiểm toán |
| `CUSTOMER` | **Khách hàng 3 — Nguyễn Văn Duy** | `SEED_MEMBER_3_EMAIL` (`server/.env`) | `NovaPay@2026` | Thanh toán `1001000003`, tiết kiệm `2001000003`, khoản vay `3001000003` |

**Thứ tự chạy.** Chuẩn bị cả hai tài khoản bằng [APK debug hiện tại](app/build/outputs/apk/debug/app-debug.apk) và đặt tên bản nộp là `NovaPay-debug.apk`. Đăng nhập thành công một lần cho từng tài khoản để lưu Đăng nhập nhanh demo. Sau đó làm `NV-01`–`NV-07` → `KH-01`–`KH-04` → luân phiên ba lượt ở `KH-05` → `KH-06`–`KH-21` → thử khóa và mở khóa ở `KH-22`. Làm các ca biên sau cùng, đặc biệt là khóa PIN. Nếu Duy đang chờ duyệt eKYC, hoàn thành `NV-04`–`NV-05` trước các giao dịch.

**Ghi kết quả.** Mỗi ca ghi Đạt, Chưa đạt hoặc Chưa kiểm thử, kèm ngày, tên APK và kết quả quan sát. Chỉ xác nhận những bước đã chạy. Nguyễn Thành Đạt chỉ là người nhận tiền mẫu trong kịch bản chính. Hồ sơ mới ở `NV-03` dùng để kiểm thử thao tác của Officer.

### 0.2 Kiểm tra hạ tầng trước giờ G

- [ ] **Đánh thức Backend Render:** Mở `https://novapay-api-3xco.onrender.com/health` trên trình duyệt, chờ phản hồi `200` `{"ok":true}` trước khi bắt đầu quay/thuyết trình (gói Free có thể mất ~50–60 giây ở request đầu tiên). Giữ sẵn tab **Logs** trên Render Dashboard nếu cần giải thích backend.
- [ ] **Firebase Console:** Mở sẵn [Firebase Console](https://console.firebase.google.com/project/novapay-71326/overview) để có thể đối chiếu realtime `users`, `accounts`, `ledger`, `audit_logs` khi giảng viên hỏi.
- [ ] **Hộp thư Gmail:** Mở sẵn tab Gmail của tài khoản `SEED_MEMBER_3_EMAIL` trên máy tính hoặc hộp thư trên chính điện thoại để lấy **OTP 6 số** qua Brevo. Nếu dùng cùng máy, chuyển sang hộp thư rồi quay lại NovaPay trước khi mã hết hạn (kiểm tra cả *Hộp thư đến* và *Quảng cáo / Spam*). Khi quay màn hình, che/cắt đoạn hiển thị mật khẩu và hộp thư riêng tư.
- [ ] **Cài APK và cấp quyền trên điện thoại:** Đảm bảo quyền **Thông báo**, **Camera**, **Vị trí** được bật; điện thoại đã thiết lập **vân tay / khóa màn hình** để demo `BiometricPrompt` và **Đăng nhập nhanh bằng Sinh trắc học**.
- [ ] **Ảnh mẫu trong thư viện điện thoại:** Lưu sẵn 1 ảnh đại diện đẹp trong thư viện máy để test chức năng **Đổi ảnh đại diện** bằng Android Photo Picker.
- [ ] **In mã QR ra giấy hoặc hiển thị trên màn hình máy tính:** Tạo 1 mã QR chế độ **Văn bản (Text)** chứa một trong hai chuỗi sau (độ sáng màn hình cao, viền trắng rõ):

```text
1001000002
```

Hoặc QR dạng DeepLink điền sẵn số tiền & nội dung:

```text
novapay://transfer?accountNumber=1001000002&bankCode=NOVAPAY&amount=100000&note=Demo%20QR%20NovaPay
```

### 0.3 Bảng dữ liệu kiểm thử nhanh

| Nhóm | Dữ liệu chuẩn dùng khi demo |
| --- | --- |
| **Nguồn tiền chính** | Checking `1001000003` (số dư seed `50.000.000 ₫`, hạn mức mặc định `50.000.000 ₫/lần`, `200.000.000 ₫/ngày`) |
| **Chuyển nội bộ** | `1001000002` — **Nguyễn Thành Đạt** (`100.000 ₫` cho OTP chuẩn; `6.000.000 ₫` cho bảo mật 3 lớp) |
| **Chuyển liên ngân hàng** | **Vietcombank (`VCB`)** — STK `0071000889911` — **Trần Văn Bình** (đã có sẵn trong danh bạ `Anh Bình VCB`) |
| **Thẻ Stripe Test (Thành công)** | Số thẻ `4242 4242 4242 4242` · Hạn `12/34` · CVC `123` · ZIP `70000` (số tiền gợi ý `200.000 ₫`) |
| **Thẻ Stripe Test (Từ chối)** | Số thẻ `4000 0000 0000 0002` · Hạn `12/34` · CVC `123` · ZIP `70000` |
| **Hóa đơn Điện (`EVN TP.HCM`)** | `PE0100001234` (`850.000 ₫`, `UNPAID`) · `PE0100009999` (`6.200.000 ₫`, `UNPAID` — kích hoạt 3 lớp `> 5 triệu`) |
| **Hóa đơn Nước (`SAWACO Nhà Bè`)** | `NU0700005678` (`240.000 ₫`, `UNPAID`) · `NU0700008888` (`195.000 ₫`, `PAID`) |
| **Nạp tiền điện thoại** | `0902000001` · Nhà mạng **Viettel** · Mệnh giá `100.000 ₫` |
| **Dịch vụ số (4 tab)** | Xem phim: **Vé xem phim CGV IMAX (2D/3D)** (`150.000 ₫`/vé); ngoài ra có vé máy bay SGN–HAN/DAD, khách sạn Đà Lạt/Phú Quốc, NovaAudio Pro, NovaWatch Ultra |
| **Mở sổ tiết kiệm** | Nguồn `1001000003` · `5.000.000 ₫` · Kỳ hạn `6 tháng` |
| **Khoản vay thế chấp** | `3001000003` (`MORTGAGE` — dư nợ seed `300.000.000 ₫`, kỳ trả `5.500.000 ₫`/tháng) |
| **Bản đồ GPS** | Dùng GPS thật. Nếu ở xa khu vực chi nhánh, ghi kết quả không có điểm gần. Từ chối quyền Vị trí để kiểm tra nhánh vị trí mặc định khi không lấy được tọa độ. |

### 0.4 Lưu ý thứ tự quan trọng khi quay toàn bộ

- **Smart PIN 6 số** là điều kiện bắt buộc cho **giao dịch `> 5.000.000 ₫`** (`PIN_REQUIRED`), **đổi ảnh khuôn mặt eKYC** và **xác nhận mở/tất toán tiết kiệm** (khi đã bật PIN). Trong kịch bản bên dưới, ca thiết lập Smart PIN (`KH-04`) nằm ngay đầu Phần 2, **trước** toàn bộ các giao dịch giá trị cao.
- **Ảnh eKYC gốc của Khách hàng 3 (`Nguyễn Văn Duy`):** Nếu đang là ảnh mẫu seed 1×1 pixel, hãy thực hiện bước **Chụp hộ eKYC tại quầy + Phê duyệt** (ca `NV-04`, `NV-05`) bằng chính khuôn mặt của người demo **trước** khi chạy `FaceCheck > 5 triệu` hoặc `Đổi ảnh eKYC`, nếu không server sẽ chặn đúng thiết kế bằng mã lỗi `EKYC_FACE_NOT_FOUND`.

---

## Lời Mở Đầu Video / Bài Trình Bày Trước Lớp

> **Lời thoại mở đầu:**
> *"Xin chào thầy cô và các bạn. Hôm nay em xin trình bày và demo dự án **NovaPay** — ứng dụng Ngân hàng số toàn diện trên Android viết hoàn toàn bằng Java 17 theo kiến trúc Clean Architecture + MVVM, kết nối song song Firebase Realtime và Backend Node.js/TypeScript.*
> *Hệ thống phục vụ hai phân hệ tách biệt là **Nhân viên ngân hàng (Officer)** và **Khách hàng (Customer)** với cơ chế bảo mật đa lớp, giao dịch nguyên tử ACID và tích hợp thanh toán thẻ quốc tế Stripe, xác thực khuôn mặt AI Gemini, bản đồ chỉ đường OpenRouteService cùng Trợ lý ảo cá nhân hóa.*
> *Sau đây em xin phép đi qua đầy đủ các tính năng từ cổng Quản trị Officer trước, sau đó chuyển sang trải nghiệm trọn vẹn của Khách hàng."*

---

## Phần 1: Xác Thực & Phân Hệ Nhân Viên Ngân Hàng (`OFFICER`) — Trên cùng điện thoại

### `NV-01` · Màn hình Đăng nhập, Quên mật khẩu & Đăng nhập nhanh Officer

- **Thao tác ấn:**
  1. Mở ứng dụng **NovaPay** trên điện thoại để thấy màn hình **Đăng nhập NovaPay**.
  2. *(Tùy chọn kiểm tra nhanh)* Nhập sai mật khẩu bất kỳ → ấn **Đăng nhập** để thấy thông báo lỗi; sau đó ấn **Quên mật khẩu?** → hộp thoại **Đặt lại mật khẩu đăng nhập** mở ra → kiểm tra ô email → ấn **Hủy** (hoặc nhập email demo của mình rồi ấn **Gửi liên kết đặt lại** nếu muốn minh họa gửi email reset mật khẩu).
  3. Ấn nút **Đăng nhập nhanh demo** → danh sách chọn tài khoản hiện lên → chạm **Nhân viên ngân hàng (Officer)**.
  4. Nếu là lần đầu thiết lập trên máy: hộp thoại **Thiết lập đăng nhập nhanh** hiện email Officer → nhập `NovaPay@Officer2026` → ấn **Đăng nhập và lưu**. *(Từ lần thứ hai trở đi, chỉ cần chọn là tự động đăng nhập; khi cần xóa mật khẩu demo đã lưu trên máy thì mở hộp thoại chọn tài khoản và ấn **Xóa đăng nhập đã lưu**).*
- **Quan sát kết quả:** Ứng dụng nhận diện Custom Claim `role = OFFICER`, điều hướng vào **Bảng điều khiển Nhân viên** (`OfficerDashboardFragment`) với vai trò **Nhân viên Ngân hàng (Officer)**.
- **Lời thoại:**
  > *"Đây là màn hình đăng nhập của NovaPay. Ứng dụng hỗ trợ đăng nhập truyền thống qua Firebase Auth, khôi phục mật khẩu qua email, đăng nhập nhanh bằng sinh trắc học, và ở bản debug nhóm em bổ sung nút **Đăng nhập nhanh demo** lưu thông tin mã hóa bằng Android Keystore để chuyển đổi nhanh giữa Officer và các tài khoản khách hàng mà không mất thời gian gõ tay.*
  > *Bây giờ em chọn đăng nhập vào tài khoản **Nhân viên ngân hàng (Officer)** — anh Trần Minh Quân."*

---

### `NV-02` · Bảng điều khiển Nhân viên (`OfficerDashboardFragment`) & Nhật ký kiểm toán

- **Thao tác ấn:**
  1. Quan sát 3 thẻ KPI phía trên: **Khách hàng**, **Chờ eKYC**, **GD hôm nay**.
  2. Ấn biểu tượng **Làm mới** (mũi tên xoay tròn trên thanh tiêu đề góc trên bên phải).
  3. Cuộn xuống xem mục **Hậu kiểm FaceCheck (> 5 triệu)** (hiển thị badge số ca chờ kiểm và nút **Mở duyệt eKYC & Hậu kiểm**).
  4. Cuộn xuống **Nhật ký kiểm toán** → chạm vào 1 dòng bất kỳ (ví dụ *Cập nhật lãi suất* hoặc *Duyệt hồ sơ eKYC*).
  5. Trong BottomSheet chi tiết hiện ra, ấn **Xem dữ liệu kỹ thuật** → xem xong ấn **Ẩn dữ liệu kỹ thuật** rồi vuốt xuống đóng BottomSheet.
- **Quan sát kết quả:** Các số liệu KPI tải đúng từ Firestore, BottomSheet hiển thị rõ người thực hiện, đối tượng, trạng thái chuyển đổi (`Trạng thái: ... → ...`) và JSON chi tiết kỹ thuật (`audit_logs`).
- **Lời thoại:**
  > *"Giao diện đầu tiên của Officer là **Bảng điều khiển Nhân viên**, hiển thị theo thời gian thực tổng số khách hàng, số hồ sơ eKYC đang chờ duyệt và số lượng giao dịch phát sinh trong ngày.*
  > *Bên dưới là khu vực **Hậu kiểm FaceCheck** dành cho các giao dịch trên 5 triệu đồng cần rà soát thủ công, và **Nhật ký kiểm toán (Audit Logs)** ghi vết toàn bộ thao tác nhạy cảm của nhân viên. Khi chạm vào một bản ghi bất kỳ, Officer có thể xem tóm tắt nghiệp vụ lẫn dữ liệu kỹ thuật chi tiết để phục vụ kiểm toán."*

---

### `NV-03` · Tìm kiếm & Tạo khách hàng mới (`CustomerManagementFragment` → `CreateCustomerFragment`)

- **Thao tác ấn:**
  1. Từ **Bảng điều khiển Nhân viên**, chạm thẻ **Khách hàng** (`Tra cứu, khóa/mở & tạo mới`).
  2. Tại màn **Quản lý khách hàng**, gõ `"Duy"` hoặc `"1001"` / SĐT / CCCD vào ô **Tìm theo tên, email, SĐT hoặc CCCD** để kiểm tra lọc tức thì → sau đó ấn nút **`X`** xóa từ khóa tìm kiếm.
  3. Ấn nút tròn nổi **`+`** (FAB màu xanh ngọc góc dưới bên phải) để mở màn **Tạo khách hàng mới**.
  4. Nhập dữ liệu hợp lệ (ví dụ một email thử nghiệm mới chưa tồn tại):
     - **Họ và tên:** `Lê Hoàng Minh`
     - **Email đăng nhập:** một địa chỉ email thử nghiệm do nhóm quản lý, chưa có trên Firebase
     - **Số điện thoại:** `0909888777`
     - **Số CMND / CCCD (9 hoặc 12 số):** `079204009988`
     - **Ngày sinh (YYYY-MM-DD):** `2001-09-15`
     - **Địa chỉ liên hệ:** `19 Nguyễn Hữu Thọ, Quận 7, TP.HCM`
     - **Mật khẩu khởi tạo (tối thiểu 6 ký tự):** `NovaPay@2026`
  5. Ấn nút **Tạo tài khoản khách hàng**.
- **Quan sát kết quả:** Hiện Snackbar `Đã tạo khách hàng thành công (UID: ...)`. Quay lại **Quản lý khách hàng**, hồ sơ **Lê Hoàng Minh** xuất hiện ngay với trạng thái `Hoạt động` và `eKYC: Chưa nộp`; Backend đồng thời cấp sẵn 1 tài khoản thanh toán `CHECKING` mặc định và ghi 1 bản ghi **Tạo khách hàng** vào `audit_logs`.
- **Lời thoại:**
  > *"Tiếp theo là phân hệ **Quản lý khách hàng**. Officer có thể tìm kiếm nhanh khách hàng theo tên, email, số điện thoại hoặc CCCD.*
  > *Để mở tài khoản tại quầy cho khách hàng mới, em nhấn nút **`+`**. Lưu ý toàn bộ việc tạo user trên Firebase Auth, gán Custom Claim `CUSTOMER`, khởi tạo hồ sơ và cấp ví thanh toán mặc định đều được xử lý tập trung trên Backend Server qua REST API có kiểm tra quyền Officer, qua API có phân quyền.*
  > *Nhấn **Tạo tài khoản khách hàng**, hồ sơ mới đã xuất hiện ngay trong danh sách theo thời gian thực."*

---

### `NV-04` · Sửa thông tin hồ sơ & Chụp hộ eKYC tại quầy

- **Thao tác ấn:**
  1. Tìm khách hàng vừa tạo (`Lê Hoàng Minh`) hoặc tìm **Nguyễn Văn Duy** (nếu cần cập nhật ảnh eKYC thật của người demo).
  2. Trên card khách hàng **Lê Hoàng Minh**, ấn **Sửa hồ sơ** → sửa **Địa chỉ liên hệ** (thêm chữ `Tân Phong,`) → ấn **Lưu thay đổi**.
  3. Tiếp theo, ấn nút **Chụp hộ eKYC tại quầy** trên card khách hàng cần chụp *(khuyến nghị: thực hiện bước này cho **Nguyễn Văn Duy** nếu hồ sơ đó đang giữ ảnh mẫu seed 1×1, hoặc trên khách hàng vừa tạo **Lê Hoàng Minh**)*.
  4. Cấp quyền **Camera** nếu app hỏi → nếu muốn quay bằng camera trước cho tiện khi tự demo, ấn nút **Đổi camera** góc trên bên phải (`CameraX` mặc định mở camera sau khi chụp tại quầy).
  5. Đưa khuôn mặt vào khung oval, nhìn thẳng và mở rõ cả hai mắt → quan sát dòng hướng dẫn chuyển màu xanh thành **`Khuôn mặt hợp lệ! Nhấn nút để chụp ngay.`** → ấn **Chụp & Gửi eKYC**.
- **Quan sát kết quả:** App nén ảnh JPEG dưới `200KB`, gửi lên Server, thông báo `Đã gửi ảnh eKYC thành công! Hồ sơ đang chờ duyệt.` (hoặc quay lại màn trước kèm thông báo đã nhận kết quả chụp hộ tại quầy). Trạng thái eKYC của khách hàng chuyển thành `PENDING`.
- **Lời thoại:**
  > *"Officer có thể cập nhật thông tin liên hệ qua nút **Sửa hồ sơ**, và đặc biệt hỗ trợ **Chụp hộ eKYC tại quầy** cho khách hàng.*
  > *Ở màn hình camera này, ứng dụng tích hợp **CameraX** kết hợp **Google ML Kit Face Detection** ngay trên thiết bị: hệ thống kiểm tra đúng một khuôn mặt trong khung, hai mắt mở và góc đầu nhìn thẳng chính diện. Khi camera báo khuôn mặt hợp lệ, nút **Chụp & Gửi eKYC** mới sáng lên. Ảnh được nén dưới 200KB gửi lên Server và đưa hồ sơ vào hàng đợi chờ duyệt."*

---

### `NV-05` · Thẩm định & Duyệt eKYC (`OfficerEkycReviewFragment`)

- **Thao tác ấn:**
  1. Quay lại **Bảng điều khiển Nhân viên** (hoặc nhấn biểu tượng quay lại `<` trên Toolbar).
  2. Chạm thẻ **Duyệt eKYC** (`Đối chiếu & chụp hộ tại quầy`).
  3. Tại màn **Duyệt eKYC & Hậu kiểm**, bấm lần lượt qua 3 chip lọc phía trên: **Chờ duyệt**, **Chưa xác minh**, **Hậu kiểm FaceCheck** để xem cách phân loại hàng đợi, rồi chọn lại **Chờ duyệt**.
  4. Chạm trực tiếp vào ảnh khuôn mặt (`Chạm ảnh để phóng to`) để mở hộp thoại **Kiểm tra ảnh khuôn mặt** phóng to → ấn **Đóng**.
  5. *(Tùy chọn minh họa Từ chối trước)* Có thể ấn **Từ chối** trên hồ sơ thử nghiệm **Lê Hoàng Minh** → xác nhận **Từ chối** → sang chip **Chưa xác minh** thấy badge `eKYC: Từ chối`. Sau đó chụp lại hoặc duyệt trên **Nguyễn Văn Duy** / hồ sơ **Chờ duyệt** chính: ấn **Duyệt** → hộp thoại **Phê duyệt eKYC?** → ấn **Duyệt**.
- **Quan sát kết quả:** Snackbar `Đã phê duyệt eKYC cho khách hàng.` hiện lên; hồ sơ chuyển sang `VERIFIED`, đồng thời hệ thống tự phát sinh thông báo eKYC gửi tới tài khoản khách hàng và ghi Audit Log **Duyệt hồ sơ eKYC**.
- **Lời thoại:**
  > *"Tại màn **Duyệt eKYC & Hậu kiểm**, Officer quản lý 3 hàng đợi: hồ sơ **Chờ duyệt**, hồ sơ **Chưa xác minh** và các giao dịch cần **Hậu kiểm FaceCheck**.*
  > *Officer có thể chạm trực tiếp vào ảnh để phóng to kiểm tra chất lượng, chọn **Từ chối** để yêu cầu chụp lại hoặc bấm **Duyệt** để xác minh.*
  > *Ngay khi bấm **Duyệt**, trạng thái eKYC của khách hàng chuyển sang `VERIFIED` theo thời gian thực, mở khóa toàn bộ chức năng giao dịch tài chính và đẩy thông báo kết quả về máy khách hàng."*

---

### `NV-06` · Quản lý biểu lãi suất tiết kiệm (`InterestRateManagementFragment`)

- **Thao tác ấn:**
  1. Quay lại **Bảng điều khiển Nhân viên** → chạm thẻ **Lãi suất** (`Bảng lãi suất tiết kiệm`).
  2. Quan sát danh sách các kỳ hạn đang cấu hình (`Không kỳ hạn` 0T `0.50%`, `1T` `3.50%`, `3T` `4.20%`, `6T` `5.20%`, `12T` `6.00%`, `24T` `6.50%`).
  3. Chạm vào dòng **Kỳ hạn 6 tháng** trong danh sách → form phía trên tự điền `Kỳ hạn (tháng)` = `6` và `Lãi suất năm (%/năm)` = `5.20`.
  4. Sửa ô **Lãi suất năm (%/năm)** thành `5.40` → ấn **Lưu lãi suất**.
  5. *(Nhớ khôi phục về `5.20` sau khi xong Phần 2 hoặc sau buổi demo).*
- **Quan sát kết quả:** Snackbar `Đã lưu mức lãi suất và ghi nhật ký kiểm toán.`, danh sách cập nhật ngay thành `5.40 %/năm`. Lãi dự kiến trên sổ tiết kiệm kỳ hạn 6 tháng của khách hàng cũng sẽ tự cập nhật theo thời gian thực.
- **Lời thoại:**
  > *"Phân hệ quản trị tiếp theo là **Quản lý lãi suất tiết kiệm**. Khi em chạm vào dòng kỳ hạn 6 tháng, biểu mẫu tự điền sẵn thông số. Em điều chỉnh lãi suất từ `5,20%` lên `5,40%/năm` và nhấn **Lưu lãi suất**.*
  > *Thay đổi này có hiệu lực tức thì toàn hệ thống: lát nữa ở phía Khách hàng, màn hình chi tiết sổ tiết kiệm và màn hình mở sổ mới sẽ tự động tính lại tiền lãi theo thời gian thực qua Firestore listener, đồng thời lưu vết vào Nhật ký kiểm toán."*

---

### `NV-07` · Bản đồ Chi nhánh & ATM phía Officer + Đăng xuất

- **Thao tác ấn:**
  1. Quay lại **Bảng điều khiển Nhân viên** → chạm thẻ **Chi nhánh & ATM** (`Bản đồ mạng lưới NovaPay`).
  2. Quan sát bản đồ chi nhánh/ATM tải đầy đủ → ấn nút quay lại `<` trên Toolbar.
  3. Trên **Bảng điều khiển Nhân viên**, ấn biểu tượng **Đăng xuất** góc trên bên phải → hộp thoại **Đăng xuất tài khoản?** → ấn **Đăng xuất**.
- **Lời thoại:**
  > *"Cổng Officer cũng tích hợp chung màn hình **Bản đồ Chi nhánh & ATM** để nhân viên tra cứu mạng lưới giao dịch. Sau khi hoàn tất các nghiệp vụ quản trị, Officer nhấn **Đăng xuất** để kết thúc phiên an toàn."*

---

## Phần 2: Phân Hệ Khách Hàng (`CUSTOMER`) & Tích Hợp Chéo — Trên cùng điện thoại

### Nhóm A · Đăng Nhập, Trang Chủ, Hồ Sơ & Bảo Mật

#### `KH-01` · Đăng nhập Khách hàng & Định danh eKYC lần đầu *(nếu dùng tài khoản chưa VERIFIED)*

- **Thao tác ấn:**
  1. Mở ứng dụng trên điện thoại → ấn **Đăng nhập nhanh demo** → chọn **Khách hàng 3** (`Nguyễn Văn Duy`). Nếu lần đầu trên máy, nhập `NovaPay@2026` → ấn **Đăng nhập và lưu**.
  2. Khi hệ thống hỏi quyền **Thông báo** (`POST_NOTIFICATIONS`), chọn **Cho phép**.
  3. *(Nếu dùng tài khoản `Khách hàng 3` chưa duyệt để demo eKYC lần đầu: trên Trang chủ sẽ thấy banner màu vàng `Chưa định danh khuôn mặt eKYC` / nút **Định danh ngay**; nhấn nút đó, đưa khuôn mặt vào khung và chụp → nhấn **Chụp & Gửi eKYC**, banner đổi sang `Hồ sơ eKYC đang chờ duyệt` rồi đăng xuất, đăng nhập Officer để duyệt theo `NV-05`. Sau đó đăng nhập lại Duy).*
- **Quan sát kết quả:** Đăng nhập thành công vào **Trang chủ NovaPay** (`CustomerHomeFragment`), thanh điều hướng dưới đáy hiển thị 4 tab: **Trang chủ**, **Chuyển tiền**, **Lịch sử**, **Cá nhân**.
- **Lời thoại:**
  > *"Bây giờ em chuyển sang giao diện **Khách hàng** trên điện thoại với tài khoản của **Nguyễn Văn Duy** (`VERIFIED`). Ngay khi vào Trang chủ, ứng dụng xin quyền thông báo hệ thống để đẩy cảnh báo biến động số dư theo thời gian thực."*

---

#### `KH-02` · Trang chủ Tổng quan, Biểu đồ Thu/Chi & Chi tiết 3 dòng Tài khoản (`Checking`, `Saving`, `Mortgage`)

- **Thao tác ấn:**
  1. Tại **Trang chủ NovaPay**, ấn biểu tượng con mắt (**Ẩn hoặc hiện số dư**) ở thẻ **Tổng tài sản khả dụng** để ẩn số dư (`•••••••• ₫`), ấn lại một lần nữa để hiện số dư.
  2. Cuộn xuống xem **Danh sách tài khoản** và **Biến động thu chi tháng …** (biểu đồ cột `MPAndroidChart` so sánh **Tiền vào** và **Tiền ra**).
  3. Chạm vào thẻ **Tài khoản thanh toán (`1001000003`)**:
     - Xem số dư, **Hạn mức / giao dịch**, **Hạn mức / ngày**.
     - Ấn **Sao chép** cạnh số tài khoản (`Đã sao chép số tài khoản: 1001000003`).
     - Xem **Mã QR nhận tiền cá nhân** (tự sinh theo chuẩn ISO/IEC 18004) và 3 nút tác vụ: **Chuyển tiền ngay**, **Xem sổ cái giao dịch**, **Quản lý hạn mức & Khóa tạm thời**.
     - Ấn **Quay lại**.
  4. Chạm vào thẻ **Tài khoản tiết kiệm (`2001000003`)**: xem **Tiền gốc gửi ban đầu**, **Kỳ hạn gửi** (`12 tháng`), **Lãi suất hiện hành**, **Tiền lãi dự kiến hàng tháng** và nút **Tất toán sổ tiết kiệm** / **Mở thêm sổ tiết kiệm mới** → ấn **Quay lại**.
  5. Chạm vào thẻ **Khoản vay thế chấp (`3001000003`)**: xem **Tổng hạn mức giải ngân**, **Dư nợ gốc còn lại**, **Số tiền trả định kỳ** (seed `5.500.000 ₫` mỗi tháng, đối chiếu số app đang hiển thị), **Ngày đến hạn tiếp theo** và nút **Thanh toán kỳ hạn** → ấn **Quay lại**.
- **Quan sát kết quả:** Cả 3 dòng tài khoản hiển thị đầy đủ dữ liệu chính xác đến từng đồng (`long` VND), QR code sắc nét, nút ẩn/hiện số dư đồng bộ xuống từng thẻ tài khoản.
- **Lời thoại:**
  > *"Tại **Trang chủ**, khách hàng theo dõi nhanh tổng tài sản với nút ẩn/hiện số dư đảm bảo riêng tư, lưới dịch vụ nhanh và biểu đồ cột **Biến động thu chi** trong tháng.*
  > *NovaPay quản lý trọn vẹn 3 dòng sản phẩm ngân hàng gồm **Tài khoản thanh toán (`Checking`)** có sẵn mã QR nhận tiền chuẩn quốc tế được sinh trực tiếp ở client không cần gọi mạng, **Tài khoản tiết kiệm (`Saving`)** tính lãi dự kiến tự động theo biểu lãi suất hiện hành, và **Khoản vay thế chấp (`Mortgage`)** hiển thị rõ dư nợ gốc và kỳ thanh toán sắp tới."*

---

#### `KH-03` · Hồ sơ Cá nhân (`ProfileFragment`) — Đổi ảnh đại diện từ thư viện & Cập nhật liên hệ

- **Thao tác ấn:**
  1. Chọn tab **Cá nhân** trên thanh điều hướng dưới đáy (hoặc icon hình người góc trên Trang chủ).
  2. Quan sát **Thông tin định danh** (`Email`, `Số CCCD/CMND`, `Ngày sinh`, badge `Đã xác thực eKYC`).
  3. Ấn **Đổi ảnh đại diện** (hoặc chạm trực tiếp vào vòng tròn ảnh đại diện):
     - Lần thử hủy: khi bộ chọn ảnh hệ thống mở lên, bấm quay lại/hủy chọn → xác nhận ảnh cũ vẫn giữ nguyên.
     - Lần đổi thật: ấn **Đổi ảnh đại diện** → chọn 1 ảnh trong thư viện máy.
  4. Xuống mục **Thông tin liên hệ** → sửa nhẹ ô **Địa chỉ cư trú** → ấn **Lưu thông tin**.
  5. Chuyển qua tab **Trang chủ** rồi quay lại tab **Cá nhân** để kiểm tra ảnh đại diện và thông tin mới đã lưu bền vững.
- **Quan sát kết quả:** Hiện Snackbar `Đã cập nhật ảnh đại diện thành công.` và `Đã cập nhật thông tin liên hệ thành công.`; rời màn và quay lại vẫn giữ nguyên ảnh đại diện và địa chỉ mới.
- **Lời thoại:**
  > *"Trong màn **Hồ sơ cá nhân**, khách hàng có thể xem thông tin định danh CCCD/ngày sinh ở chế độ chỉ đọc để chống giả mạo, chỉ cho phép tự cập nhật **Số điện thoại** và **Địa chỉ cư trú**.*
  > *Để thay đổi ảnh đại diện, nhóm em tích hợp **Android Photo Picker** cho phép chọn trực tiếp ảnh từ thư viện máy mà không cần xin quyền đọc toàn bộ bộ nhớ, ảnh được nén gọn rồi đồng bộ lên Firestore."*

---

#### `KH-04` · Trung tâm Bảo mật (`SecuritySettingsFragment`) — Smart PIN 6 số, Đăng nhập Sinh trắc học & Đổi mật khẩu

- **Thao tác ấn:**
  1. Tại **Cá nhân**, ấn nút **Cài đặt Bảo mật & Đổi mật khẩu** để mở **Trung tâm Bảo mật**.
  2. **Thiết lập Smart PIN 6 số:**
     - Cuộn tới card **Mã PIN giao dịch 6 số (Smart PIN)** (nếu đang là `Chưa thiết lập`: chỉ hiện 2 ô nhập mới; nếu `Đã thiết lập`: hiện thêm ô **Mã PIN hiện tại**).
     - Nhập **Mã PIN mới (6 chữ số)**: ví dụ `123456` (hoặc `258013` để demo an toàn hơn), **Nhập lại mã PIN mới** giống hệt → ấn **Lưu mã PIN giao dịch**.
  3. **Kích hoạt Đăng nhập nhanh bằng Sinh trắc học:**
     - Cuộn tới card **Đăng nhập nhanh bằng Sinh trắc học** → gạt công tắc **Kích hoạt vân tay / khuôn mặt khi đăng nhập**.
     - Hộp thoại **Xác nhận kích hoạt Sinh trắc học** hiện ra → nhập mật khẩu hiện tại (`NovaPay@2026`) → ấn **Tiếp tục xác thực** → xác thực vân tay / khóa màn hình thiết bị (`BiometricPrompt`).
     - *(Kiểm chứng ngay)* Ấn **Quay lại** → ấn **Đăng xuất** ở trang Cá nhân → tại màn **Đăng nhập NovaPay**, quan sát nút **Đăng nhập bằng Sinh trắc học** đã xuất hiện → bấm nút đó và quét vân tay để đăng nhập lại trong 1 chạm!
  4. **Giới thiệu Đổi mật khẩu đăng nhập:**
     - Quay lại **Cá nhân → Cài đặt Bảo mật & Đổi mật khẩu**, chỉ vào mục đầu tiên **Đổi mật khẩu đăng nhập** (`Mật khẩu hiện tại`, `Mật khẩu mới`, `Xác nhận mật khẩu mới` → **Cập nhật mật khẩu**). *(Khi quay demo chung không cần đổi pass tài khoản chính để tránh lệch với bảng tài khoản demo; kiểm thử riêng trên Duy theo `B-07` khi nhóm có thể khôi phục mật khẩu demo)*.
- **Quan sát kết quả:**
  - Badge Smart PIN chuyển sang `Đã thiết lập` (`HMAC-SHA256` lưu tách biệt trong `user_secrets/{uid}` ở server, client không đọc được).
  - Sau khi bật sinh trắc học, mật khẩu đăng nhập nhanh được mã hóa `AES-256/GCM` trong `AndroidKeyStore`, đăng nhập 1 chạm hoạt động mượt mà.
- **Lời thoại:**
  > *"Đây là **Trung tâm Bảo mật** của NovaPay gồm 5 lớp kiểm soát:*
  > *Thứ nhất, thiết lập **Smart PIN 6 số** dùng để xác nhận các giao dịch nhạy cảm, mở/tất toán tiết kiệm và mở khóa hạn mức. Mã PIN này được băm bằng `HMAC-SHA256` và cất trong collection bảo mật riêng trên Server, chặn client đọc ghi hoàn toàn.*
  > *Thứ hai, **Đăng nhập nhanh bằng Sinh trắc học**: khi gạt công tắc và nhập mật khẩu xác nhận, thông tin đăng nhập được mã hóa AES-256 thông qua `AndroidKeyStore`. Ngay khi em đăng xuất ra ngoài, nút **Đăng nhập bằng Sinh trắc học** đã hiện lên, chỉ cần chạm vân tay là vào lại ứng dụng tức thì."*

---

#### `KH-05` · Đổi ảnh khuôn mặt eKYC (Xác thực PIN trước camera + Đối chiếu mặt cũ + Officer duyệt lại)

- **Thao tác ấn:**
  1. Trong **Trung tâm Bảo mật**, cuộn xuống mục **Định danh khuôn mặt (eKYC)** → ấn nút **Đổi ảnh khuôn mặt eKYC**.
  2. Hộp thoại **Xác thực bằng Mã PIN giao dịch** mở ra *(chỉ mở camera sau khi Server xác nhận đúng PIN)*:
     - *(Thử sai 1 lần để minh họa bảo vệ)* Nhập PIN sai `000000` → ấn **Xác nhận & Mở camera** → thấy báo lỗi sai PIN, camera **không** mở.
     - Nhấn lại **Đổi ảnh khuôn mặt eKYC** → nhập đúng Smart PIN 6 số vừa tạo → ấn **Xác nhận & Mở camera**.
  3. Màn hình **Đổi ảnh khuôn mặt eKYC** mở camera trước → đưa chính chủ khuôn mặt vào khung oval đến khi hiện chữ xanh **`Khuôn mặt hợp lệ! Nhấn nút để chụp ngay.`** → ấn **Xác thực & Gửi duyệt lại**.
  4. Quan sát thông báo trên điện thoại: `Ảnh mới đã khớp khuôn mặt cũ và chuyển về chờ nhân viên xét duyệt lại.` Trạng thái eKYC trên app chuyển sang `Đang chờ duyệt eKYC` (nút đổi bị khóa tạm thành `Đang chờ duyệt eKYC`).
  5. **Đăng xuất Duy, đăng nhập Officer trên cùng điện thoại.** Mở **Duyệt eKYC** → thấy hồ sơ **Nguyễn Văn Duy** ở tab **Chờ duyệt** → ấn **Duyệt** → xác nhận **Duyệt**.
  6. Đăng xuất Officer rồi đăng nhập lại **Khách hàng 3**: mở **Thông báo** (hoặc tải lại Hồ sơ) thấy kết quả duyệt eKYC trở lại `Đã xác thực eKYC` và đọc thông báo kết quả. *(Trong lượt kiểm thử đầy đủ, có thể gửi thêm một lượt nữa và đổi sang Officer để **Từ chối**, rồi đăng nhập lại Duy để chứng minh hệ thống tự khôi phục trạng thái `VERIFIED` cùng ảnh đã xác minh trước đó — không làm mất eKYC cũ của khách hàng).*
- **Lời thoại:**
  > *"Tính năng **Đổi ảnh khuôn mặt eKYC** được bảo vệ theo quy trình hai lớp nghiêm ngặt: khách hàng phải xác thực đúng **Smart PIN giao dịch** trên Server thì ứng dụng mới cho phép mở camera — như thầy cô thấy vừa rồi khi em nhập sai PIN, camera hoàn toàn không được mở.*
  > *Sau khi qua PIN, camera mở lên, kiểm tra khuôn mặt trong khung và gửi ảnh mới đối chiếu với ảnh eKYC gốc qua **Google Gemini** để kiểm tra độ khớp trước khi cho phép nộp lại. Ngay lúc gửi xong, trạng thái chuyển sang **Chờ duyệt lại**, và em đăng xuất rồi vào tài khoản Officer để mở hồ sơ chờ duyệt."*

---

#### `KH-06` · Điều chỉnh Hạn mức & Tạm khóa khẩn cấp `CHECKING` (`FROZEN`)

- **Thao tác ấn:**
  1. Trong **Trung tâm Bảo mật**, cuộn tới mục cuối **Hạn mức & Khóa tạm thời CHECKING**.
  2. Chỉnh nhẹ **Hạn mức / lần** (ví dụ từ `50000000` xuống `40000000`), nhập Smart PIN vào ô **Mã PIN giao dịch xác nhận** → ấn **Lưu cấu hình tài khoản**.
  3. Tiếp theo, bật công tắc **Tạm khóa khẩn cấp tài khoản (FROZEN)** → ấn **Lưu cấu hình tài khoản**.
  4. Ấn **Quay lại** rồi chuyển sang tab **Chuyển tiền** ở thanh dưới đáy để minh họa: màn hình báo `Chưa có tài khoản thanh toán` đang hoạt động (tài khoản bị khóa không thể chi tiền, trong khi phiên đăng nhập vẫn bình thường).
  5. Quay lại **Cá nhân → Cài đặt Bảo mật & Đổi mật khẩu** → tắt công tắc **Tạm khóa khẩn cấp tài khoản (FROZEN)**, trả **Hạn mức / lần** về mức đã ghi trước ca, nhập bắt buộc **Mã PIN giao dịch xác nhận** (bắt buộc PIN khi mở khóa hoặc tăng hạn mức) → ấn **Lưu cấu hình tài khoản**.
- **Quan sát kết quả:** Khi bật `FROZEN`, mọi giao dịch chi/rút bị chặn tức thì; khi tắt `FROZEN` hoặc nâng hạn mức, Server bắt buộc xác thực đúng Smart PIN mới cho phép mở lại.
- **Lời thoại:**
  > *"Cuối màn Trung tâm Bảo mật là tính năng tự **Quản lý hạn mức và Tạm khóa khẩn cấp** tài khoản thanh toán. Khi nghi ngờ lộ thông tin, khách hàng chỉ cần bật công tắc **Tạm khóa khẩn cấp**: tài khoản lập tức chuyển sang `FROZEN` và bị chặn ở mọi màn hình giao dịch.*
  > *Khác với thao tác khóa khẩn cấp được phép làm nhanh, khi **mở khóa lại hoặc nâng hạn mức**, Backend bắt buộc kiểm tra đúng **Smart PIN 6 số** để chống kẻ gian tự mở lại."*

---

### Nhóm B · Chuyển Tiền, Quét QR, Nạp/Rút, Tiết Kiệm & Khoản Vay

#### `KH-07` · Quét mã QR (`QrScannerFragment`) & Chuyển nội bộ `<= 5.000.000 ₫` (OTP 2FA) + Biên lai PNG/PDF

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút nhanh **Quét QR** (hoặc vào tab **Chuyển tiền** → ấn **Quét mã QR**).
  2. Đưa camera hướng vào mã QR `1001000002` (hoặc `novapay://transfer?...`) đã chuẩn bị. *(Nếu chưa in QR hoặc chưa có màn hình máy tính, có thể dán chuỗi `1001000002` vào ô **Hoặc nhập / dán mã thanh toán QR** rồi ấn **Áp dụng mã QR**. Ghi riêng kết quả nhập QR và đánh dấu bước camera chưa kiểm thử nếu chưa quét được).**
  3. Tại màn **Chuyển tiền nhanh 24/7**, kiểm tra app tự chọn tab **Nội bộ NovaPay**, điền số tài khoản `1001000002` và hiện thẻ xác nhận **`Người nhận xác thực: Nguyễn Thành Đạt`**.
  4. Chạm chip **`100.000 ₫`**, nhập ghi chú `Demo QR NovaPay`, giữ tích chọn **Lưu người nhận vào danh bạ thụ hưởng** (nhập tên gợi nhớ nếu muốn, ví dụ `Đạt Q7`) → ấn **Tiếp tục xác thực giao dịch**.
  5. Hộp thoại **Xác thực bảo mật giao dịch** mở ra với bộ đếm ngược **180 giây** → kiểm tra Gmail lấy mã OTP 6 số → nhập vào ô **Mã OTP (6 chữ số)** → ấn **Xác nhận giao dịch**.
  6. Màn **Biên lai giao dịch điện tử** mở ra với nhãn **`2 lớp (Email OTP 2FA)`**:
     - Ấn **Chia sẻ ảnh biên lai (PNG)** → thấy bảng chia sẻ hệ thống Android hiện bản preview ảnh PNG sắc nét → đóng hộp thoại chia sẻ.
     - Ấn **Xuất và chia sẻ biên lai (PDF)** → thấy trình xem/chia sẻ tệp PDF biên lai → đóng hộp thoại chia sẻ.
     - Ấn **Về trang chủ**.
- **Quan sát kết quả:** Số dư `Checking 1001000003` giảm `100.000 ₫` và có bút toán tiền ra. Mở chuông kiểm tra thông báo của Duy. Dùng `KH-10` để kiểm tra tiền vào của Duy trên cùng máy.
- **Lời thoại:**
  > *"Bây giờ em demo luồng **Quét QR và Chuyển tiền nội bộ**. Từ Trang chủ em mở trình quét **CameraX + ML Kit Barcode Scanning** và đưa mã QR tài khoản `1001000002` vào khung hình.*
  > *Ứng dụng lập tức tự điền số tài khoản và gọi API `GET /accounts/lookup` xác thực tên chủ tài khoản là **Nguyễn Thành Đạt** — lưu ý API tra cứu chỉ trả về tên tối thiểu, hoàn toàn không làm lộ số dư hay CCCD của người nhận.*
  > *Với giao dịch `100.000 ₫` (dưới ngưỡng 5 triệu), hệ thống áp dụng xác thực 2FA qua **Email OTP 6 số** gửi qua Brevo HTTPS API, mã hóa SHA-256 có thời hạn 180 giây. Nhập OTP từ Gmail và xác nhận, giao dịch hạch toán nguyên tử thành công, đồng thời xuất ra **Biên lai điện tử** cho phép chia sẻ tức thì dưới dạng ảnh **PNG** hoặc chứng từ **PDF**."*

---

#### `KH-08` · Chuyển tiền Liên ngân hàng 24/7 & Quản lý Danh bạ thụ hưởng

- **Thao tác ấn:**
  1. Chọn tab **Chuyển tiền** dưới thanh điều hướng.
  2. Quan sát hàng ngang **Danh bạ thụ hưởng đã lưu** phía trên (có **Nguyễn Thành Đạt**, **Nguyễn Phan Nhân**, **Anh Bình VCB** nếu đã có dữ liệu). Thử ấn nút **Xóa** trên một thẻ danh bạ bất kỳ hoặc nhấn giữ/chọn trực tiếp thẻ **`Anh Bình VCB`** (hoặc bấm tab **Liên ngân hàng** → chọn ngân hàng **Vietcombank**, nhập STK `0071000889911`, tên `Trần Văn Bình`).
  3. Nhập số tiền `150000` (hoặc chạm **`500.000 ₫`**), giữ nội dung hoặc sửa `Chuyen lien ngan hang VCB` → ấn **Tiếp tục xác thực giao dịch**.
  4. Mở Gmail nhập mã OTP 6 số → ấn **Xác nhận giao dịch**.
- **Quan sát kết quả:** Màn **Biên lai giao dịch điện tử** hiển thị loại **`Chuyển tiền liên ngân hàng 24/7`**, thông tin thụ hưởng `Vietcombank • 0071000889911`. Ấn **Về trang chủ**.
- **Lời thoại:**
  > *"Với danh bạ thụ hưởng đã lưu, người dùng chỉ cần chạm một lần là toàn bộ chế độ chuyển, ngân hàng và số tài khoản được điền sẵn. Ở đây em chọn **Anh Bình VCB** ở chế độ **Liên ngân hàng**, nhập `150.000 ₫` và xác nhận OTP.*
  > *Giao dịch mô phỏng liên ngân hàng đã hoàn tất và cấp biên lai điện tử đầy đủ mã tham chiếu NAPAS."*

---

#### `KH-09` · Giao dịch Giá trị cao (`> 5.000.000 ₫`) — Bảo mật 3 lớp (FaceCheck Gemini + Sinh trắc học + OTP + Smart PIN)

- **Thao tác ấn:**
  1. Mở tab **Chuyển tiền** → chế độ **Nội bộ NovaPay** → chạm thẻ danh bạ **Nguyễn Thành Đạt** (`1001000002`) (hoặc gõ `1001000002` rồi ấn **Tra cứu**).
  2. Chạm chip **`6.000.000 ₫`** (lưu ý khung thông báo: *Giao dịch trên 5.000.000 ₫ sẽ được bảo vệ 3 lớp: Quét khuôn mặt eKYC + Sinh trắc học + OTP Email*).
  3. Ấn **Tiếp tục xác thực giao dịch**.
  4. Quan sát trình tự máy trạng thái 3 lớp:
     - **Lớp 1 — FaceCheck (`Xác thực khuôn mặt (> 5.000.000 ₫)`):** Hộp thoại OTP mở với hướng dẫn `Bước 1/3` và tự động mở hộp thoại camera FaceCheck. *(Lúc này Email OTP **chưa hề được gửi đi**, phải vượt qua FaceCheck mới phát hành OTP).*
     - *(Nếu muốn minh họa từ chối khuôn mặt)* Có thể hướng camera sang người khác hoặc che một phần rồi ấn **Xác minh khuôn mặt** → server trả cảnh báo đỏ `Khuôn mặt không khớp với hồ sơ eKYC đã đăng ký`.
     - Đưa đúng khuôn mặt chính chủ vào khung đến khi hiện chữ xanh **`Khuôn mặt hợp lệ! Nhấn nút để chụp ngay.`** → ấn **Xác minh khuôn mặt**.
     - **Lớp 2 — Sinh trắc học thiết bị (`BiometricPrompt`):** Ngay sau khi Gemini trả `matched = true` (`confidence >= 0.80`), Server phát hành OTP tới Gmail và app tự bật hộp thoại vân tay/mã khóa thiết bị → xác thực vân tay/khóa máy.
     - **Lớp 3 — Mã OTP Email + Smart PIN giao dịch:** Nhập **Mã OTP (6 chữ số)** lấy từ Gmail và nhập **PIN giao dịch** 6 số vào ô phía dưới → ấn **Xác nhận giao dịch**.
- **Quan sát kết quả:** Màn **Biên lai giao dịch điện tử** hiển thị badge xanh **`3 lớp (FaceCheck eKYC + Sinh trắc học + Email OTP)`**, số dư giảm `6.000.000 ₫`.
- **Lời thoại:**
  > *"Đây là điểm nhấn bảo mật quan trọng nhất theo quy chuẩn xác thực giao dịch giá trị cao: chuyển **`6.000.000 ₫`** (trên ngưỡng 5 triệu).*
  > *Hệ thống thực thi **máy trạng thái 3 lớp tuần tự** trên Server: trước hết ở **Bước 1**, Server tạo bản nháp `PENDING_FACE` nhưng chưa cấp mã OTP, mà bắt buộc mở **FaceCheck**. Sau khi ML Kit kiểm tra khuôn mặt trong khung tại máy, ảnh được gửi lên **Google Gemini 2.5 Flash** (`temperature = 0`) để đối chiếu với ảnh eKYC gốc ở ngưỡng tin cậy tối thiểu `0.80` theo nguyên tắc Fail-Closed.*
  > *Chỉ khi khuôn mặt khớp, Server mới phát hành Email OTP và app chuyển sang **Bước 2 là Sinh trắc học thiết bị (`BiometricPrompt`)**. Cuối cùng ở **Bước 3**, em nhập mã **OTP Email** cùng **Smart PIN giao dịch 6 số** để hoàn tất hạch toán. Trên biên lai ghi nhận đầy đủ chứng nhận bảo mật **3 lớp**."*

---

#### `KH-10` · Nạp tiền trực tuyến qua cổng quốc tế Stripe (`PaymentSheet` 2 pha)

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút nhanh **Nạp tiền** (mở màn **Nạp / Rút tiền & Trả nợ vay**, đang ở tab **Nạp trực tuyến**).
  2. Chạm chip **`200.000 ₫`**, nhập ghi chú `Nap Stripe Test` → ấn **Tiếp tục nạp tiền trực tuyến**.
  3. Lấy mã OTP trong Gmail → nhập vào hộp thoại **Xác thực bảo mật giao dịch** → ấn **Xác nhận giao dịch**.
  4. Giao diện **Stripe `PaymentSheet`** bật lên → nhập thông tin thẻ Test thành công:
     - **Số thẻ:** `4242 4242 4242 4242`
     - **Ngày hết hạn:** `12/34` · **CVC:** `123` · **ZIP:** `70000`
     - Ấn nút **Pay** / **Thanh toán 200.000 ₫**.
- **Quan sát kết quả:** Trước lúc ấn Pay trên Stripe, số dư chưa tăng; ngay sau khi Stripe xác nhận `succeeded`, app gọi pha 2 `/payments/finalize` (idempotent chống cộng tiền đúp), mở **Biên lai giao dịch điện tử** (`Nạp tiền trực tuyến` `+200.000 ₫`), cộng đúng một lần vào Checking `1001000003` và bắn thông báo tiền vào. *(Xem thêm ca `B-03` để test thẻ từ chối `4000 0000 0000 0002`).*
- **Lời thoại:**
  > *"Tính năng **Nạp tiền trực tuyến** tích hợp **Stripe `PaymentSheet`** theo kiến trúc xác nhận **2 pha idempotent**.*
  > *Sau khi xác thực OTP ở pha 1, Backend khởi tạo Stripe `PaymentIntent` ở trạng thái `PENDING_PAYMENT` mà **chưa cộng tiền trước**. Em nhập thẻ Stripe Sandbox `4242...4242`. Chỉ khi Stripe xác nhận thanh toán thành công, pha 2 mới gọi `/payments/finalize` kiểm tra lại trực tiếp với Stripe API rồi hạch toán cộng tiền một lần duy nhất trong Firestore Transaction, đảm bảo an toàn tuyệt đối chống cộng tiền trùng."*

---

#### `KH-11` · Rút tiền về thẻ / ngân hàng liên kết

- **Thao tác ấn:**
  1. Từ **Trang chủ** ấn **Nạp tiền** (hoặc từ tab **Chuyển tiền** ấn nút **Nạp / Rút / Vay**).
  2. Chọn tab **Rút tiền**.
  3. Nhập **Số thẻ / Tài khoản ngân hàng liên kết nhận tiền rút**: ví dụ `9704360011223344`.
  4. Nhập số tiền `100000` (hoặc chọn chip nếu rút giá trị cao > 5M để kích hoạt 3 lớp), ghi chú `Rut tien ve the` → ấn **Tiếp tục rút tiền**.
  5. Nhập OTP từ Gmail → ấn **Xác nhận giao dịch**.
- **Quan sát kết quả:** Mở Biên lai **`Rút tiền về tài khoản liên kết`**, số dư Checking giảm `100.000 ₫`, lịch sử ghi bút toán `OUT`. Ấn **Về trang chủ**.
- **Lời thoại:**
  > *"Ở tab **Rút tiền**, khách hàng nhập số thẻ hoặc tài khoản liên kết đích, chọn số tiền rút và xác thực OTP. Nếu rút trên 5 triệu đồng, luồng bảo mật 3 lớp cũng tự động được áp dụng tương tự như chuyển khoản giá trị cao."*

---

#### `KH-12` · Mở sổ tiết kiệm trực tuyến (`OpenSavingFragment`)

- **Thao tác ấn:**
  1. Trên **Trang chủ**, cạnh tiêu đề `Danh sách tài khoản`, ấn nút **`+ Mở sổ mới`**.
  2. Tại màn **Mở sổ tiết kiệm trực tuyến**:
     - Giữ nguồn **`1001000003`**.
     - Chạm chip **`5.000.000 ₫`**.
     - Ở mục **Chọn kỳ hạn & Lãi suất áp dụng**, chạm vào chip **`6 tháng`** → đối chiếu bảng **Dự tính tiền lãi** bên dưới (hiển thị đúng lãi suất hiện hành vừa cập nhật, tiền lãi dự kiến/tháng, tổng tiền lãi khi đáo hạn, ngày đáo hạn và tổng gốc + lãi).
     - Cuộn xuống nhập **Mã PIN giao dịch (6 chữ số)** → ấn **Xác nhận mở sổ tiết kiệm**.
  3. Hộp thoại **Xác nhận tiết kiệm** hiện ra → kiểm tra Gmail lấy mã OTP 6 số mới → nhập vào ô **Mã OTP** → ấn **OK**.
  4. Hộp thoại **Mở sổ tiết kiệm thành công** hiện 2 nút: ấn **Xem sổ tiết kiệm** (hoặc có thể chọn **Xem biên lai**).
- **Quan sát kết quả:** Tài khoản Checking giảm `5.000.000 ₫`, sổ tiết kiệm mới xuất hiện trên Trang chủ và mở thẳng màn **Chi tiết tài khoản tiết kiệm**.
- **Lời thoại:**
  > *"Để mở tiết kiệm trực tuyến, em bấm **`+ Mở sổ mới`**, chọn số tiền **`5.000.000 ₫`** và kỳ hạn **`6 tháng`**.*
  > *Bảng dự tính bên dưới tính ngay mức lãi suất vừa được Officer cập nhật ở phần trước (`5,40%/năm`), dự kiến tiền lãi hàng tháng và tổng tiền nhận khi đáo hạn. Sau khi xác thực cả **Smart PIN 6 số** lẫn một **OTP Email riêng**, sổ tiết kiệm mới được khởi tạo nguyên tử trong Transaction."*

---

#### `KH-13` · Tất toán sổ tiết kiệm trước hạn (`SavingDetailFragment`)

- **Thao tác ấn:**
  1. Đang ở màn **Chi tiết tài khoản tiết kiệm** vừa mở ở `KH-12` (hoặc quay lại Trang chủ rồi chạm vào sổ tiết kiệm mới tạo).
  2. Ấn nút **Tất toán sổ tiết kiệm**.
  3. BottomSheet **Xác nhận tất toán sổ tiết kiệm** trượt lên:
     - Quan sát dòng thông báo màu hổ phách **`Trước hạn — Áp dụng lãi suất không kỳ hạn (0.50%/năm • ... ngày)`**, tiền gốc, tiền lãi thực nhận dự kiến và tổng tiền nhận về CHECKING.
     - Nhập **Mã PIN giao dịch (6 chữ số)** → ấn **Xác nhận tất toán**.
  4. Hộp thoại **Xác nhận tiết kiệm** yêu cầu một **OTP mới** gửi về Gmail → nhập OTP mới → ấn **OK**.
- **Quan sát kết quả:** Snackbar `Đã tất toán sổ tiết kiệm thành công. Tổng tiền nhận: ...` và điều hướng sang Biên lai hoàn gốc + lãi; Checking `1001000003` tăng lại số dư; sổ tiết kiệm chuyển sang trạng thái `Đã đóng`. Ấn **Về trang chủ**.
- **Lời thoại:**
  > *"Trên sổ tiết kiệm vừa mở, khách hàng có thể chủ động **Tất toán sổ tiết kiệm** trực tuyến bất cứ lúc nào.*
  > *Vì tất toán trước ngày đáo hạn, hệ thống minh bạch bảng đối chiếu: áp dụng lãi suất không kỳ hạn `0,50%/năm` theo đúng số ngày thực gửi, cộng thẳng tiền gốc và lãi về tài khoản thanh toán sau khi xác thực **Smart PIN** và **OTP mới**, đồng thời đóng sổ tiết kiệm."*

---

#### `KH-14` · Thanh toán kỳ hạn Khoản vay thế chấp (`MortgageDetailFragment`)

- **Thao tác ấn:**
  1. Tại **Trang chủ**, mở khoản vay **`3001000003`**. Ghi dư nợ, tiền kỳ trả và ngày đến hạn hiện tại trước khi thanh toán.
  2. Ấn nút **Thanh toán kỳ hạn** → hệ thống tự điều hướng sang màn **Nạp / Rút tiền & Trả nợ vay** tại tab **Trả nợ vay** và điền sẵn số tiền kỳ trả **`5.500.000 ₫`**.
  3. Ấn **Thanh toán kỳ hạn khoản vay**.
  4. Vì `5.500.000 ₫ > 5.000.000 ₫`, hoàn thành đầy đủ **3 lớp bảo vệ** (`FaceCheck` khuôn mặt → `BiometricPrompt` vân tay/PIN máy → nhập `OTP Email` + `Smart PIN 6 số` → **Xác nhận giao dịch**).
- **Quan sát kết quả:** Mở Biên lai **`Thanh toán kỳ hạn khoản vay thế chấp`**. Ấn **Về trang chủ** → mở lại thẻ **`3001000003`** thấy **Dư nợ gốc còn lại** giảm theo số tiền trả. Nếu dư nợ trước khi chạy đúng bằng seed `300.000.000 ₫`, trả `5.500.000 ₫` sẽ còn `294.500.000 ₫` và **Ngày đến hạn tiếp theo** đã nhảy sang tháng kế tiếp.
- **Lời thoại:**
  > *"Ở màn **Chi tiết khoản vay thế chấp**, bấm **Thanh toán kỳ hạn**, app tự điền hợp đồng `3001000003` và đúng số tiền kỳ hạn `5.500.000 ₫`.*
  > *Do kỳ trả vượt 5 triệu đồng nên luồng bảo mật **3 lớp (FaceCheck + Sinh trắc học + OTP/PIN)** lại tự động kích hoạt. Sau khi hoàn tất, dư nợ gốc giảm đúng `5.500.000 ₫` và lịch thanh toán tự động tịnh tiến sang kỳ tiếp theo."*

---

### Nhóm C · Hóa Đơn, Dịch Vụ Số, Lịch Sử PDF, Thông Báo, Bản Đồ & Trợ Lý AI

#### `KH-15` · Thanh toán Hóa đơn Điện & Nước (`UtilityBillFragment`)

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút nhanh **Hóa đơn**. Kiểm tra trước mã mẫu còn nợ. Nếu mã đã trả trong lần demo trước, dùng một hóa đơn thử nghiệm khác còn nợ và ghi số tiền thực tế.
  2. Bấm nút lọc **Tiền điện** → nhập mã khách hàng `PE0100001234` → ấn **Tra cứu hóa đơn** → thấy hóa đơn EVN TP.HCM `850.000 ₫` (`UNPAID`) → ấn **Thanh toán ngay** → nhập OTP Email → **Xác nhận giao dịch** → xem Biên lai → ấn **Quay lại** về màn Hóa đơn.
  3. Ấn lại **Tra cứu hóa đơn** với mã `PE0100001234` → kiểm tra báo `Không có hóa đơn nợ cước nào cho mã khách hàng này.` (không thể thanh toán đúp).
  4. Chuyển sang nút lọc **Tiền nước** → nhập `NU0700005678` (`SAWACO Nhà Bè` `240.000 ₫`) → ấn **Tra cứu hóa đơn** → ấn **Thanh toán ngay** → nhập OTP → xem Biên lai.
  5. *(Tùy chọn kiểm tra biên)* Quay lại tra mã `NU0700008888` (hóa đơn đã trả từ seed) để thấy hệ thống không hiển thị khoản nợ.
- **Lời thoại:**
  > *"Trong màn **Thanh toán Hóa đơn Điện / Nước**, khách hàng lọc theo nhà cung cấp và tra cứu theo mã khách hàng. Em thanh toán lần lượt hóa đơn điện `PE0100001234` (`850.000 ₫`) và hóa đơn nước `NU0700005678` (`240.000 ₫`).*
  > *Ngay sau khi gạch nợ thành công trong Firestore Transaction, hóa đơn biến mất khỏi danh sách chưa thanh toán; khi tra cứu lại cùng mã sẽ không thể trả trùng lần hai."*

---

#### `KH-16` · Nạp tiền điện thoại (`PhoneTopupFragment`)

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút **Nạp ĐT** trong mục **Tiện ích & Khám phá**.
  2. Nhập **Số điện thoại di động**: `0902000001`.
  3. Kiểm tra chip nhà mạng **Viettel** và mệnh giá **`100.000 ₫`** đã chọn → ấn **Nạp tiền ngay**.
  4. Nhập OTP từ Gmail → ấn **Xác nhận giao dịch** → xem Biên lai **`Nạp tiền điện thoại`** → ấn **Về trang chủ**.
- **Lời thoại:**
  > *"Với chức năng **Nạp tiền điện thoại**, người dùng chọn nhà mạng (Viettel, VinaPhone, MobiFone, Vietnamobile), chọn mệnh giá từ `20.000 ₫` đến `500.000 ₫` và xác nhận OTP để nhận biên lai điện tử tức thì."*

---

#### `KH-17` · Đặt vé, Mua sắm dịch vụ & Quản lý Đơn đã đặt (`ServiceBookingFragment`)

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút **Dịch vụ**.
  2. Chạm lần lượt các tab **Vé máy bay**, **Xem phim**, **Khách sạn**, **Mua sắm** để cho thấy danh mục đầy đủ 4 nhóm từ Firestore `service_catalog`.
  3. Tại tab **Xem phim**, trên card **Vé xem phim CGV IMAX (2D/3D)** (`150.000 ₫`), ấn **Chọn đặt**.
  4. Ở thẻ thanh toán phía dưới, ấn nút **`+`** tăng số lượng lên `2` (tổng tiền tự tính thành `300.000 ₫`) → ấn **Thanh toán đơn hàng**.
  5. Nhập OTP từ Gmail → ấn **Xác nhận giao dịch** → xem Biên lai → ấn **Quay lại** về màn Dịch vụ.
  6. Chạm sang tab cuối cùng **Đơn đã đặt** → thấy đơn CGV IMAX vừa đặt (`SL: 2`), chạm vào đơn hàng để mở lại Biên lai tương ứng → quay về **Trang chủ**.
- **Lời thoại:**
  > *"Mục **Đặt vé & Mua sắm tiện ích** tổng hợp 4 nhóm dịch vụ là Vé máy bay, Xem phim, Khách sạn và Mua sắm. Em chọn đặt **2 vé CGV IMAX** (`300.000 ₫`), thanh toán qua OTP và chuyển sang tab **Đơn đã đặt** để theo dõi mã đơn cũng như chạm mở lại biên lai thanh toán bất cứ lúc nào."*

---

#### `KH-18` · Lịch sử Giao dịch đa bộ lọc & Xuất Sao kê PDF (`TransactionHistoryFragment`)

- **Thao tác ấn:**
  1. Chọn tab **Lịch sử** trên thanh điều hướng dưới đáy.
  2. Thử các chip lọc chiều dòng tiền: **Tất cả** → **Tiền vào** (thấy khoản nạp Stripe `+200.000 ₫`, tất toán tiết kiệm, vốn khởi tạo) → **Tiền ra** (thấy các khoản chuyển, rút, hóa đơn, trả vay vừa thực hiện). Chọn lại **Tất cả**.
  3. Thử dropdown **Lọc theo tài khoản** (chọn riêng `Checking 1001000003` rồi trả về `Tất cả tài khoản`).
  4. Thử các chip khoảng ngày: **Tháng này**, **90 ngày gần đây**, và **Tùy chọn ngày** (chọn một khoảng ngày trên `MaterialDatePicker` → **Save/OK**).
  5. Gõ từ khóa `Demo QR NovaPay` (hoặc `100000` / mã `txId`) vào ô **Tìm theo nội dung, mã GD hoặc số tiền…** → kiểm tra danh sách & thẻ tổng hợp (**Tổng tiền vào**, **Tổng tiền ra**, **Số GD**) cập nhật khớp 100% với danh sách lọc. Xóa từ khóa tìm kiếm.
  6. Chạm vào 1 bút toán bất kỳ (`Chạm để xem biên lai`) để mở lại **Biên lai giao dịch điện tử**, rồi ấn **Quay lại**.
  7. Giữ bộ lọc có dữ liệu, ấn **Xuất PDF** rồi mở sao kê để đối chiếu tài khoản, khoảng ngày, danh sách và tổng tiền với màn Lịch sử.
- **Lời thoại:**
  > *"Tại màn **Lịch sử giao dịch**, toàn bộ sổ cái hỗ trợ lọc kết hợp cùng lúc theo 4 chiều: loại tài khoản, chiều **Tiền vào / Tiền ra**, khoảng thời gian tùy chọn và tìm kiếm từ khóa theo nội dung, mã giao dịch hoặc số tiền.*
  > *Thẻ tổng kết tự động tính tổng thu, tổng chi khớp hoàn toàn với bộ lọc đang chọn. Chạm từng dòng sẽ mở lại biên lai gốc, và nút **Xuất PDF** góc trên tạo ngay bảng **Sao kê Giao dịch Điện tử (E-Statement)** định dạng PDF nhiều trang ngay trên thiết bị."*

---

#### `KH-19` · Trung tâm Thông báo (`NotificationCenterFragment`) & Thông báo đẩy hệ thống

- **Thao tác ấn:**
  1. Về **Trang chủ**, quan sát huy hiệu số đỏ trên biểu tượng **Chuông** (và vuốt thanh thông báo Android nếu cần cho thấy hệ thống vừa đẩy `SystemNotificationHelper`).
  2. Chạm vào biểu tượng **Chuông** mở màn **Thông báo**.
  3. Thử bấm các chip phân loại: **Tất cả**, **Biến động số dư**, **Tiết kiệm**, **Bảo mật**, **eKYC**.
  4. Chạm vào 1 thông báo biến động số dư chưa đọc → app tự đánh dấu đã đọc và mở thẳng **Biên lai giao dịch** tương ứng (`novapay://receipt/{txId}`) → ấn **Quay lại**.
  5. Ấn nút **Đọc tất cả** góc trên bên phải.
- **Quan sát kết quả:** Số thông báo chưa đọc trên huy hiệu chuông Trang chủ về `0` (huy hiệu biến mất).
- **Lời thoại:**
  > *"Mọi biến động tiền vào/ra, mở/tất toán tiết kiệm, thay đổi bảo mật và duyệt eKYC đều được Server ghi thành thông báo đồng bộ trong giao dịch nguyên tử.*
  > *Khách hàng nhận thông báo đẩy `IMPORTANCE_HIGH` ngoài thanh trạng thái khi trình lắng nghe của NovaPay đang hoạt động, và trong **Trung tâm Thông báo** có thể lọc theo 4 nhóm chủ đề hoặc chạm thẳng vào từng tin để nhảy về đúng biên lai hay màn eKYC tương ứng."*

---

#### `KH-20` · Bản đồ Chi nhánh & ATM, OpenRouteService & Google Maps (`BranchMapFragment`)

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút **Chi nhánh** trong mục **Tiện ích & Khám phá** để mở màn **Chi nhánh & ATM NovaPay**.
  2. Quan sát bản đồ **OpenStreetMap (`osmdroid`)**:
     - Có GPS thật gần điểm giao dịch: kiểm tra marker, tuyến đi bộ, quãng đường và thời lượng khi OpenRouteService trả tuyến.
     - Có GPS thật ở xa trên 100 km: kiểm tra giữ vị trí hiện tại và báo chưa có điểm gần. Nếu không lấy được GPS, kiểm tra nhãn vị trí mặc định.
  3. Chạm vào 1 marker chi nhánh/ATM khác trên bản đồ (ví dụ **ATM Lotte Mart Quận 7** hoặc **Hội sở Trung tâm Quận 1**) → quan sát thẻ thông tin cập nhật tên, địa chỉ, giờ mở cửa và vẽ lại tuyến đường đi bộ mới.
  4. Ấn nút **Định vị lại** (hoặc icon định vị trên Toolbar).
  5. Ấn nút **Chỉ đường bằng Google Maps** → ứng dụng mở **Google Maps** (hoặc trình duyệt) ở chế độ chỉ đường đi bộ (`travelmode=walking`) tới đúng tọa độ chi nhánh đang chọn → chuyển lại về NovaPay rồi ấn `<` quay lại Trang chủ.
- **Lời thoại:**
  > *"Với tính năng **Chi nhánh & ATM**, nhóm em sử dụng bản đồ mã nguồn mở **OpenStreetMap (`osmdroid`)** tải danh sách 10 điểm giao dịch tại TP.HCM từ Firestore.*
  > *Ứng dụng tính khoảng cách Haversine chọn ra các ứng viên gần nhất rồi gọi **OpenRouteService API** vẽ lộ trình đi bộ thực tế kèm thời gian ước tính.*

---

#### `KH-21` · Trợ lý Tài chính AI (`ChatbotFragment` — Gemini 2.5 Flash + DeepLink Whitelist)

- **Thao tác ấn:**
  1. Từ **Trang chủ**, ấn nút **Trợ lý AI**.
  2. Chạm chip gợi ý **`Kiểm tra số dư`** → chờ AI phản hồi bằng tiếng Việt kèm đúng số dư Checking và tổng thu/chi tháng hiện tại thực tế của tài khoản.
  3. Chạm chip gợi ý **`Thanh toán hóa đơn`** hoặc nhập câu hỏi tự do `"Tôi muốn mở màn hình thanh toán tiền điện"` vào ô **Nhập câu hỏi cho trợ lý NovaPay…** → ấn **Gửi**.
  4. Quan sát câu trả lời tiếng Việt và chạm thẳng vào **nút hành động DeepLink** đính kèm bên dưới tin nhắn của bot để mở trực tiếp màn **Thanh toán Hóa đơn Điện / Nước** → ấn **Quay lại** về Chatbot.
  5. Thử thêm chip **`Tìm chi nhánh gần nhất`** và nhấn nút điều hướng tới Bản đồ.
- **Lời thoại:**
  > *"Cuối cùng ở phân hệ Khách hàng là **Trợ lý ảo NovaPay AI** sử dụng **Google Gemini 2.5 Flash** đặt hoàn toàn ở Backend Server để bảo mật tuyệt đối API key.*
  > *Server tự đính kèm ngữ cảnh số dư tài khoản thanh toán và tổng thu chi trong tháng hiện tại vào prompt để AI trả lời sát dữ liệu thật, kèm các nút **DeepLink** đã lọc theo Whitelist cho phép mở thẳng tới Hóa đơn, Nạp ĐT, Lịch sử hoặc Bản đồ chỉ với một chạm. Trong trường hợp API Gemini quá tải (429), hệ thống tự chuyển mượt sang bộ trả lời theo luật dự phòng."*

---

### Nhóm D · Kiểm tra khóa đăng nhập (`OFFICER` ↔ `CUSTOMER`)

#### `KH-22` · Khóa, chặn đăng nhập và mở khóa tài khoản trên cùng điện thoại

1. Sau khi làm các ca tài chính, đăng xuất Nguyễn Văn Duy rồi đăng nhập **Officer**.
2. Vào **Quản lý khách hàng**, tìm **Nguyễn Văn Duy** và xác nhận **Khóa TK**. Kiểm tra hồ sơ chuyển sang trạng thái bị khóa. Đăng xuất Officer.
3. Ở màn đăng nhập, dùng thông tin đúng của **Khách hàng 3**. Kỳ vọng ứng dụng báo **“Tài khoản của bạn đã bị khóa bởi ngân hàng. Vui lòng liên hệ quầy giao dịch.”** và chặn vào Trang chủ.
4. Đăng nhập lại **Officer**, mở khóa Duy, kiểm tra trạng thái **Hoạt động** và hai sự kiện khóa, mở khóa trong **Nhật ký kiểm toán**. Đăng xuất Officer.
5. Đăng nhập lại **Khách hàng 3** bằng thông tin đúng. Kỳ vọng mở được Trang chủ. Nếu phải dừng giữa ca, ưu tiên mở khóa để phục hồi tài khoản demo.

**Phạm vi kiểm thử trên một máy.** Ca này kiểm tra việc chặn đăng nhập khi khóa và cho đăng nhập trở lại khi mở khóa. Ghi **Chưa kiểm thử** cho bước tự ngắt một phiên khách hàng đang mở tại thời điểm Officer khóa hồ sơ.

---

## Phần 3: Bộ Ca Kiểm Thử Biên & Ngoại Lệ (`B-01` → `B-08`)

*Dùng để kiểm thử kỹ trước khi quay video hoặc trả lời các tình huống giảng viên hỏi vặn tại lớp:*

| Mã ca | Tình huống biên | Thao tác thực hiện nhanh | Kết quả đúng thiết kế & Lời giải thích |
| --- | --- | --- | --- |
| **`B-01`** | **Dữ liệu chuyển tiền sai / Chuyển chính mình / Vượt hạn mức** | Tab **Chuyển tiền**: nhập STK nguồn `1001000003` hoặc STK không tồn tại `9999999999` hoặc nhập `60000000` (vượt hạn mức `50.000.000 ₫/lần`) → ấn **Tra cứu** / **Tiếp tục xác thực**. | App và Server đều từ chối (`Không thể tự chuyển...`, `Không tìm thấy tài khoản`, vượt hạn mức), không trừ tiền và không tạo bản nháp OTP. |
| **`B-02`** | **OTP sai 5 lần / Hết hạn 180s** | Trong giao dịch nhỏ, nhập sai OTP `000000` để thấy báo `Mã OTP không chính xác.` (sai 5 lần sẽ báo `Bạn đã nhập sai OTP quá 5 lần. Giao dịch đã bị khóa.` ở mã `429`); hoặc đợi hết `180s` bấm **Gửi lại mã OTP** (có giới hạn cooldown chống spam). | Chặn brute-force OTP bằng băm `SHA-256`, đếm số lần thử `attempts` trong Transaction và giới hạn số lần gửi lại. |
| **`B-03`** | **Thẻ Stripe từ chối / Hủy PaymentSheet** | Vào **Nạp trực tuyến** (`200.000 ₫`), qua OTP, trên **Stripe PaymentSheet** nhập thẻ từ chối `4000 0000 0000 0002` (hoặc bấm `X` đóng PaymentSheet). | Hiện thông báo hủy/thất bại (`Giao dịch nạp tiền trực tuyến đã được hủy...` / lỗi thẻ từ chối), số dư `1001000003` giữ nguyên tuyệt đối. |
| **`B-04`** | **Tài khoản `> 5 triệu` khi FaceCheck sai mặt / thiếu eKYC thật / chưa có Smart PIN** | Thử chuyển `6.000.000 ₫` bằng tài khoản chưa cài PIN → báo `403 PIN_REQUIRED`. Hoặc chụp mặt người lạ ở bước `FaceCheck` → báo đỏ `403 FACE_MISMATCH` (khóa draft sau 5 lần sai; không auto-pass khi AI quá tải `503`). Hoặc tài khoản đang giữ ảnh 1×1 seed → báo `403 EKYC_FACE_NOT_FOUND`. | Minh họa triết lý Máy chủ từ chối khi ảnh không khớp, thiếu ảnh hợp lệ hoặc dịch vụ đối chiếu lỗi. |
| **`B-05`** | **Sai Smart PIN 5 lần (Khóa PIN 15 phút)** | Vào **Trung tâm Bảo mật**, nhập sai mã PIN hiện tại 5 lần khi đổi PIN hoặc mở khóa hạn mức. | Server khóa PIN trong `15 phút` và hiện thời gian mở khóa (`Mã PIN tạm khóa do nhập sai nhiều lần. Thử lại sau ...`). |
| **`B-06`** | **Từ chối quyền Camera / Vị trí / Thông báo** | Từ chối quyền Camera khi vào **Quét QR** hoặc **eKYC**; từ chối Vị trí khi vào **Chi nhánh & ATM**. | Màn Camera hiện thẻ hướng dẫn thân thiện cùng nút **Cấp quyền Camera** không crash app; Bản đồ chuyển về tọa độ Quận 7 kèm thông báo rõ. |
| **`B-07`** | **Đổi mật khẩu đăng nhập** | Nếu nhóm có thể khôi phục mật khẩu sau ca, dùng Duy ở lượt riêng sau buổi quay. Đổi mật khẩu trong **Cá nhân → Cài đặt Bảo mật & Đổi mật khẩu**. Đăng xuất, thử mật khẩu cũ rồi mật khẩu mới bằng form thường. | Mật khẩu cũ bị từ chối và mật khẩu mới đăng nhập được. Sau ca, khôi phục mật khẩu demo theo tài liệu và xác nhận đăng nhập nhanh với thông tin đã lưu. Nếu chưa đổi thật, ghi Chưa kiểm thử. |
| **`B-08`** | **Lịch sử rỗng / Không có chi nhánh gần** | Vào **Lịch sử**, gõ từ khóa không tồn tại `zzzzzz`; hoặc bật GPS thật ở vùng xa TP.HCM `> 100 km` (ví dụ ngoài nước) trên **Chi nhánh & ATM**. | Lịch sử hiển thị trạng thái rỗng lịch sự và nút **Xuất PDF** chặn xuất file rỗng; Bản đồ giữ GPS thật và báo `Chưa có chi nhánh hoặc ATM gần vị trí này`. |

---

## Phần 4: Lộ trình quay video hoặc demo trong khoảng 9–10 phút

Quay theo từng đoạn trên cùng điện thoại. Có thể cắt thời gian chờ OTP và chuyển tài khoản khi dựng video. Danh sách đầy đủ ở Phần 1–3 dùng cho buổi kiểm thử.

| Thời lượng gợi ý | Tài khoản | Ca và nội dung |
| --- | --- | --- |
| 0:00–1:20 | Officer | `NV-01`–`NV-07`. Mở dashboard, tìm khách hàng, xem hàng đợi eKYC, lãi suất và chi tiết nhật ký. Đăng xuất. |
| 1:20–2:30 | Khách hàng 3 | `KH-01`–`KH-05`. Xem ba tài khoản, đổi ảnh đại diện, xác minh PIN rồi gửi ảnh eKYC mới. Đăng xuất. |
| 2:30–3:10 | Officer → Khách hàng 3 | Officer mở ảnh chờ, duyệt và đăng xuất. Duy đăng nhập lại, xem trạng thái và thông báo. |
| 3:10–5:10 | Khách hàng 3 | `KH-07`, `KH-09`, `KH-10`. Quét QR, chuyển tiền, FaceCheck và PIN ở giao dịch lớn, nạp Stripe Test. |
| 5:10–7:35 | Khách hàng 3 | `KH-12`–`KH-19`. Tiết kiệm, tiện ích, Tiền vào/Tiền ra, thông báo và sao kê PDF. |
| 7:35–8:35 | Khách hàng 3 | `KH-20`–`KH-21`. Tuyến đi bộ, mở Google Maps và nút điều hướng trong chatbot. |
| 8:35–10:00 | Officer → Khách hàng 3 → Officer → Khách hàng 3 | `KH-22`. Khóa Duy, thử đăng nhập để thấy thông báo, mở khóa và xác nhận đăng nhập lại. |

Trước khi đăng video, che các đoạn chứa mật khẩu, mã OTP, PIN, hộp thư, giấy tờ và ảnh eKYC thật.

---

## Phần 5: Xử Lý Sự Cố Nhanh & Khôi Phục Sau Demo

### 5.1 Xử lý sự cố nhanh tại lớp

| Hiện tượng | Nguyên nhân & Cách xử lý tại chỗ (30 giây) |
| --- | --- |
| **API quay lâu / lỗi timeout ở thao tác đầu** | Backend Render Free vừa ngủ đông → mở tab `https://novapay-api-3xco.onrender.com/health` chờ `{"ok":true}` rồi bấm thử lại. |
| **Gmail chưa thấy mã OTP** | Kiểm tra đúng email trong `server/.env` (tài khoản đang đăng nhập), mục **Spam / Quảng cáo**, rồi đợi nút **Gửi lại mã OTP** khả dụng. |
| **Báo `EKYC_FACE_NOT_FOUND` khi test `> 5 triệu`** | Tài khoản mới chạy `seed` hoặc chưa có ảnh mặt thật → dùng Officer (**Quản lý khách hàng → Chụp hộ eKYC tại quầy** → **Duyệt eKYC**) để nạp đúng gương mặt người demo. |
| **Báo `PIN_REQUIRED` khi test `> 5 triệu`** | Tài khoản chưa cài Smart PIN → vào **Cá nhân → Cài đặt Bảo mật → Lưu mã PIN giao dịch** 6 số rồi thử lại giao dịch. |
| **Camera chưa đọc được mã QR** | Chọn khung bên dưới màn Quét QR: **Hoặc nhập / dán mã thanh toán QR** → gõ `1001000002` → ấn **Áp dụng mã QR**. |
| **Bản đồ báo vị trí mặc định Quận 7 hoặc chưa có tuyến đi bộ** | Kiểm tra kết nối mạng / `ORS_API_KEY` trong `local.properties` và quyền Vị trí trên điện thoại; vẫn có thể bấm **Chỉ đường bằng Google Maps** bình thường. |
| **Khách hàng không đăng nhập lại được sau ca khóa** | Đăng xuất về màn đăng nhập, vào Officer và kiểm tra đã **Mở khóa** Duy chưa (trạng thái phải quay lại `Hoạt động`). |

### 5.2 Checklist dọn dẹp sau khi quay / demo xong

- [ ] Mở khóa lại mọi tài khoản khách hàng (`ACTIVE`) và tài khoản thanh toán (`ACTIVE`, không để `FROZEN`).
- [ ] Khôi phục lãi suất và hạn mức về các giá trị đã ghi trước khi kiểm thử.
- [ ] Lưu mã giao dịch và kết quả từng ca. Khi chạy lại, kiểm tra hóa đơn còn nợ, số dư, dư nợ và trạng thái eKYC vì các lượt trước có thể đã thay đổi dữ liệu demo.
