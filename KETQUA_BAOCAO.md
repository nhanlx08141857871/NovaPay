# BÁO CÁO ĐÁNH GIÁ & PHẢN BIỆN CHI TIẾT TỆP `docs/BaoCao_NovaPay.docx`

> **Tài liệu được kiểm định:** [`docs/BaoCao_NovaPay.docx`](docs/BaoCao_NovaPay.docx) (`4.194.754 bytes`, nền mẫu `TemplateBaoCaoMonHoc_KhoaCNTT.dotx`)  
> **Cơ sở đối chiếu:** Yêu cầu đề bài ([`docs/DE_BAI.md`](docs/DE_BAI.md)), Bảng tiêu chí chấm điểm ([`docs/MARKING.md`](docs/MARKING.md)), kiểm tra trực tiếp cấu trúc OpenXML (`document.xml`, `styles.xml`, `numbering.xml`, `header*.xml`, toàn bộ **36 ảnh** trong `word/media/`) và mã nguồn thực tế (`app/`, `server/`, `firestore.rules`, `firestore.indexes.json`).

---

## 1. TỔNG QUAN & KẾT LUẬN NHANH (EXECUTIVE VERDICT)

### 1.1 Mức độ sẵn sàng nộp bài
- **Kết luận chung:** **CHƯA THỂ NỘP NGAY.** Tệp `BaoCao_NovaPay.docx` hiện tại là một **bản nháp rà soát có độ trung thực rất cao** (*Draft for Leader Review*), phần nội dung chữ viết rất chắc tay nhưng đang bị **vướng 26 đoạn ghi chú chưa chốt / chờ bổ sung** (gồm 14 đoạn tô chữ đỏ `#FF0000`), nhiều hình ảnh sơ đồ bị cắt xén mất tầng kiến trúc, thiếu một số ảnh màn hình chức năng trọng tâm của đề bài và chưa chốt 2 yêu cầu triển khai bắt buộc.
- **Thống kê cấu trúc trích xuất thực tế từ tệp `.docx`:**
  - **Cấu trúc trang & mục:** `13` Sections (`9` trang dọc + `4` trang ngang cho sơ đồ lớp/ERD), `16` bảng (`1` bảng Chữ viết tắt + `15` bảng có nhãn `Bảng 1.1` → `Bảng 5.1`), `34` hình đánh số (`Hình 2.1`, `Hình 3.1`–`Hình 3.18`, `Hình 4.1`–`Hình 4.15`), `27` tài liệu tham khảo chuẩn APA 6th (Zotero), Mục lục ghi độ dài tới trang `74`.
  - **Điểm số dự kiến theo [`docs/MARKING.md`](docs/MARKING.md):**
    - Nếu **nộp nguyên trạng** (chưa gỡ chữ đỏ & chưa bổ sung ảnh): khoảng **`6.50 – 7.25 / 10.0`** (mất điểm nặng ở *Class Diagrams*, *UI Screenshots*, *Security/Transaction visual proof*, *Navigation walking path*, *Google Play/Video Demo* và *Hình thức báo cáo*).
    - Nếu **xử lý dứt điểm các hạng mục trong tài liệu này**: hoàn toàn đạt **`9.50 – 10.0 / 10.0`**.

### 1.2 Những điểm làm RẤT TỐT đáng ghi nhận của thành viên viết báo cáo
1. **Độ trung thực và đối chiếu mã nguồn xuất sắc:** Không viết lan man hay "thổi phồng" tính năng; từng phiên bản thư viện (`Bảng 3.2`), từng collection (`Bảng 3.4`), từng chỉ mục (`Bảng 3.5`), từng quy tắc nghiệp vụ (`Bảng 3.6`) và các giới hạn kỹ thuật (`Mục 5.2`) đều khớp sát với mã nguồn `app/` và `server/`.
2. **Dùng đúng mẫu chuẩn Khoa CNTT — TDTU (`TemplateBaoCaoMonHoc_KhoaCNTT.dotx`):** Đủ Bìa ngoài + Bìa phụ (có tên Thầy hướng dẫn **Võ Văn Thành** và đúng MSSV 3 thành viên), `LỜI CẢM ƠN`, `CÔNG TRÌNH ĐƯỢC HOÀN THÀNH TẠI TDTU`, `TÓM TẮT` + `ABSTRACT` song ngữ, `MỤC LỤC`, `DANH MỤC HÌNH VẼ`, `DANH MỤC BẢNG BIỂU`, `DANH MỤC CÁC CHỮ VIẾT TẮT`. Canh lề chuẩn (`Trên 3.5 cm`, `Dưới 3.0 cm`, `Trái 3.5 cm`, `Phải 2.0 cm`), dãn dòng `1.5`, thụt đầu dòng `1.27 cm`, font gốc `Times New Roman`.
3. **Văn phong học thuật chặt chẽ & có trích dẫn chuẩn APA 6th:** Có trích dẫn **Quyết định 2345/QĐ-NHNN (2023)** làm cơ sở thực tiễn cho ngưỡng sinh trắc học, toàn bộ Chương 2 dẫn nguồn đầy đủ tới Google Android Developers, Firebase, Stripe, OWASP, Haerder & Reuter (ACID), Sandhu (RBAC), Sinnott (Haversine), Martin (Clean Architecture), Fowler (Repository).
4. **Ý thức bảo mật thông tin rất tốt trên ảnh chụp thật:** Tất cả ảnh ứng dụng (`Hình 4.1`–`Hình 4.15`) đều chụp trên máy thật với tài khoản kiểm thử của nhóm, chủ động **làm mờ (`pixelate`) toàn bộ Email, số CCCD, SĐT, ảnh chân dung khách hàng và mã OTP**; đồng thời không làm lộ bất kỳ Secret Key hay tên miền riêng tư nào.

---

## 2. CÁC LỖI NGHIÊM TRỌNG & HẠNG MỤC CÒN CHƯA CHỐT (BẮT BUỘC SỬA TRƯỚC KHI NỘP)

