# Bản Nhận Xét & Danh Sách Lỗi Cần Sửa — `BaoCao_NovaPay.docx`

> **Phạm vi đối chiếu:** Đọc toàn bộ `BaoCao_NovaPay.docx` (650 đoạn văn bản, 16 bảng biểu, 43 tệp ảnh đính kèm, cấu trúc XML Header/Section/Style/TOC) và quét đối chiếu trực tiếp với mã nguồn thực tế (`app/`, `server/`, `firestore.rules`, `firestore.indexes.json`, `docs/diagrams/*.puml`, `docs/DE_BAI.md`, `docs/MARKING.md`, kết quả chạy kiểm thử tự động thực tế).

---

## Tóm tắt đánh giá nhanh

Bản thảo `BaoCao_NovaPay.docx` lần này đã tiến bộ rất nhiều so với các bản nháp cũ: văn phong học thuật mạch lạc, trung thực về giới hạn sandbox/Google Play, khớp phần lớn số liệu mã nguồn (`359` tệp Java, `53` layout XML, `17` Repository, `66` test backend, `101` `@Test` Android), không còn thẻ `[CẦN BỔ SUNG]` và toàn bộ `27/27` tài liệu tham khảo + `30/30` từ viết tắt đều được sử dụng đầy đủ.

Tuy nhiên, quá trình rà soát chi tiết vẫn phát hiện **15 nhóm lỗi quan trọng** (chia làm `P0` – Sai lệch sự thật/tự mâu thuẫn, `P1` – Lỗi sơ đồ UML/ERD/Mermaid & kiểm thử, `P2` – Lỗi thể thức OpenXML/Word & tối ưu điểm chấm theo `MARKING.md`) cần khắc phục triệt để trước khi nộp.

---

## PHẦN 1 (P0) — Lỗi Nghiêm Trọng / Sai Lệch Sự Thật So Với Mã Nguồn

### 1. Trang Lời cam đoan còn để nguyên chỗ trống `ngày … tháng … năm 2026`
- **Vị trí trong báo cáo:** Đoạn `[P63]` (Trang *CÔNG TRÌNH ĐƯỢC HOÀN THÀNH TẠI TRƯỜNG ĐẠI HỌC TÔN ĐỨC THẮNG*).
- **Hiện trạng:** Ghi `TP. Hồ Chí Minh, ngày … tháng … năm 2026`, trong khi Trang Lời cảm ơn `[P51]` đã điền `TP. Hồ Chí Minh, ngày 3 tháng 12 năm 2026`.
- **Cách sửa:** Điền đầy đủ ngày/tháng trùng khớp với Lời cảm ơn (`TP. Hồ Chí Minh, ngày 3 tháng 12 năm 2026`).

### 2. Sai tên model Google Gemini trong `Bảng 3.2` (`gemini-3.5-flash-lite`) — Tự mâu thuẫn với `Hình 3.1` và mã nguồn
- **Vị trí trong báo cáo:** `Bảng 3.2` (Hàng 9 — *Dịch vụ bên ngoài*).
- **Hiện trạng:** Ghi `Google Gemini (gemini-3.5-flash-lite)`.
- **Thực tế đối chiếu:**
  - `server/src/config.ts` (dòng 46), `server/.env.example` (dòng 33), `server/src/services/faceCheck.ts` (dòng 155) và `server/src/services/chatbot.ts` (dòng 387) đều cấu hình mặc định là **`gemini-2.5-flash`**.
  - Chính **`Hình 3.1`** và **`Hình 3.12`** trong cùng báo cáo cũng đang ghi rõ **`Google Gemini 2.5 Flash`** / **`Gemini 2.5 Flash`**.
- **Cách sửa:** Sửa `Bảng 3.2` thành `Google Gemini (mặc định gemini-2.5-flash, cấu hình qua GEMINI_MODEL)`.

### 3. Sai tên 4 trường trong `user_secrets/{uid}` và 1 trường trong `users/{uid}.security` ở cả `Bảng 3.4` lẫn `Hình 3.11` (ERD)
- **Vị trí trong báo cáo:** `Bảng 3.4` (Hàng 19 — `15. user_secrets/{uid}`) và `Hình 3.11` (`docs/diagrams/06_database_erd.puml`, dòng 31 & 236–245).
- **Hiện trạng:**
  - `Bảng 3.4` Hàng 19 và `Hình 3.11` mô tả `user_secrets/{uid}` gồm: `pinHash (HMAC-SHA256)`, **`pinSalt`**, **`failedAttempts`**, **`lockUntil`**, **`createdAt`**, `updatedAt`.
  - `Hình 3.11` mô tả `users/{uid}` có trường `security : Map? {hasTransactionPin, pinUpdatedAt}`.
- **Thực tế đối chiếu (`server/src/services/pin.ts` & `UserMapper.java`):**
  - `PinService` băm PIN bằng HMAC-SHA256 dùng khóa bí mật hệ thống ghép `:${uid}` (dòng 45, 66–73), **không hề lưu trường `pinSalt`**, và ghi xuống `user_secrets/{uid}` đúng 4 trường: **`pinHash`**, **`pinAttempts`**, **`pinLockedUntil`**, **`updatedAt`** (dòng 250–254, 273–278, 353–357). Ba tên trường **`failedAttempts`**, **`lockUntil`**, **`createdAt`** không tồn tại trong code.
  - Trên `users/{uid}`, `pin.ts` (dòng 280) và `UserMapper.java` (dòng 44) đọc/ghi trường **`security.hasPin`** (kiểu boolean), không phải `hasTransactionPin` (`hasTransactionPin` chỉ là tên khóa JSON phản hồi của `GET /security/status`).
- **Cách sửa:**
  - Sửa `Bảng 3.4` Hàng 19 thành: `pinHash (HMAC-SHA256), pinAttempts, pinLockedUntil, updatedAt; subcollection savings_otp`.
  - Cập nhật lại `docs/diagrams/06_database_erd.puml` (`hasPin`, `pinAttempts`, `pinLockedUntil`, bỏ `pinSalt` & `createdAt`) và xuất lại `Hình 3.11`.

### 4. Sai mã lỗi khi nhập sai PIN giao dịch tại `Bảng 3.3 (UC01)`, `[P415]` và `Hình 3.12`
- **Vị trí trong báo cáo:** `Bảng 3.3` (`UC01`), Mục 3.5.1 `[P415]`, và `Hình 3.12` (Bước 37).
- **Hiện trạng:** Cả 3 chỗ đều viết rằng khi giao dịch `> 5.000.000 VNĐ` mà *"chưa thiết lập hoặc nhập sai PIN"* thì máy chủ trả về **`PIN_REQUIRED`** (`403 PIN_REQUIRED` trên `Hình 3.12`).
- **Thực tế đối chiếu (`server/src/services/pin.ts` dòng 367–385 & `server/src/routes/transactions.ts` dòng 1180–1183):**
  - Chưa thiết lập PIN / gửi chuỗi rỗng → trả **`PIN_REQUIRED`** (`403` ở `transactions.ts` hoặc `400` ở `pin.ts`).
  - **Nhập sai PIN** → trả **`400 PIN_INVALID`** (dòng 380–384).
  - Nhập sai quá 5 lần → khóa 15 phút và trả **`429 PIN_LOCKED`** (dòng 374–378).
- **Cách sửa:** Sửa đồng bộ `UC01`, `[P415]` và Bước 37 trong `Hình 3.12`: phân biệt rõ `PIN_REQUIRED` (chưa cài/thiếu PIN), `PIN_INVALID` (`400`, nhập sai PIN) và `PIN_LOCKED` (`429`, khóa 15 phút sau 5 lần sai).

### 5. Không thống nhất mô tả xác thực trước khi đổi ảnh eKYC (`Bảng 1.1`, `FR-C02`, `Hình 4.8` vs Code)
- **Vị trí trong báo cáo:** `Bảng 1.1` (Hàng 3), `Bảng 1.2` (`FR-C02`), `[P501]`, và nội dung UI hiển thị trong `Hình 4.8` (bên phải).
- **Hiện trạng:**
  - Giao diện app chụp ở `Hình 4.8` (từ `strings_core.xml` dòng 305 `core_security_ekyc_desc_verified`) ghi: *"hệ thống yêu cầu xác thực **sinh trắc học hoặc mã PIN giao dịch**, đối chiếu khớp khuôn mặt hiện tại..."*.
  - Trong khi `Bảng 1.1` Hàng 3 và `FR-C02` viết: *"đổi ảnh eKYC sau khi xác thực PIN và FaceCheck"*.
- **Thực tế đối chiếu (`SecuritySettingsFragment.java` dòng 394–439 & `EkycCaptureFragment.java` dòng 112):**
  - Luồng hiện tại **chỉ yêu cầu mã PIN giao dịch 6 số** trước khi mở camera (`promptTransactionPinForEkycUpdate` → `POST /security/pin/verify`); nút *"Đổi ảnh khuôn mặt eKYC"* hiện chưa gọi `BiometricPrompt` làm phương án thay thế PIN.
  - Bước FaceCheck không xảy ra *trước* khi mở camera, mà xảy ra **tại máy chủ trong `POST /ekyc/update-photo`** sau khi người dùng chụp ảnh mới (so sánh ảnh mới với ảnh eKYC gốc).
- **Cách sửa:** Chỉnh lại câu chữ ở `Bảng 1.1` và `FR-C02` thành: *"đổi ảnh eKYC: xác thực mã PIN giao dịch trước khi mở camera, máy chủ dùng FaceCheck đối chiếu ảnh mới với ảnh gốc rồi chuyển chờ nhân viên duyệt lại"*. (Đồng thời nên cân nhắc chỉnh chuỗi `core_security_ekyc_desc_verified` trong app bỏ chữ *"sinh trắc học hoặc"* — hoặc bổ sung luồng sinh trắc học thật — để UI không tự mâu thuẫn với chức năng thực tế).

### 6. Ảnh chụp minh họa giao diện bị CŨ, THIẾU màn hình bắt buộc hoặc chưa chứng minh được văn bản (`Chương 4`)
- **6a. `Hình 4.3` (`Hồ sơ cá nhân` — `image23.jpeg`) là ảnh CŨ, trái ngược trực tiếp với nội dung bài viết:**
  - `[P471]` và `[P485]` mô tả rõ khách hàng *"đổi ảnh đại diện chọn từ thư viện"* (nén `< 48 KB` thành data URL, `avatarUrl <= 120.000` ký tự), và `ProfileFragment.java` (dòng 48–49, 76–78) đúng là đã chuyển sang dùng `PickVisualMedia` chọn ảnh từ thư viện.
  - Thế nhưng **`Hình 4.3` vẫn đang chụp giao diện cũ có ô nhập text `"Liên kết ảnh đại diện (tùy chọn)"`**! Cần **chụp lại ngay `Hình 4.3`** theo giao diện mới nhất.