### 2.1 Danh sách 26 thẻ `[CẦN BỔ SUNG] / [CHƯA CHỐT] / [CẦN XÁC NHẬN]` còn sót trong văn bản

Qua quét XML toàn bộ `word/document.xml`, tệp báo cáo hiện còn **26 đoạn** mang dấu hiệu bản nháp chưa hoàn thiện (gồm **14 đoạn tô chữ đỏ `FF0000`**):

| Nhóm tồn đọng | Vị trí cụ thể trong `BaoCao_NovaPay.docx` | Nội dung đang ghi & Vấn đề thực tế | Hướng xử lý dứt điểm |
| :--- | :--- | :--- | :--- |
| **1. Ngày tháng & Thông tin bìa** | • `P#51` (*Lời cảm ơn*)<br>• `P#63` (*Trang Cam đoan*)<br>• `P#261` (*Mục 1.5 Bố cục báo cáo*) | • Còn nguyên chuỗi `TP. Hồ Chí Minh, [CẦN BỔ SUNG: ngày tháng] năm 2026`.<br>• `P#261` còn dòng tự nhắc: *"học kỳ và năm học vẫn cần điền ở phần đầu báo cáo."* | Điền ngày hoàn tất nộp báo cáo vào `P#51` và `P#63`. Kiểm tra thêm *Học kỳ / Năm học / Lớp `24050201`* trên trang bìa phụ nếu mẫu Khoa có dòng đó, rồi **xóa đoạn tự nhắc `P#261`**. |
| **2. Chưa chốt Deploy Render & Google Play** | • `P#330` (*Dưới Hình 3.1*)<br>• `P#459` (*Cuối Chương 3*)<br>• `P#577–581` (*Mục 4.7 Triển khai*)<br>• `Bảng 5.1` dòng 10 (*Google Play*)<br>• `P#600`, `P#609` (*Mục 5.2 & cuối C5*) | **MÂU THUẪN TRỰC TIẾP TRONG BÀI:** `Hình 3.1` ghi nhãn **`Backend Server — Render Cloud HTTPS`**, nhưng `Mục 4.7` lại viết *"backend Node.js hiện chạy trên máy của từng thành viên và chưa triển khai lên máy chủ công khai"*, và mọi chỗ nhắc Render/Google Play đều để `[CHƯA CHỐT: nhóm trưởng quyết định]` chữ đỏ! | **Nhóm trưởng phải chọn dứt khoát 1 trong 2 phương án:**<br>• **PA1 (Khuyến nghị đúng `DE_BAI.md` & `README.md`):** Triển khai backend lên Render (hoặc xác nhận URL đang sống), xuất bản / chuẩn bị minh chứng Google Play Store (hoặc Internal Testing / `.aab`), cập nhật rõ ràng vào Mục 4.7 & Bảng 5.1.<br>• **PA2 (Nếu chỉ chạy cục bộ khi nộp):** Sửa nhãn `Hình 3.1` bỏ chữ `Render Cloud HTTPS`, xóa mọi từ "Render", giải trình trung thực ở Mục 4.7 & 5.2 rằng triển khai dưới dạng file APK cài đặt trực tiếp + Backend local *(lưu ý có thể bị trừ 0.25–0.5đ tiêu chí #3 & #6 của đề bài)*. |
| **3. Thiếu xác nhận Video Demo** | • `P#579` (*Mục 4.7*)<br>• `Bảng 5.1` dòng 12 (*Video demo*)<br>• `P#610` (*Cuối Chương 5*) | Ghi `[CẦN BỔ SUNG: nhóm xác nhận video demo; báo cáo không nêu liên kết]`. Đây là **yêu cầu bắt buộc số 5** trong `DE_BAI.md`. | Quay video theo [`demo.md`](demo.md), chèn đường dẫn (Google Drive / YouTube Unlisted) vào `Mục 4.7` và `Bảng 5.1`, rồi xóa chữ đỏ `P#610`. |
| **4. Chưa xác nhận kết quả 95 Unit Tests Android** | • `P#570` (*Mục 4.6.2*)<br>• `P#583` (*Cuối Chương 4*)<br>• `P#598` (*Mục 5.2*)<br>• `P#611` (*Cuối Chương 5*) | Đều ghi `[CẦN XÁC NHẬN: số lượng 95 theo bản nháp và theo thống kê mã nguồn; chưa chạy lại để xác nhận kết quả đạt.]` *(do khi chạy `gradlew` bằng JRE mặc định của extension IDE dễ dính lỗi thiếu `jlink.exe`)*. | **ĐÃ CHẠY XÁC MINH TRỰC TIẾP TRONG PHIÊN NÀY:**<br>• Lệnh `.\gradlew.bat testDebugUnitTest "-Dorg.gradle.java.home=C:\Program Files\Android\Android Studio\jbr" --no-daemon` thành công **`BUILD SUCCESSFUL`**, đọc XML báo cáo kết quả cho thấy **`32` test suites, `95/95` tests PASS (`0` failures, `0` errors, `0` skipped)**.<br>• Backend `npm test`: **`11` suites, `61/61` tests PASS (`0` failed)**.<br>→ **Nhóm có thể XÓA NGAY cả 4 thẻ `[CẦN XÁC NHẬN]` và bỏ ý "chưa chạy lại" ở Mục 5.2!** |
| **5. Sơ đồ lớp Android (`Hình 3.5–3.7`) bị cắt mất tầng Data** | • `P#381` (*Dưới Hình 3.7*)<br>• `P#460` (*Cuối Chương 3*) | Thành viên đã tự ghi nhận: *`[CẦN BỔ SUNG: ảnh sơ đồ lớp Android nhóm cung cấp bị cắt mất phần bên phải (tầng Data và một phần danh sách Repository)...]`* | **Lỗi nghiêm trọng 1.0đ mục Class Diagrams** — Xem phân tích chi tiết phương án sửa ở **Mục 3.3**. |
| **6. Thiếu hàng loạt ảnh giao diện màn hình cốt lõi** | • `P#497` (`4.5.1` Login sinh trắc / Quên MK / Officer)<br>• `P#505` (`CreateCustomerFragment`)<br>• `P#518` (`4.5.2` eKYC / FaceCheck / OTP)<br>• `P#538` (`4.5.3` Checking QR / Mortgage / Tất toán / PDF / Push)<br>• `P#544` (`4.5.4` Chuyển tiền / Quét QR / Stripe PaymentSheet)<br>• `P#555` (`4.5.6` Tuyến đi bộ OpenRouteService) | Gồm **6 khối chữ đỏ** liệt kê hơn 14 ảnh/trạng thái quan trọng chưa có trong báo cáo hoặc bị hỏng (màn hình camera đen, bản đồ chỉ hiện đường chim bay). | Chụp bổ sung đầy đủ theo checklist tại **Mục 4.2** (kết hợp kịch bản [`demo.md`](demo.md)) và xóa sạch toàn bộ dòng note đỏ. |
| **7. Các dòng tự nhắc việc cuối mỗi Chương** | • `P#261` (*Cuối C1*)<br>• `P#321` (*Cuối C2*)<br>• `P#458–460` (*Cuối C3*)<br>• `P#580–583` (*Cuối C4*)<br>• `P#608–611` (*Cuối C5*) | Các câu *"Các mục cần nhóm xử lý ở Chương X: ..."* được tác giả bản nháp thêm vào để nhắc nhóm trưởng. | **BẮT BUỘC XÓA HẾT** toàn bộ các mục *"Các mục cần nhóm xử lý ở Chương..."* trước khi xuất PDF nộp Khoa! |

---

## 3. ĐÁNH GIÁ CHI TIẾT VỀ THỂ THỨC WORD, SƠ ĐỒ & ĐỒ HỌA

### 3.1 Các lỗi ẩn trong cấu trúc file `.docx` (Kiểm tra cấp độ OpenXML)

1. **Tồn tại 1 tệp ảnh rác ẩn không liên quan đến dự án (`word/media/image2.png`):**
   - Trong gói `.docx` có 36 tệp ảnh (`image1.png`–`image36.jpg`), trong đó **`word/media/image2.png` (`rId16`, `233×436 px`)** hoàn toàn **không được chèn trong `word/document.xml`** (`used_in_document=False`), và nội dung của nó là **sơ đồ kiến trúc *Scaled Dot-Product Attention* (`Q, K, V -> MatMul -> Scale -> Mask -> SoftMax -> MatMul`)** của mô hình Transformer AI! Đây chắc chắn là ảnh thừa sót lại từ quá trình dựng file. Tuy không hiển thị trên trang in nhưng nên dùng công cụ tối ưu/dọn rác để xóa sạch khỏi file `.docx` trước khi nộp.
2. **Lỗi không đồng bộ Header đánh số trang ở `Section 4` (`TÓM TẮT` → `DANH MỤC`):**
   - Tài liệu chia thành **`13` Sections**: `Sec 1` (2 trang bìa dùng `header1.xml` trống), `Sec 2` (*Lời cảm ơn* dùng `header2.xml` đánh số `lowerRoman` bắt đầu `i`), `Sec 3` (*Cam đoan* kế thừa `header2.xml`), **`Sec 4` (*Tóm tắt, Abstract, Mục lục, Danh mục Hình/Bảng/Viết tắt*) đặt `fmt="lowerRoman"` nhưng lại gắn nhầm `header3.xml`**, và `Sec 5` trở đi (*Chương 1–5*) đánh số `1, 2, 3...` kế thừa `header3.xml`.
   - Ngoài ra `header3.xml` gắn thêm style `NidungvnbnChar` (`13pt`) và giá trị cache `'1'`, khác với `header2.xml`. Cần liên kết `Sec 4` về đúng `header2.xml` để phần đầu dùng thống nhất số La Mã `i..xii`, và tách riêng `header3.xml` chỉ bắt đầu từ `Sec 5` (*Chương 1*, số trang `1..N`).
3. **Lỗi danh mục tự động & metadata cũ chưa cập nhật:**
   - **Mất ký tự ở `DANH MỤC BẢNG BIỂU` (`P#213`):** Dòng mục lục ghi `Bảng 4.4: Các kịch bản kiểm thử thủ công TC-01 đến TC-` (bị cụt mất số `16`), trong khi tiêu đề thật ở Chương 4 là `Bảng 4.4: Các kịch bản kiểm thử thủ công TC-01 đến TC-16`. Cần nhấn **Update Entire Table** cho `Mục lục`, `Danh mục Hình vẽ` và `Danh mục Bảng biểu`.
   - **Metadata cũ của Template (`docProps/core.xml` & `app.xml`):** Vẫn mang tên người tạo file template gốc từ năm `2023-08-17` (`Cẩm Quang Dung`, `Phung Cao`) và thống kê cũ `Pages: 16`. Nên cập nhật `Author` thành tên nhóm trong `File → Info → Properties`.
4. **Cấu trúc Bìa & Ký tự Tab thừa:**
   - Có ký tự `\t` (Tab) nằm trước các dòng căn giữa ở Trang bìa phụ: `P#40` (`\tPHÁT TRIỂN ỨNG DỤNG DI ĐỘNG`), `P#42` (`\tNgười hướng dẫn`), `P#43` (`\tThầy Võ Văn Thành`). Trên Word căn giữa, ký tự Tab đầu dòng làm chữ bị dịch nhẹ sang phải so với các dòng phía trên!
   - Cần kiểm tra lại `TemplateBaoCaoMonHoc_KhoaCNTT.dotx` xem có chừa chỗ điền **Lớp (`24050201`)** hoặc **Học kỳ / Năm học** ở Bìa ngoài/Bìa phụ hay không để khỏi bị dư câu nhắc `P#261`.
5. **Thứ tự và độ phủ của `DANH MỤC CÁC CHỮ VIẾT TẮT` (`TABLE #1`):**
   - **Sai thứ tự bảng chữ cái:** Mục `R20: TOTP` đứng kẹt giữa `R19: RBAC` và `R21: REST`! Thêm nữa, mục `2.3.1` ghi rõ *"NovaPay không dùng thuật toán TOTP"* nên không nhất thiết phải giữ `TOTP` ở đây (hoặc nếu giữ để giải thích lý thuyết ở 2.3.1 thì phải dời xuống sau `SDK`).
   - **Thiếu nhiều từ viết tắt quan trọng** xuất hiện rất nhiều trong báo cáo như `DTO`, `ERD` (hoặc đồng bộ `ERD` có sẵn), `GPS`, `HMAC`, `JWT`, `JSON`, `ORM`/`UML`, `SHA-256`, `TLS`, `UID`, `URI`, `URL`, `XML`.
6. **Không đồng nhất kích thước chữ trong Bảng, Chú thích & Quá nhiều Section ngắt trang:**
   - Dòng chú thích `(Nguồn: ...)` dưới tất cả hình đang đặt `12pt` (trong khi văn bản chính & caption là `13pt`); các bảng dùng hỗn hợp `9pt`, `10pt`, `11pt`, `13pt` (tuy bảng to cho phép hạ cỡ chữ cho vừa trang nhưng nên chuẩn hóa thống nhất thành 2 mức: `11pt` cho bảng thường và `10pt` cho bảng đặc tả dày đặc như `Bảng 3.4`, `Bảng 4.4`, tránh nhảy `9pt`–`13pt`).
   - Do chèn 4 `Landscape Sections` (`Sec 6, 8, 10, 12`) ngay giữa các mục `3.3.1`, `3.3.2`, `3.3.3`, `3.4`, các đoạn dẫn ngắn phía trước (`P#361`, `P#371`, `P#383`, `P#394`) bị bỏ trống hơn nửa trang giấy dọc trước khi lật sang trang ngang — làm báo cáo phình lên tới **~76 trang** (riêng Chương 3 chiếm **37 trang**!).

### 3.2 Đánh giá chất lượng trực quan từng Hình Sơ đồ (Chương 2 & Chương 3)

| Hình trong báo cáo | Nguồn ảnh thực tế | Đánh giá chi tiết sau khi kiểm tra ảnh trích xuất | Mức độ lỗi & Cách khắc phục |
| :--- | :---: | :--- | :--- |
| **Hình 2.1** (*Luồng phụ thuộc Clean Architecture*) | `image3.png` (`1435×594`) | Cực kỳ sạch sẽ, nền trắng, font rõ nét, thể hiện chuẩn xác `Presentation → Domain ← Data`. | **Đạt chuẩn 100%** (giữ nguyên). |
| **Hình 3.1** (*Kiến trúc tổng thể Hybrid Cloud*) | `image4.png` (`2021×1173`) | Vẽ rất chi tiết và nét, nhưng trong hình vẫn ghi **`Backend Server — Render Cloud HTTPS`**, mâu thuẫn với Mục 4.7 (*chưa triển khai lên máy chủ công khai*). | **Cần đồng bộ:** Nếu chạy trên Render thật thì cập nhật Mục 4.7; nếu chỉ chạy máy cá nhân thì sửa lại nhãn trong `01_system_architecture.puml` và xuất lại ảnh. |
| **Hình 3.2** (*Use Case tổng quan*) | `image5.png` (`910×1810`) | Đủ 2 tác nhân & 5 nhóm chức năng. Tuy nhiên hình kéo dọc khá hẹp (`9.5 × 18.9 cm`) khiến chữ hơi nhỏ; quan hệ `UC_3Layer ..> UC_Otp : <<extend>>` đặt hơi ngược chiều đọc trực giác so với các use case giao dịch gốc. | **Chấp nhận được** (nên chỉnh PlantUML `scale` rộng hơn hoặc đổi chiều mũi tên mở rộng về phía các Use Case giao dịch nếu muốn hoàn hảo). |
| **Hình 3.3 – 3.4** (*Class Diagram Domain Model — 2 mảnh*) | `image6.png`, `image7.png` (`1496×919`, `1306×919`) | Do cắt đôi ảnh ngang thành 2 mảnh, **tiêu đề trên đỉnh hình bị chém đôi chữ** (*"...Domain Model & Quy" \| "Tắc Nghiệp Vụ"*), các đường liên kết `User → AuditLog`, `Account → Transaction`, `Account → Order` bị cắt đứt lơ lửng ở mép nối trang! | **Nên gộp lại 1 trang ngang duy nhất** (dùng `top to bottom direction` + sắp xếp 2 hàng gói trong `03_class_domain_model.puml`, xuất SVG/PNG nét cao để vừa trọn 1 trang A4 ngang không cần cắt đôi). |
| **Hình 3.5 – 3.7** (*Class Diagram Android Clean MVVM — 3 mảnh*) | `image8.png`, `image9.png`, `image10.png` (`936px` cao) | **LỖI NẶNG NHẤT:**<br>1. **Mất sạch toàn bộ `Data Layer`** (`*RepositoryImpl`, `AuthInterceptor`, `Retrofit APIs`, `Firestore DataSources`) và cắt cụt `ReviewEkycUseCase` / `OfficerRepository` ở mép phải `image10.png`.<br>2. Lỗi cú pháp `package "Core Infrastructure (com.novabank.novapay.core)"` có dấu chấm khiến PlantUML lồng **4 khung package chồng lên nhau**.<br>3. Xẻ đôi chữ của class `SessionManager`, `AccountCardAdapter` và tiêu đề ngay ở mép cắt! | **BẮT BUỘC VẼ & XUẤT LẠI 100%:** Bỏ dấu `.` hoặc đặt `set separator none` trong `04_class_android_clean_mvvm.puml`, đổi hướng bố cục dọc hợp lý hoặc tách rõ **2 sơ đồ con đúng ngữ nghĩa** (1: *Core + Presentation ↔ Domain*, 2: *Domain ↔ Data + DI Qualifiers*) thay vì lấy kéo cắt ảnh ngang! |
| **Hình 3.8 – 3.10** (*Class Diagram Backend Server — 3 mảnh*) | `image11.png`, `image12.png`, `image13.png` (`603px` cao) | Tuy có đủ class nhưng do cắt ngang thành 3 ảnh nên **các class `StripeService`, `AppConfig`, `SavingsRouter` bị xẻ đôi làm 2 mảnh** ở ngay rìa hình, chữ trong `AppConfig` bị mất góc (`normalizePrivateKey(raw: stri...`), các mũi tên từ `Services` qua `AuthMiddleware` bị cắt ngang qua 3 trang. | **Nên sửa layout thành 1 ảnh duy nhất vừa 1 trang A4 ngang** (bố cục 3 tầng thẳng đứng: *Middleware/Config → 8 Routers → 8 Services*), đọc dễ gấp nhiều lần và giảm được 2 trang trắng! |
| **Hình 3.11** (*ERD 15 Collections + 3 Subcollections*) | `image14.png` (`2526×1619`) | Đầy đủ trường, khóa chính/ngoại, kiểu dữ liệu (`Long`, `GeoPoint`, `Timestamp`) trên 1 trang ngang khá rõ. | **Đạt chuẩn** (nếu cần ghi chú kỹ hơn: `chat_sessions/{uid}/messages` thực chất cũng là subcollection thứ 4 trong cấu trúc Firestore). |
| **Hình 3.12 – 3.13** (*2 Sơ đồ Tuần tự cốt lõi*) | `image15.png` (`1830×1709`), `image16.png` (`1595×1154`) | Xuất sắc, sắc nét, vừa trọn trang dọc A4, thể hiện rõ từng bước `PENDING_FACE`, Fail-Closed `503`, `PENDING_PAYMENT` và Idempotency. | **Đạt chuẩn 100%** (giữ nguyên). |
| **Hình 3.14 – 3.18** (*5 Đồ thị Navigation vẽ bằng Mermaid*) | `image17.png`–`image21.png` | 1. **Dùng NỀN ĐEN KỊT (`#0a0f1c`) trên giấy trắng**, cực kỳ lạc tông với 13 hình PlantUML nền trắng trước đó và xấu khi in.<br>2. Ở `Hình 3.14` chữ nhãn mũi tên bị lẹm sát mép ô trắng.<br>3. Tên action trong `Hình 3.15` (`action_to_savingDetail`) và `Hình 3.18` bị rút ngắn khác với tên thật trong XML (`action_accountRouter_to_savingDetail`, `action_officerDashboard_to_*`).<br>4. Chiếm tới 6 trang làm Chương 3 dài 37 trang. | **BẮT BUỘC xuất lại nền TRẮNG** (`theme: default` / `neutral`), sửa tên `action_*` khớp XML thật, và cân nhắc **tinh gọn xuống 2–3 hình** (1 hình tổng `nav_graph` + 2 hình chi tiết hoặc gộp `Hình 3.15–3.16`) cho báo cáo gọn đẹp. |

---

## 4. ĐÁNH GIÁ CHI TIẾT NỘI DUNG KỸ THUẬT & HÌNH ẢNH ỨNG DỤNG (CHƯƠNG 1 → 5)

### 4.1 Điểm lệch hoặc thiếu sót kỹ thuật cần tinh chỉnh theo từng Chương

- **Chương 1 (`Tổng quan & Phân tích yêu cầu`):**
  - Rất tốt, `FR-C01..12`, `FR-O01..04`, `NFR-01..06` đầy đủ và khớp mã nguồn.
  - Cần bổ sung thêm **tỷ lệ đóng góp %** (hoặc xác nhận 100%) trong `Bảng 1.4` và xóa dòng nhắc việc cuối `Mục 1.5` (`P#261`).
- **Chương 2 (`Cơ sở lý thuyết & Công nghệ`):**
  - Bổ sung nhắc tới **`MPAndroidChart`** và bộ mã hóa QR **`QrBitmapEncoder` (ISO/IEC 18004)** trong `Mục 2.5 Giao diện và thiết bị`, và đề cập **Brevo API + `osmdroid`** rõ ràng hơn trong `Mục 2.4`.
  - Xóa dòng nhắc việc `P#321`.
- **Chương 3 (`Phân tích & Thiết kế`):**
  - Mục `3.4` (`P#394`): Viết *"15 collection cấp gốc và ba subcollection là beneficiaries, notifications và ledger... Collection chat_sessions có subcollection messages"* → nên diễn đạt chính xác hơn là *"15 nhóm thực thể (gồm 12 collection cấp gốc/tài liệu định danh và 4 subcollection thực tế: `beneficiaries`, `notifications`, `ledger`, `chat_sessions/{uid}/messages`)"* để tránh giám khảo bắt bẻ khi đếm trên ERD!
  - Mục `3.7` (`P#453`): Chưa giải thích rõ tại sao `ChatbotFragment` (chỉ dành cho `CUSTOMER`) lại đặt trong tệp `nav_officer_map_ai.xml` (do phân chia module C trong làm việc nhóm, đồng thời bị `MainActivity` chặn khi đăng nhập `OFFICER`).
- **Chương 4 (`Triển khai, Giao diện & Kiểm thử`):**
  - **`Bảng 4.2` (*Các endpoint backend*):**
    1. **Thiếu endpoint `GET /health`** trong bảng dù đoạn dẫn `P#486` có nhắc.
    2. **Chưa chính xác cột `Quyền` ở 2 dòng:** `GET /security/status` và `POST /security/pin/set` đang ghi quyền `Đăng nhập`, nhưng thực tế trong [`server/src/routes/security.ts`](server/src/routes/security.ts#L59-L100), cả hai route này đều **chặn `OFFICER` bằng mã `403 PERMISSION_DENIED`**, tức quyền đúng phải là **`CUSTOMER`** (chỉ có `POST /ekyc/submit` là thực sự dùng cho cả `CUSTOMER` lẫn `OFFICER` chụp hộ).
  - **`Mục 4.6.2` (*Kiểm thử Android*) & `Bảng 4.4` (*Kịch bản kiểm thử thủ công*):**
    - Thay thẻ `[CẦN XÁC NHẬN]` bằng số liệu đã kiểm chứng trực tiếp: **`32` bộ test / `95/95` test cases PASS (`0` lỗi)**.
    - Trong `Bảng 4.4`, cột *Kết quả* đang lặp lại y hệt một câu *"Đã được nhóm kiểm thử xong, kết quả đạt"* cho tất cả 16 dòng (`TC-01`..`TC-16`) — nên tóm tắt kết quả thực tế quan sát được của từng case (ví dụ số dư khớp, mã lỗi HTTP thực tế trả về, thời gian phản hồi ước lượng) để bảng có giá trị chứng minh cao hơn.
- **Chương 5 (`Kết luận, Hạn chế, Hướng phát triển`) & Tài liệu tham khảo:**
  - **Mục 5.3 (*Hướng phát triển*, `P#604`):** Viết *"Bổ sung OTP qua SMS hoặc ứng dụng xác thực, và **thông báo đẩy (push notification) theo thời gian thực**"* là **chưa chính xác với hiện trạng mã nguồn**, vì ngay trong `Mục 4.5.3` và `Hình 4.10` ứng dụng **ĐÃ CÓ** thông báo biến động số dư thời gian thực và `SystemNotificationHelper` (khi app chạy nền/mở). Câu này cần sửa thành *"Bổ sung **Firebase Cloud Messaging (FCM)** để đẩy thông báo biến động số dư ngay cả khi ứng dụng đã bị tắt hoàn toàn tiến trình nền"*.
  - **`TÀI LIỆU THAM KHẢO`:** Phong cách APA 6th (27 nguồn, tách Tiếng Việt / Tiếng Anh) rất chuẩn mực, nhưng hiện đang **thiếu tài liệu tham khảo cho `Brevo Transactional Email API` và `osmdroid`** dù chúng là các công nghệ cốt lõi xuất hiện trong Bảng 3.2.

### 4.2 Thẩm định trực tiếp 15 Ảnh Giao diện Thật (`Hình 4.1` → `Hình 4.15`) & Danh sách Ảnh Cần Chụp Bổ Sung

Qua kiểm tra từng tệp ảnh `image22.jpg` → `image36.jpg` trích từ báo cáo:

| Hình hiện có | Tệp nguồn & Màn hình thật trong ảnh | Đánh giá chi tiết (UI/UX & Bằng chứng đề bài) | Cần sửa / chụp lại? |
| :--- | :--- | :--- | :---: |
| **Hình 4.1** | `image22.jpg` (`LoginFragment`) | Đẹp, rõ logo & tagline, không lộ email. **Thiếu:** Chưa bật/chụp kèm nút & hộp thoại *Đăng nhập sinh trắc học* và *Quên mật khẩu*. | **Bổ sung ảnh ghép** |
| **Hình 4.2** | `image23.jpg` (`ProfileFragment`) | Rất sạch, rõ nhãn `Đã xác thực eKYC`, làm mờ cẩn thận Email, CCCD, SĐT. | **Giữ nguyên** |
| **Hình 4.3** | `image24.jpg` (`OfficerDashboard` + `CustomerManagement`) | Nội dung rất tốt, **NHƯNG có 2 lỗi UI nhỏ lộ trên ảnh:** (1) Tiêu đề AppBar bị cắt `Bảng điều khiển Nhân vi...`; (2) Nút FAB `+` góc dưới phải **đè lên badge `Hoạt động`** của *Nguyễn Văn Duy*. Thiếu ảnh `CreateCustomerFragment`. | **Nên chụp thêm `CreateCustomer`** |
| **Hình 4.4** | `image25.jpg` (`OfficerEkycReview`) | Rõ ảnh eKYC đã che mờ + 2 nút *Từ chối / Duyệt* + *Chụp hộ tại quầy*. Chỉ hơi bị cắt chữ ở chip thứ 3 (`Hậu kiểm F...`). | **Giữ được** |
| **Hình 4.5** | `image26.jpg` (`SecuritySettings`) | Rõ cả Đổi MK, Smart PIN 6 số, Sinh trắc học (`Keystore AES-256` — khớp `BiometricQuickLoginStore.java` dòng 177!), Khóa khẩn cấp `FROZEN`. Hạn mức hiện số thô `50000000`, label ô PIN dưới bị cắt `(n...`. | **Giữ được** |
| **Hình 4.6** | `image27.jpg` (Gmail OTP từ Brevo) | **Rất thuyết phục!** Chứng minh thực tế Email OTP `TRANSFER_INTERNAL — 100.000 đ` gửi từ NovaPay hiệu lực `180 giây`. | **Giữ nguyên** |
| **Hình 4.7** | `image28.jpg` (`CustomerHomeFragment`) | Giao diện đẹp nhưng (1) Tên bị cắt `Xin chào, Nguyễn P...`; (2) **Chưa cuộn xuống dưới nên KHÔNG THẤY Biểu đồ cột Thu/Chi (`MPAndroidChart`) và các tài khoản Tiết kiệm/Vay**! | **Cần chụp lại / ghép thêm nửa dưới Home** |
| **Hình 4.8** | `image29.jpg` (`OpenSaving` + `SavingDetail`) | **Xuất sắc!** Chứng minh rõ gốc `5.000.000 đ`, lãi `5,20%/năm`, lãi hàng tháng **`21.666 đ`** (khớp công thức `floor` 100%), số sổ mới `2085233709`. | **Giữ nguyên** |
| **Hình 4.9** | `image30.jpg` (`DepositWithdraw`: Rút tiền & Trả nợ vay) | Rõ thông tin khoản vay `350.000.000 đ`, `6.200.000 đ (Hàng tháng)`. Tab đầu hơi cụt chữ `Nạp trực...`, thẻ thông tin vay nền nâu hơi chói nhẹ. **Thiếu:** Chưa chụp tab *Nạp trực tuyến* + `Stripe PaymentSheet`. | **Bổ sung ảnh Stripe** |
| **Hình 4.10** | `image31.jpg` (`TransactionHistory` + `NotificationCenter`) | **Bằng chứng cực mạnh!** Thấy rõ dòng tiền thực tế Stripe `+10.000.000 đ`, chuyển cho *Nguyễn Văn Duy* `-1.000.000 đ`, tất toán trước hạn `2085233709`, nút `Xuất PDF`, tổng vào/ra và hộp thư thông báo. | **Giữ nguyên** *(thêm ảnh xem trước PDF & System Push càng tốt)* |
| **Hình 4.11** | `image32.jpg` (`InterestRateManagement`) | Rất rõ từng kỳ hạn & lãi suất. *(Góp ý UX nhỏ: dòng `Cập nhật bởi: uid_officer_novapay_01` đang hiện UID kỹ thuật thay vì tên nhân viên).* | **Giữ nguyên** |
| **Hình 4.12** | `image33.jpg` (`ReceiptFragment` — Chuyển nội bộ & Stripe) | Cực kỳ sắc nét, có đủ badge `2 lớp (Email OTP 2FA)` và 2 nút xuất PNG/PDF. | **Giữ nguyên** *(nên thêm biên lai `> 5M` có nhãn 3 lớp)* |
| **Hình 4.13** | `image34.jpg` (Hóa đơn, Nạp ĐT, Đặt vé/Dịch vụ) | Bộ 3 ảnh ghép cân đối, sạch đẹp, thể hiện đủ 3 nhóm Utilities của đề bài. | **Giữ nguyên** |
| **Hình 4.14** | `image35.jpg` (`BranchMapFragment`) | **LỘ KHUYẾT ĐIỂM LỚN:** Ảnh chụp đang hiện **`1,79 km • ~23 phút đi bộ (Đường chim bay)`** với đường nét đứt, chứng tỏ lúc chụp **chưa lấy được lộ trình đi bộ thật từ OpenRouteService**! Trong khi `DE_BAI.md` chấm rõ *"shortest walking path to the nearest bank office"*. | **BẮT BUỘC chụp lại khi bật `ORS_API_KEY` để hiện tuyến đi bộ màu xanh!** |
| **Hình 4.15** | `image36.jpg` (`ChatbotFragment`) | Thấy rõ bot đọc đúng số dư `54.900.000 đ` và tạo 3 nút deep link hợp lệ. Tuy nhiên câu hỏi demo mới là `"Hello"` hơi sơ sài. | **Nên chụp lại** với câu hỏi tiếng Việt (VD: *"Tháng này tôi tiêu bao nhiêu? Cho tôi đóng tiền điện"*) |

#### Tổng hợp 5 cụm ảnh BẮT BUỘC phải chụp bổ sung để không mất điểm `DE_BAI.md`
1. **Bộ 3 loại tài khoản đầy đủ:** Hiện mới có `SavingDetailFragment` (`Hình 4.8`), **còn thiếu `CheckingDetailFragment` (có hình Mã QR nhận tiền cá nhân)** và **`MortgageDetailFragment`**.
2. **Màn hình Chuyển tiền & Quét QR (`TransferFragment` & `QrScannerFragment`):** Chứng minh tự động tra cứu tên người nhận nội bộ và camera quét QR hoạt động bình thường (không bị màn hình đen).
3. **Luồng bảo mật 3 lớp `> 5.000.000 VNĐ` (Phần ăn điểm nhất của `Security`):**
   - `EkycCaptureFragment` / `FaceCheckDialogFragment` khi camera hoạt động + khung Liveness xanh.
   - Cảnh báo đỏ `FACE_MISMATCH` khi đối chiếu sai mặt.
   - Hộp thoại `OtpVerificationDialogFragment` (đếm ngược 180s + trạng thái đã qua FaceCheck/Biometric).
4. **Cổng thanh toán `Stripe PaymentSheet` (`Transaction Management`):** Ảnh màn hình tab *Nạp trực tuyến* kèm bảng nhập thẻ `4242...` của Stripe `PaymentSheet` bật lên trên màn hình.
5. **Bản đồ `OpenRouteService` tuyến đi bộ màu xanh (`Navigation`)** + phần nửa dưới `CustomerHomeFragment` thấy rõ **Biểu đồ cột `MPAndroidChart`** (kèm ảnh *Tạo khách hàng mới*, *Tất toán sổ tiết kiệm*, *Xem trước PDF*, *System Push* để sạch toàn bộ thẻ `[CẦN BỔ SUNG]`).

---

## 5. BẢNG CHẤM ĐIỂM DỰ KIẾN & LỘ TRÌNH KHẮC PHỤC CHO NHÓM

### 5.1 Ước tính điểm theo `MARKING.md` (Hiện trạng vs Sau khi sửa)

| Tiêu chí ([`docs/MARKING.md`](docs/MARKING.md)) | Điểm tối đa | Hiện trạng file hiện tại | Sau khi sửa dứt điểm | Lý do mất điểm nếu giữ nguyên bản hiện tại |
| :--- | :---: | :---: | :---: | :--- |
| **1/ Architecture** | `1.00` | `0.75` | **`1.00`** | Văn bản rất tốt, nhưng **mâu thuẫn Render vs Local** giữa Hình 3.1 và Mục 4.7 chưa được nhóm trưởng chốt. |
| **2/ Class Diagrams** | `1.00` | `0.50` | **`1.00`** | **Hình 3.5–3.7 bị cắt mất hoàn toàn Tầng Data**; các hình 3.3–3.10 cắt ngang chữ/package; Hình 3.14–3.18 nền đen lạc tông. |
| **2/ UI / UX** | `1.00` | `0.75` | **`0.95–1.00`** | Giao diện rất đẹp, chuyên nghiệp, nhưng **thiếu ảnh màn hình Checking QR, Mortgage, Transfer, QR Scanner, FaceCheck, OTP, Stripe PaymentSheet, Biểu đồ Home**. |
| **2/ Database Design** | `1.00` | `0.95` | **`1.00`** | Rất đầy đủ (ERD 15+3 nét, giải thích Index & Rules chuẩn), chỉ cần chỉnh lại diễn đạt 4 subcollection ở Mục 3.4. |
| **3/ Features (7 phân hệ)** | `5.00` | `3.50 – 3.75` | **`4.75–5.00`** | Code rất mạnh, nhưng **ảnh Chương 4 chưa chứng minh được**: `FaceCheck > 5M`, `Stripe PaymentSheet`, `Checking/Mortgage`, `OpenRouteService` đi bộ thật (`Hình 4.14` đang dính "Đường chim bay"), và `DE_BAI.md` yêu cầu Play Store + Video chưa chốt. |
| **6/ Hình thức báo cáo, demo** | `1.00` | `0.30` | **`0.95–1.00`** | Còn **26 thẻ `[CẦN BỔ SUNG]` / `[CHƯA CHỐT]` / `[CẦN XÁC NHẬN]`** chữ đỏ, ngày tháng trống, Danh mục Bảng 4.4 bị cụt chữ, thứ tự từ viết tắt `TOTP` sai bảng chữ cái, 5 hình Mermaid nền đen và chưa có link Video Demo. |
| **TỔNG CỘNG** | **`10.00`** | **`~6.75 – 7.25`** | **`9.45 – 10.00`** | Phần mềm thực tế làm rất sâu, **chỉ đang mất điểm oan vì phần hoàn thiện báo cáo & chụp ảnh minh chứng chưa xong**. |

### 5.2 Checklist hành động nhanh để chốt bản nộp hoàn hảo (Ưu tiên `P0` → `P2`)

1. **[P0 — Nhóm trưởng chốt 3 quyết định trong 15 phút]:**
   - Chốt triển khai Backend công khai lên **Render HTTPS** (và xác nhận URL hoạt động qua `/health`) hoặc thống nhất mô tả chạy Local nhất quán giữa Hình 3.1, Mục 4.7 và Bảng 5.1.
   - Chốt phương án **Google Play Store** (xuất bản / Internal Testing hoặc nộp `.aab`/`.apk` kèm giải trình rõ ở Mục 4.7 & Bảng 5.1).
   - Thực hiện quay và xuất bản **Video Demo** theo kịch bản [`demo.md`](demo.md) để lấy link chèn vào Mục 4.7 và Bảng 5.1.
2. **[P0 — Xuất lại các sơ đồ Chương 3 trong ~30 phút]:**
   - Sửa `04_class_android_clean_mvvm.puml` (bỏ dấu `.` trong tên `package`, xuất **đầy đủ cả 4 tầng không cắt mất `Data Layer`**); bố cục lại `03_class_domain_model.puml` và `05_class_backend_server.puml` để mỗi sơ đồ nằm gọn sắc nét, không xẻ đôi hộp class giữa 2 trang.
   - Xuất lại 5 đồ thị Navigation Mermaid (`Hình 3.14–3.18`) sang **nền TRẮNG**, sửa khớp tên `action_*` và nên gom gọn lại thành 2–3 hình cho Chương 3 bớt loãng.
   - Gỡ bỏ `word/media/image2.png` (ảnh rác Attention Q/K/V không dùng).
3. **[P1 — Chụp bổ sung ảnh app thật trên điện thoại theo [`demo.md`](demo.md) trong ~30 phút]:**
   - Đảm bảo `ORS_API_KEY` hoạt động để chụp lại **`Hình 4.14` có tuyến đi bộ màu xanh của OpenRouteService** (thay cho *Đường chim bay*).
   - Chụp đủ 5 cụm màn hình đang thiếu (`Checking QR & Mortgage`, `Transfer & QrScanner`, `EkycCapture & FaceCheck xanh/đỏ & OTP`, `Stripe PaymentSheet`, `Biểu đồ Thu/Chi ở nửa dưới Home`, cộng thêm `CreateCustomer`, `Tất toán tiết kiệm`, `Chatbot` hỏi câu tiếng Việt hay hơn).
4. **[P1 — Biên tập dứt điểm Chương 4 & 5 trong ~15 phút]:**
   - Xóa sạch toàn bộ **26 thẻ `[CẦN BỔ SUNG] / [CHƯA CHỐT] / [CẦN XÁC NHẬN]`**, **14 dòng chữ đỏ** và toàn bộ các đoạn *"Các mục cần nhóm xử lý ở Chương X"*.
   - Cập nhật kết quả **`95/95` Unit Tests Android (`32` suites, 100% PASS)** vào Mục `4.6.2`, `Bảng 5.1` và `Mục 5.2`.
   - Bổ sung `GET /health` và sửa quyền của `/security/status`, `/security/pin/set` thành `CUSTOMER` trong `Bảng 4.2`; sửa ý `"push notification theo thời gian thực"` ở `Mục 5.3` thành `"FCM khi tắt tiến trình nền"`.
5. **[P2 — Chốt thể thức Word trước khi xuất PDF nộp Khoa CNTT]:**
   - Điền **ngày tháng** ở *Lời cảm ơn* & *Cam đoan*; xóa `\t` thừa trên *Trang bìa phụ*; cập nhật `Author` trong *File Properties*.
   - Sửa thứ tự chữ cái & bổ sung từ viết tắt còn thiếu trong `DANH MỤC CÁC CHỮ VIẾT TẮT`.
   - Đồng bộ lại Header số trang cho `Sec 4` (La Mã) và `Sec 5..end` (Ả Rập `1..N`), rồi chọn toàn bộ văn bản nhấn **`F9` (Update Field → Update entire table)** để cập nhật chuẩn xác **Mục lục**, **Danh mục Hình vẽ** và **Danh mục Bảng biểu** (khắc phục lỗi cụt dòng `Bảng 4.4`).