- **6b. Thiếu hoàn toàn ảnh minh họa cho `MortgageDetailFragment` (tài khoản vay thế chấp):**
  - Đề bài (`docs/DE_BAI.md` Mục 3) bắt buộc mỗi loại trong 3 loại tài khoản (`checking`, `saving`, `mortgage`) phải có giao diện xem thông tin riêng biệt.
  - Báo cáo đã chụp `CheckingDetailFragment` (`Hình 4.16` trái) và `SavingDetailFragment` (`Hình 4.12` phải, `Hình 4.16` phải), nhưng **chưa có bất kỳ ảnh nào của `MortgageDetailFragment`** (và cũng vắng mặt trong `Bảng 4.3`). Đáng tiếc hơn là tab `Trả nợ vay` của `DepositWithdrawFragment` lại bị chụp **trùng 2 lần** ở `Hình 4.13` (phải) và `Hình 4.16` (giữa).
  - **Cách sửa:** Thay ảnh giữa ở `Hình 4.16` (hoặc thêm hình riêng) bằng màn hình **`MortgageDetailFragment`** (`Chi tiết khoản vay thế chấp`), và bổ sung `MortgageDetailFragment` vào `Bảng 4.3`.
- **6c. Ảnh minh họa chưa chứng minh đúng chi tiết vừa khẳng định trong văn bản:**
  - **`Hình 4.1` (`Màn hình đăng nhập`):** Chụp bản cũ chưa có nút `Đăng nhập nhanh demo`, dù `[P485]` ngay phía trên đề cập tới nút này (mãi sang `Hình 4.2` mới thấy; nên dẫn chiếu rõ `(Hình 4.2)` ngay ở câu nói về `Đăng nhập nhanh demo` hoặc chụp lại `Hình 4.1`).
  - **`Hình 4.9` (phải):** Chụp hộp thoại OTP cho giao dịch thường/nạp tiền (chỉ có ô nhập OTP, **không hiển thị ô nhập `Mã PIN giao dịch (6 chữ số)`**), nên chưa minh họa trực quan cho khẳng định ở `[P501]`: *"giao dịch trên 5.000.000 VNĐ cần thêm mã PIN giao dịch ở bước nhập OTP"*. Cần thay ảnh phải của `Hình 4.9` bằng ảnh hộp thoại OTP lúc đang xác nhận giao dịch `> 5.000.000 VNĐ` (thấy cả đồng hồ đếm ngược 180s + ô OTP + ô PIN 6 số).
  - **`Hình 4.4` (trái):** Phần `Nhật ký kiểm toán` ở cuối màn hình mới hiện dòng ngày `02/12/2026` rồi bị cắt mép dưới, chưa thấy danh sách sự kiện hay hộp thoại chi tiết như `[P496]` mô tả (*"Nhật ký kiểm toán được nhóm theo ngày, chạm vào một sự kiện để xem chi tiết"*).

---

## PHẦN 2 (P1) — Lỗi Kiến Trúc, Sơ Đồ UML / ERD / Mermaid & Kiểm Thử

### 7. Tất cả 3 Biểu đồ lớp (`Hình 3.3`–`3.10`) bị cắt ảnh thủ công làm rách chữ, đứt nét và thiếu lớp so với code
- **`Hình 3.3` & `Hình 3.4` (`Domain Model`):**
  - Tiêu đề bị chém ngang giữa từ: `Hình 3.3` kết thúc bằng **`"...& Quy"`** còn `Hình 3.4` bắt đầu bằng **`"Tắc Nghiệp Vụ (Pure Java 17)"`**.
  - Tên tiêu đề trong ảnh ghi **`Sơ Đồ Lớp 1/3`**, nhưng caption lại ghi **`(phần 1/2)`** và **`(phần 2/2)`** (gây khó hiểu `1/3` với `1/2`).
  - Các đường liên kết ở mép phải `Hình 3.3` và mép trái `Hình 3.4` bị cắt lơ lửng không có điểm đầu/cuối.
  - Thiếu thuộc tính/lớp so với code: `User` (`User.java`) thiếu `avatarUrl`, `dob`, `address`, `createdBy`, `updatedAt`; `Transaction` (`Transaction.java`) thiếu `requiresBiometric`, `biometricPassed`, `fromAccountNumber`, `toAccountNumber`, `toOwnerName`, `note`, `initiatedBy`; phương thức `SavingCalculator.previewSettlement()` trả về `SavingSettlementPreview` nhưng lớp `SavingSettlementPreview` không được vẽ; `SecurityStatus` đứng rời rạc không có mũi tên liên kết.
- **`Hình 3.5`, `Hình 3.6`, `Hình 3.7` (`Android Clean Architecture + MVVM`):**
  - Trong `Hình 3.5`, `package "Core Infrastructure (com.novabank.novapay.core)"` bị PlantUML phân tích dấu `.` thành 4 khung lồng nhau: `Core Infrastructure (com` → `novabank` → `novapay` → `core)`.
  - Ảnh bị cắt dọc ngay giữa hộp **`CustomerHomeFragment`** ở cạnh dưới `Hình 3.5`, và đường bao khung `Presentation Layer` bị xé giữa `Hình 3.5` và `Hình 3.6`.
  - Tiêu đề gói `Domain Layer` (`Hình 3.6`) ghi `17 Repos & 50+ UseCases` nhưng chỉ vẽ `7` Repo và `9` UseCase; gói `Data Layer` (`Hình 3.7`) ghi `17 RepositoryImpl` nhưng chỉ vẽ `8` `*RepositoryImpl` (chú thích phải ghi rõ *"các lớp tiêu biểu"*, hoặc vẽ đủ phần chính như `EkycRepositoryImpl`, `EkycApi`, `PaymentApi`, `AccountLookupApi`, `UpdateEkycPhotoUseCase`, `@OpenRouteRetrofit`). `BiometricQuickLoginStore` trên `Hình 3.5` cũng thiếu các hàm demo mới (`readDemoCredentials`, `saveDemoCredentials`).
- **`Hình 3.8`, `Hình 3.9`, `Hình 3.10` (`Backend Server`):**
  - **Cắt ngang xuyên thẳng qua class và chữ:** `StripeService` bị xẻ đôi giữa `Hình 3.8` (`createPayment...`) và `Hình 3.9`; `AppConfig` bị xẻ đôi giữa `Hình 3.8` và `Hình 3.9` (dư mẩu chữ `...(ng): string` ở góc dưới trái `Hình 3.9`); `SavingsRouter` bị chém cạnh trái ở mép phải `Hình 3.9` (chỉ còn 3 chấm xanh `○`), phần thân trôi sang `Hình 3.10`.
  - **Lạc hậu so với mã nguồn hiện tại:**
    - `EkycRouter` (`Hình 3.10`) **thiếu `POST_updatePhoto`** (`POST /ekyc/update-photo` ở `ekyc.ts` dòng 183).
    - `SecurityRouter` (`Hình 3.9`) **thiếu `POST_pinVerify`** (`POST /security/pin/verify` ở `security.ts` dòng 147).
    - `SavingsRouter` (`Hình 3.10`) ghi `POST_open(fromCheckingId, termMonths, principal, pin?)` và `POST_settle(savingId, toCheckingId, pin?)` — **thiếu tham số `otp`** (bắt buộc trong `savings.ts` và vừa nêu tại `[P424]`).
- **Giải pháp khuyến nghị:** Tuyệt đối **không dùng script cắt ảnh (`crop`) từ 1 file PNG lớn**. Hãy tách thành các file `.puml` nhỏ theo nhóm gói (mỗi hình vừa trọn 1 trang Word A4), đổi tên package không dùng dấu `.` trực tiếp trong chuỗi tên (`package "Core Infrastructure — core" as pkg_core`), cập nhật đầy đủ các endpoint/method mới nhất rồi xuất lại ảnh SVG/PNG nét cao.

### 8. Thiếu nhất quán trong đếm Collection / Subcollection và thiếu trường trên `Hình 3.11` (ERD)
- **Đếm số lượng sai/mâu thuẫn:** `[P390]`, tiêu đề `Hình 3.11` và `Bảng 1.4` đều ghi **`15 collection và 3 subcollection`** (`beneficiaries`, `notifications`, `ledger`). Nhưng thực tế:
  - Ngay trong `[P390]` lại nói `chat_sessions/{uid}/messages` cũng là subcollection (là 4);
  - Ngay dòng kế tiếp `[P391]` lại thừa nhận máy chủ còn dùng **`user_secrets/{uid}/savings_otp`** (là 5), nhưng *chưa được vẽ trong Hình 3.11*.
  - Ngoài ra ở `transactions.ts` (dòng 809) vẫn còn đoạn đọc dự phòng collection cũ `ekyc_profiles` (nên dọn khỏi code hoặc không tính vào lược đồ).
  - **Cách sửa:** Thống nhất gọi đúng thực tế là **15 collection/nhóm tài liệu gốc (trong đó 14 collection chính và 1 gốc `chat_sessions`) và 5 subcollection** (`beneficiaries`, `notifications`, `ledger`, `chat_sessions/{uid}/messages`, `user_secrets/{uid}/savings_otp`), đồng thời vẽ bổ sung `savings_otp` trực tiếp vào `Hình 3.11`.
- **Thiếu trường trên `Hình 3.11` (`06_database_erd.puml`) so với `Bảng 3.4` và code:**
  - `2. ekyc_images`: thiếu `pendingImageBase64`, `pendingReviewId`, `pendingCapturedAt`, `pendingCapturedBy` (`ekyc.ts` dòng 309–314), trong khi `Bảng 3.4` Hàng 5 đã liệt kê `pendingImageBase64, pendingReviewId`.
  - `4. transactions`: thiếu `pinVerified : Boolean` (`transactions.ts` dòng 1437), trong khi `Bảng 3.4` Hàng 8 đã có.
  - `5. transaction_drafts`: thiếu `otpVerified : Boolean`, `biometricPassed : Boolean` (`transactions.ts` dòng 1165, 1452–1453).

### 9. File nguồn PlantUML trong `docs/diagrams/` không đồng bộ với ảnh nhúng trong báo cáo
- Nguồn dưới `Hình 3.12` (`[P521]`) ghi `docs/diagrams/07_seq_high_value_3layer_transfer.puml`, nhưng kiểm tra file `.puml` này trên repo (`27/11/2026`) cho thấy **chưa có `transactionPin` và `verifyTransactionPin`**, trong khi ảnh `Hình 3.12` trong `.docx` đã vẽ thêm phần PIN (dù sai mã lỗi `403 PIN_REQUIRED`).
- Tương tự, `04_class_android_clean_mvvm.puml` và `05_class_backend_server.puml` và `06_database_erd.puml` trong `docs/diagrams/` đều chưa phản ánh các tính năng thêm ngày 01–02/12/2026 (`UpdateEkycPhotoUseCase`, `/ekyc/update-photo`, `/security/pin/verify`, `pending*`, `savings_otp`).
- **Cách sửa:** Cập nhật lại toàn bộ các tệp `.puml` trong `docs/diagrams/` và xuất lại ảnh để **code, file `.puml` và ảnh trong Word khớp nhau 100%**.

### 10. Năm sơ đồ Điều hướng (`Hình 3.14`–`3.18`) nền đen đặc lệch tông và sai tên `action_*` so với XML
- **Lỗi thẩm mỹ/in ấn:** Cả 5 ảnh Mermaid (`Hình 3.14`–`3.18`) đều để nền đen thẫm (`#0a0f1c`) kèm đổ bóng trắng, tương phản lạc lõng hoàn toàn với 14 sơ đồ nền trắng phía trước và khó đọc khi in ra giấy. Câu chú thích `[P453]` (*"Các hình điều hướng vẽ theo nền tối."*) không giải quyết được lỗi trình bày này — cần render lại bằng Mermaid theme sáng/nền trắng (`%%{init: {'theme': 'base', 'themeVariables': {'background': '#ffffff'}}}%%`).
- **Sai toàn bộ ID `action_*` so với file XML gốc (dù ghi nguồn *"vẽ lại từ nav_*.xml"*):**
  - **`Hình 3.15` (`nav_core.xml`):** Vẽ `action_to_mortgageDetail`, `action_to_checkingDetail`, `action_to_savingDetail` → Trong `nav_core.xml` (dòng 33–46) thực tế là **`action_accountRouter_to_checkingDetail`**, **`action_accountRouter_to_savingDetail`**, **`action_accountRouter_to_mortgageDetail`**.
  - **`Hình 3.18` (`nav_officer_map_ai.xml`):** Vẽ `action_to_customerManagement`, `action_to_officerEkycReview`, `action_to_interestRateManagement`, `action_to_branchMap`, `action_to_createCustomer` → Trong `nav_officer_map_ai.xml` (dòng 16–36) thực tế là **`action_officerDashboard_to_*`** và **`action_customerManagement_to_createCustomer`**.
  - **`Hình 3.16`:** Thiếu các deep link kèm tham số (`novapay://ekyc?targetUid={targetUid}`, `novapay://transactions?range={range}`) và thiếu chú thích nơi gọi `OtpVerificationDialogFragment` (vì mở bằng `show()`, không khai báo trong XML).

### 11. Mâu thuẫn giữa đoạn dẫn Mục 4.6.3 `[P589]` và cột Kết quả của `Bảng 4.4` (`TC-01`–`TC-16`)
- **Hiện trạng:**
  - `[P589]` viết: *"Sau bản cập nhật ngày 02/12/2026, ba kịch bản có luồng thay đổi (**TC-07, TC-10, TC-14**) đã được kiểm thử lại và đạt."*
  - Nhưng trong `Bảng 4.4`, chỉ có **`TC-07`** cập nhật kết quả (`Đạt; kiểm thử lại ngày 03/12/2026... (Hình 4.10)`), còn **`TC-10`** và **`TC-14`** vẫn giữ y nguyên dòng chữ chung chung **`"Đã được nhóm kiểm thử xong, kết quả đạt"`** giống 13 hàng còn lại (không ghi ngày kiểm thử lại, cũng không dẫn sang `Hình 4.16` cho `TC-10` hay ảnh minh chứng cho `TC-14`).
  - Hàng loạt test case khác đã có ảnh minh họa trong Chương 4 nhưng cột *Kết quả* ở `Bảng 4.4` bỏ qua không dẫn chiếu hình (ví dụ `TC-03` ↔ `Hình 4.18`, `TC-09` ↔ `Hình 4.18/4.20`, `TC-12` ↔ `Hình 4.15`, `TC-15` ↔ `Hình 4.23`, `TC-16` ↔ `Hình 4.17`).
  - Ngoài ra ở `TC-06` ghi *"Thanh toán hóa đơn trên 5.000.000 VNĐ..."* và dẫn `(Hình 4.9)`, nhưng ảnh trái của `Hình 4.9` thực tế là màn hình *Chuyển tiền* (`1001000002`), không phải màn hình Hóa đơn.
- **Cách sửa:** Cập nhật cụ thể kết quả kiểm thử lại cho `TC-10` (dẫn `Hình 4.16`) và `TC-14` (kèm ngày kiểm thử lại / ảnh chụp thông báo ngoài bán kính 100 km nếu có), dẫn chiếu các hình tương ứng vào cột Kết quả để bảng kiểm thử có tính thuyết phục cao hơn, và sửa mô tả `TC-06` cho khớp với `Hình 4.9` (hoặc chụp lại `Hình 4.9` với hóa đơn).

---

## PHẦN 3 (P2) — Lỗi Thể Thức Word (OpenXML), Bảng Biểu, Dẫn Nguồn & Tối Ưu Điểm Chấm

### 12. Lỗi Header giữa phần Mở đầu (`Section 4`) và phần Nội dung chính (`Section 5..13`)
- **Phát hiện từ cấu trúc XML của `.docx`:**
  - `Section 2` (`LỜI CẢM ƠN`) và `Section 3` (`CAM ĐOAN`): dùng định dạng số trang **`lowerRoman`** và gắn **`header2.xml`** (giá trị đệm `iii`).
  - **`Section 4`** (chứa `TÓM TẮT`, `ABSTRACT`, `MỤC LỤC`, `DANH MỤC HÌNH VẼ`, `DANH MỤC BẢNG BIỂU`, `DANH MỤC CÁC CHỮ VIẾT TẮT`): vẫn đặt `pgNumType` là **`lowerRoman`** (khớp với `ix, xi, xii` trong Mục lục), nhưng lại đang gắn **`header3.xml`** (là header mang giá trị đệm **`1`** và `rStyle="45"` vốn dành cho Chương 1 trở đi!), còn `Section 5..13` lại để trống `headerReference` (kế thừa ngược lại `header3.xml` của `Section 4`).
- **Rủi ro:** Một số trình xem PDF/WPS/Word khi chưa tự động recalculate field có thể hiển thị sai số trang `1` ngay ở vùng `TÓM TẮT` / `MỤC LỤC` / `DANH MỤC`, hoặc lệch định dạng font header giữa trang `iii` và trang `iv–xii`.
- **Cách sửa:** Trong Word, bật *Link to Previous* hoặc gán lại Header của `Section 4` dùng **`header2.xml`** (số La Mã), ngắt *Link to Previous* ngay đầu **`Section 5`** (Chương 1) để chỉ `Section 5..13` dùng `header3.xml` đánh số `1, 2, 3...`. Sau đó nhấn **`Ctrl + A` → `F9`** (Update Entire Table) trước khi xuất PDF.

### 13. Thiếu đồng nhất Style tiêu đề mở đầu, Cỡ chữ trang bìa lót & Thụt đầu dòng văn bản
- **Trang bìa lót (`P37`–`P43`):**
  - Tên đề tài ở bìa ngoài `[P13]` là **`24 pt`**, nhưng bìa lót `[P37]` là **`22 pt`**.
  - `[P40]` (`PHÁT TRIỂN ỨNG DỤNG DI ĐỘNG`) bị trộn 2 cỡ chữ **`20 pt` và `22 pt`** trong cùng 1 dòng; `[P43]` (`Thầy Võ Văn Thành`) bị trộn **`13 pt` và `14 pt`**.
- **Style tiêu đề các trang mở đầu không thống nhất:**
  - `LỜI CẢM ƠN` (`P47`), `CÔNG TRÌNH ĐƯỢC HOÀN THÀNH` (`P58`), `TÓM TẮT` (`P71`), `ABSTRACT` (`P79`) dùng style **`Normal`** (đổi cỡ thủ công `16 pt`).
  - `MỤC LỤC` (`P83`) dùng style **`Nội dung văn bản`** (đổi cỡ thủ công `16 pt`).
  - `DANH MỤC HÌNH VẼ` (`P163`), `DANH MỤC BẢNG BIỂU` (`P207`), `DANH MỤC CÁC CHỮ VIẾT TẮT` (`P224`), `TÀI LIỆU THAM KHẢO` (`P621`) dùng **`heading 1`** tắt đánh số (`numId="0"`).
  - *Gợi ý:* Đưa tất cả các tiêu đề không số chương về 1 chuẩn duy nhất (ví dụ style `Tiêu đề các trang mở đầu` `styleId="42"` hoặc `heading 1` với `numId="0"`). Ngoài ra, `MỤC LỤC` chưa được liệt kê trong chính Mục lục (hoặc giữ nguyên tùy mẫu Khoa, chỉ cần thống nhất hình thức chữ).

### 14. Không nhất quán định dạng Bảng biểu (`Table 1`–`Table 16`), Caption và Giao diện Sáng/Tối trong ảnh
- **Cỡ chữ trong 16 bảng nhảy 4 mức khác nhau:** `Table 1` (`13 pt`), `Table 2/3/4/6/7/11/12/14/16` (`11 pt`), `Table 5/8/10/13` (`10 pt`), còn **`Table 9` (`Bảng 3.4`) và `Table 15` (`Bảng 4.4`) bị thu xuống tận `9 pt`** (quá nhỏ để đọc thoải mái). Nên thống nhất bảng rộng dùng `10–11 pt`, bảng thường dùng `11–12 pt`, tránh dùng `9 pt`.
- **`Table 1` (`DANH MỤC CÁC CHỮ VIẾT TẮT`):** Thiếu dòng tiêu đề cột (`Viết tắt | Tên đầy đủ`), chưa bật lặp lại dòng tiêu đề khi ngắt trang (`Repeat Header Rows` / `w:tblHeader`) và chưa bật `Allow row to break across pages = false` (`w:cantSplit`) như 15 bảng còn lại (`Table 2..16`).
- **Caption & dòng nguồn:** Các dòng caption `Bảng X.Y:` và `Hình X.Y:` (`style="16"`) hiện **không in đậm (`b=False`)**; các dòng `(Nguồn: ...)` đặt trực tiếp size `12 pt` trên style `Nội dung văn bản` nhưng không bật chữ in nghiêng rõ ràng (`i=True`).
- **Khác biệt tên gọi thương hiệu:** Báo cáo dùng lẫn cả **`Nova Bank`** (có dấu cách: `[P73]`, `[P80]`, `[P228]`) lẫn **`NovaBank`** (viết liền trong toàn bộ UI ứng dụng ở `Hình 4.11`, `4.17`, `4.18`, `4.22`, `4.23`, cũng như trong package `com.novabank.novapay`). Nên chuẩn hóa dùng nhất quán **`NovaBank`** trên toàn báo cáo.
- **Ghép lẫn ảnh Dark Mode và Light Mode & chữ UI bị cắt (`ellipsize`) trong ảnh chụp (tiêu chí `UI 1.0 điểm`):**
  - Sáu hình chụp ghép nhiều màn hình cạnh nhau bị trộn cả **Dark Mode lẫn Light Mode** trong cùng một khung hình (`Hình 4.2`, `4.4`, `4.9`, `4.11`, `4.19`, `4.20`). Để báo cáo chuyên nghiệp và dễ đọc hơn khi in, nên chụp **đồng nhất 1 giao diện** (khuyến nghị Light Mode cho các ảnh minh họa chính, chỉ giữ 1 cặp ảnh minh họa khả năng hỗ trợ Dark Mode `values-night`).
  - Một số ảnh chụp hiện bị cắt/lửng chữ tiếng Việt (`...`) do tên dài trên màn hình hẹp: `Hình 4.5` (`Hậu kiểm F`), `Hình 4.8` (`Đổi ảnh khuôn...`), `Hình 4.11` (`Xin chào, Nguyễn P...`), `Hình 4.12` (`10.000.0|`), `Hình 4.13/4.16/4.20` (`Nạp trực t...`), `Hình 4.15` (`Lãi suất năm...`), `Hình 4.21` (`Mua sắ...`). Nếu kịp thời gian sửa layout/text ngắn lại rồi chụp lại thì điểm `UI 1.0` sẽ rất đẹp.

### 15. Bổ sung Tài liệu tham khảo, Cột % đóng góp (`Bảng 1.4`) và Chi tiết bảo vệ điểm theo `DE_BAI.md` / `MARKING.md`
- **Tài liệu tham khảo:** Đã trích dẫn đủ 27/27 tài liệu hiện có, nhưng còn **thiếu tài liệu chính thức của 2 công nghệ cốt lõi** được dùng xuyên suốt trong bài là **Brevo Transactional Email API** (gửi OTP 2FA) và **osmdroid** (hiển thị bản đồ OpenStreetMap trong `BranchMapFragment`), kèm **MPAndroidChart** (biểu đồ Thu/Chi tại `CustomerHomeFragment`). Nên bổ sung 2–3 mục này vào `TÀI LIỆU THAM KHẢO` theo chuẩn APA và gắn trích dẫn tương ứng ở Chương 2.
- **`Bảng 1.4` (`Phân công công việc`):** Nên bổ sung thêm cột **`Tỷ lệ đóng góp (%)`** cho từng thành viên (33.3% / 33.3% / 33.3% hoặc theo thực tế nhóm chốt) để đúng chuẩn bảng phân công đồ án TDTU.
- **Tài liệu `TOTP` (`[P300]`–`[P301]`):** Ở `[P300]` có trích dẫn chuẩn `TOTP (M'Raihi et al., 2011)` ngay trước câu nói về OTP của hệ thống; dù `[P301]` đã đính chính *"NovaPay sinh mã ngẫu nhiên ở máy chủ, không dùng thuật toán TOTP"*, bạn nên thêm cụm *"khác với..."* ngay ở `[P300]` để người đọc không hiểu nhầm.
- **Lưu ý về mã `commit b361e8a` (`[P585]`, `[P587]`):** Hiện tại `commit b361e8a` khớp chính xác với commit mới nhất trên Git. Tuy nhiên **nếu bạn cập nhật lại file `.puml`, layout hoặc code sau khi sửa báo cáo**, bắt buộc chạy lại `npm test` + `gradlew testDebugUnitTest` và **cập nhật lại mã commit mới** (hoặc ghi ngày/nhánh thay vì ghim hash cũ).
- **Bảo vệ điểm Triển khai (`DE_BAI.md` yêu cầu Google Play):** Vì nhóm đã xác nhận phân phối APK trực tiếp thay vì lên Play Store, ở Mục 4.7 hãy ghi thêm **hướng dẫn cài đặt nhanh APK + lưu ý cấu hình backend/tài khoản kiểm thử** (khớp `docs/TEST_ACCOUNTS.md`) hoặc dẫn rõ tệp APK và Video Demo đi kèm trong gói nộp để giảng viên dễ chấm nhất.

---

## PHẦN 4 — Những Số Liệu Đã Kiểm Chứng Chính Xác (Giữ Nguyên, Không Sửa Nhầm)

Các chi tiết sau trong `BaoCao_NovaPay.docx` đã được kiểm tra đối chiếu trực tiếp với mã nguồn & kết quả chạy lệnh thực tế và **HOÀN TOÀN CHÍNH XÁC**:

- **Thống kê mã nguồn:** `359` tệp Java (`app/src/main/java`), `53` layout XML (`app/src/main/res/layout`), `17` Repository interfaces (`domain/repository`) và `17` `*RepositoryImpl` (`data/repository`), `28` màn hình (`26` Fragment + `2` DialogFragment), `8` router và `8` service ở `server/src`, `5` composite index trong `firestore.indexes.json`.
- **Phiên bản thư viện (`Bảng 3.2`):** Java 17, minSdk 26, targetSdk 35, Gradle `9.6.0`, AGP `9.5.1`, Material `1.12.0`, Lifecycle `2.8.7`, Navigation `2.8.9`, Hilt `2.60.1`, RxJava `3.1.10`, RxAndroid `3.0.2`, Retrofit `2.11.0`, OkHttp `4.12.0`, Gson `2.11.0`, Firebase BoM `33.16.0`, CameraX `1.4.2`, ML Kit Face Detection `16.1.7`, ML Kit Barcode Scanning `17.3.0`, Biometric `1.1.0`, Stripe Android `21.17.0`, osmdroid `6.1.20`, MPAndroidChart `v3.1.0`, Node `>=20`, TypeScript `5.7`, Express `4.21`, Helmet `8`, Firebase Admin `13.1`, Stripe Node `17.7` → khớp 100% `gradle/libs.versions.toml`, `gradle-wrapper.properties` và `server/package.json` (**chỉ sai mỗi tên model Gemini ở Hàng 9**).
- **Kiểm thử tự động (đã chạy trực tiếp lại trên máy):**
  - Backend (`server/`): `tsc --noEmit` đạt 0 lỗi; `npm test` đạt **`12` suites, `66/66` tests pass, `0` fail** (`10` tệp `*.test.ts` + 1 `helpers/mockFirestore.ts`).
  - Android (`app/`): `.\gradlew.bat testDebugUnitTest --no-daemon` thành công (`34` lớp test, **`101/101` `@Test` pass, `0` fail, `0` skip**).
- **Nghiệp vụ bản đồ (`BranchMapFragment` & `BranchMapViewModel`):** Đã kiểm tra thực tế có lọc `3` ứng viên gần nhất theo Haversine, tính đường đi bộ qua `OpenRouteService` (`api.heigit.org`), có nút **`Chỉ đường bằng Google Maps`**, giữ nguyên vị trí thật & hiện thông báo *"Chưa có chi nhánh hoặc ATM gần vị trí này"* khi cách quá `100 km` (`TC-14`), fallback sang ĐH Tôn Đức Thắng khi mất quyền/timeout GPS 5 giây, và báo *"Chưa lấy được đường đi bộ"* nếu ORS không trả tuyến (`Hình 4.22` hiển thị tuyến đi bộ thực tế `233 m • ~3 phút đi bộ`).
- **Mục lục & Tham chiếu:** Toàn bộ `75/75` đầu mục Chương/Mục, `42/42` tên Hình, `15/15` tên Bảng khớp nhau và bookmark `_Toc*` không bị gãy; `27/27` Tài liệu tham khảo được trích dẫn đầy đủ; `30/30` chữ viết tắt được xếp đúng thứ tự A–Z và có dùng trong văn bản.

---

## Thứ tự Checklist Khắc Phục Đề Xuất

1. **Sửa nhanh phần chữ (15–30 phút):**
   - Điền ngày vào `[P63]` Trang Cam đoan.
   - Đổi `gemini-3.5-flash-lite` → `gemini-2.5-flash` trong `Bảng 3.2`.
   - Sửa `Bảng 3.4` Hàng 19 (`pinHash`, `pinAttempts`, `pinLockedUntil`, `updatedAt`), sửa `[P390]`–`[P391]` số subcollection (`5` thay vì `3`), sửa `UC01` + `[P415]` mã lỗi `PIN_INVALID` / `PIN_LOCKED`, chỉnh mô tả đổi ảnh eKYC ở `Bảng 1.1` + `FR-C02`, thống nhất tên `NovaBank`, thêm cột `%` ở `Bảng 1.4`, cập nhật `Bảng 4.4` (`TC-10`, `TC-14`, `TC-06`, dẫn chiếu hình), bổ sung `Brevo` & `osmdroid` vào Tài liệu tham khảo.
2. **Chụp bổ sung / thay ảnh UI bị cũ & thiếu:**
   - Chụp lại **`Hình 4.3`** (`ProfileFragment` bản chọn ảnh từ thư viện, bỏ ô URL cũ).
   - Bổ sung ảnh **`MortgageDetailFragment`** (thay ảnh `Trả nợ vay` bị lặp ở `Hình 4.16`) và thêm vào `Bảng 4.3`.
   - Bổ sung ảnh **hộp thoại OTP giao dịch `> 5 triệu`** có hiện ô nhập PIN 6 số (`Hình 4.9` phải) và **chi tiết `Nhật ký kiểm toán`** (`Hình 4.4`).
   - *(Khuyến khích)* Chuẩn hóa ảnh màn hình về cùng Light Mode (tránh ghép chung Light + Dark trong cùng 1 hình).
3. **Vẽ lại & đồng bộ Sơ đồ (`docs/diagrams/*.puml` & Mermaid):**
   - Xuất lại 5 sơ đồ điều hướng Mermaid (`Hình 3.14`–`3.18`) sang **nền trắng/sáng** và sửa đúng tên **`action_accountRouter_to_*`**, **`action_officerDashboard_to_*`**, **`action_customerManagement_to_createCustomer`**.
   - Cập nhật `06_database_erd.puml` (`hasPin`, `pinAttempts`, `pinLockedUntil`, `pendingImageBase64`/`pendingReviewId`, `pinVerified`, `savings_otp`) và `07_seq_high_value_3layer_transfer.puml` (`PIN_INVALID` / `PIN_LOCKED`).
   - Chia các sơ đồ lớp (`03`, `04`, `05`) thành các diagram con vừa trang để **không còn hình nào bị cắt xén chữ hoặc đứt nét**, đồng thời bổ sung `/ekyc/update-photo`, `/security/pin/verify`, tham số `otp` ở `SavingsRouter`, `SavingSettlementPreview` và các lớp thiếu.
4. **Hoàn thiện định dạng Word trước khi xuất PDF nộp:**
   - Sửa liên kết `header2.xml` cho `Section 4` (vùng số La Mã) và `header3.xml` cho `Section 5..13` (bắt đầu Chương 1).
   - Đồng bộ style tiêu đề mở đầu, cỡ chữ trang bìa lót (`22pt` / `14pt`), đồng đều cỡ chữ các bảng (`10–11pt`, thêm header cho `Table 1`), in đậm caption.
   - Bấm **`Ctrl + A` → `F9`** cập nhật lại toàn bộ số trang của *Mục lục*, *Danh mục hình vẽ*, *Danh mục bảng biểu*, rồi kiểm tra lại bản PDF xuất ra lần cuối.
