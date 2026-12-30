# MODEVA — Đặc tả Yêu cầu Ứng dụng theo chuẩn Use Case, Activity & Sequence (V1.0)

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-SPEC-350 |
| Phiên bản / Ngày | 1.0 / 2026-12-30 |
| Biểu mẫu tham chiếu | N08_3_ApplicationDevelopment_SRS.docx (Use Case, Activity, Sequence) |
| Bản Word (.docx) | `exports/word/MODEVA_ApplicationDevelopment_SRS.docx` |
| Website triển khai | https://modeva-demo.onrender.com |
| Trạng thái kiểm chứng | 31/31 Core FR đã xây dựng; CI GitHub Actions `52741849684` (`7039639`) Passed 100% |

## 1. Giới thiệu chung

Tài liệu này trình bày đầy đủ **20 Use Case cốt lõi**, **1 sơ đồ Use Case tổng quát**, **20 sơ đồ Activity (2 làn Tác nhân | Hệ thống)** và **20 sơ đồ Sequence chuẩn BCE** cho toàn bộ các nghiệp vụ đã triển khai thực tế trên hệ thống thời trang **MODEVA** (Next.js 16, TypeScript, MongoDB Atlas 25 collections, Argon2id, Render Docker). Xem thêm bản phân tích yêu cầu lịch sử tại [SRS gốc](SRS.md) và [FRD](FRD.md).

## 2. Mô tả tổng quan ứng dụng

### 2.1 Mô hình Use Case tổng quát

![Sơ đồ Use Case tổng quát MODEVA](srs-diagrams/uc-overview.png)

### 2.2 Danh sách tác nhân

| Tác nhân | Mô tả tác nhân | Ghi chú |
|---|---|---|
| **Khách vãng lai (Guest)** | Người truy cập trang chủ MODEVA chưa có phiên đăng nhập. Có thể xem bố cục trang chủ (bấm vùng trống không bị chuyển trang); khi bấm vào bất kỳ nút, liên kết, thẻ sản phẩm hay hình ảnh nào sẽ được chuyển ngay tới trang Đăng nhập / Đăng ký. | Chỉ mở công khai /, /dang-nhap, /dang-ky |
| **Khách hàng (Customer)** | Người dùng đã đăng ký và đăng nhập tài khoản. Được tìm kiếm/lọc 172 sản phẩm (5 size S–XXL), xem bảng số đo, quản lý giỏ hàng, tính báo giá, đặt hàng (COD/MoMo), theo dõi đơn cá nhân, yêu cầu hủy/trả hàng, phản ánh giao hàng và quản lý hồ sơ/sổ địa chỉ riêng. | Phạm vi own (chỉ đọc/ghi dữ liệu của chính mình) |
| **Nhân viên bán hàng (Sales Staff)** | Nhân viên tiếp nhận yêu cầu mua tại quầy/Social (POS), tra cứu hồ sơ khách hàng, xác nhận và xử lý đơn hàng được phân công, đối chiếu thanh toán MoMo/COD trong phạm vi được cấp quyền. | Phạm vi store:MODEVA_MAIN / assigned:self; bao gồm tác vụ ORD |
| **Nhân viên kho (Warehouse Staff)** | Nhân viên phụ trách soạn hàng, đóng gói, xuất kho bàn giao vận chuyển, tạo phiếu nhập kho/kiểm đếm thực nhận, kiểm kê tồn kho, tiếp nhận kiểm định hàng hoàn trả vào vùng cách ly H và gửi đề xuất sản phẩm. | Không có quyền sửa giá bán hoặc tự duyệt điều chỉnh tồn |
| **Quản lý cửa hàng (Store Manager)** | Người điều hành nghiệp vụ toàn cửa hàng: quản lý danh mục/sản phẩm/SKU/ảnh/bảng đo/chính sách công bố, phê duyệt điều chỉnh tồn kho, xét duyệt trả hàng & hoàn tiền độc lập, điều tra phản ánh giao hàng và xem 10 báo cáo vận hành. | Có quyền duyệt độc lập (independent reviewer) theo RBAC |
| **Quản trị hệ thống (Admin)** | Quản trị viên kỹ thuật chịu trách nhiệm quản lý hồ sơ tài khoản nhân viên, cấp/thu hồi quyền RBAC theo 5 vai trò gốc, khóa/mở tài khoản và vô hiệu hóa phiên khi cần. | Tách bạch quyền kỹ thuật; không mặc nhiên duyệt tiền/kho/giá |

### 2.3 Danh sách 20 Use Case cốt lõi

| ID | Tên Use Case | Mô tả ngắn gọn | Phân hệ | Mã FR |
|---|---|---|---|---|
| UC001 | Đăng nhập | Cho phép Khách hàng và 4 vai trò nhân viên đăng nhập bằng email/mật khẩu để mở phiên làm việc hợp lệ. | Xác thực & Tài khoản | FR-029, FR-030 |
| UC002 | Đăng ký tài khoản khách hàng | Cho phép khách vãng lai tạo tài khoản Khách hàng mới bằng họ tên, email và mật khẩu. | Xác thực & Tài khoản | FR-029 |
| UC003 | Đăng xuất | Cho phép người dùng kết thúc phiên làm việc hiện tại và xóa cookie phiên trên trình duyệt. | Xác thực & Tài khoản | FR-029 |
| UC004 | Quản lý hồ sơ và sổ địa chỉ cá nhân | Cho phép Khách hàng cập nhật thông tin liên hệ và quản lý danh sách địa chỉ nhận hàng mặc định. | Xác thực & Tài khoản | FR-005, FR-029, CR-001 |
| UC005 | Tìm kiếm, lọc và xem chi tiết sản phẩm | Cho phép Khách hàng tìm kiếm, lọc theo danh mục/size S–XXL/màu/giá, sắp xếp và xem chi tiết 172 sản phẩm. | Khám phá & Mua sắm | FR-002, FR-003 |
| UC006 | Quản lý giỏ hàng và xem báo giá dự kiến | Cho phép Khách hàng thêm/đổi số lượng/xóa SKU trong giỏ, áp mã giảm giá và xem báo giá tạm tính 5 phút. | Khám phá & Mua sắm | FR-008, FR-017 |
| UC007 | Đặt hàng và khởi tạo thanh toán (COD / MoMo) | Cho phép Khách hàng xác nhận đơn từ báo giá, giữ tồn nguyên tử và khởi tạo thanh toán COD hoặc MoMo QR. | Khám phá & Mua sắm | FR-006, FR-009, FR-010, FR-012, FR-013, FR-018, CR-001 |
| UC008 | Theo dõi đơn hàng cá nhân và xem chính sách | Cho phép Khách hàng tra cứu lịch sử/chi tiết đơn của riêng mình và đọc 7 trang chính sách cửa hàng. | Khám phá & Mua sắm | FR-006, FR-029, FR-031 |
| UC009 | Tiếp nhận yêu cầu mua tại quầy / Social (POS) | Cho phép Nhân viên bán hàng ghi nhận yêu cầu mua quầy/Social và lập đơn dùng chung tồn kho. | Bán hàng & Xử lý đơn | FR-004, FR-005, FR-011 |
| UC010 | Xác nhận, phân công và cập nhật đơn hàng | Cho phép Nhân viên bán hàng / Quản lý xem hàng đợi, xác nhận đơn, bàn giao người xử lý và sửa thông tin theo mốc. | Bán hàng & Xử lý đơn | FR-007, FR-014, FR-016 |
| UC011 | Soạn hàng, xuất kho, giao hàng và hoàn tất đơn | Cho phép Nhân viên kho soạn hàng, xuất kho trừ tồn Q/R, bàn giao vận chuyển và cập nhật giao/hoàn tất đơn. | Bán hàng & Xử lý đơn | FR-010, FR-014, FR-025 |
| UC012 | Đối chiếu thanh toán MoMo và thu hộ COD | Cho phép đối chiếu giao dịch MoMo (sandbox/thủ công) và ghi nhận chứng từ thu tiền mặt / bảng kê COD. | Bán hàng & Xử lý đơn | FR-012, FR-013, FR-026 |
| UC013 | Hủy đơn hàng trước và sau bàn giao | Tiếp nhận và xử lý yêu cầu hủy đơn, nhả tồn kho R an toàn hoặc theo dõi chặn kiện sau bàn giao. | Bán hàng & Xử lý đơn | FR-015, FR-010, FR-018 |
| UC014 | Xử lý yêu cầu trả hàng và hoàn tiền | Tiếp nhận yêu cầu trả hàng, kiểm định hàng hoàn vào vùng cách ly H→Q, duyệt độc lập và thực hiện hoàn tiền. | Bán hàng & Xử lý đơn | FR-020, FR-022, FR-025 |
| UC015 | Xử lý phản ánh giao hàng (chưa nhận hàng) | Ghi nhận và điều tra phản ánh khi hệ thống báo đã giao nhưng khách chưa nhận được kiện hàng. | Bán hàng & Xử lý đơn | FR-032 |
| UC016 | Quản lý danh mục, sản phẩm, SKU (5 size) và bảng đo | Cho phép Quản lý tạo/sửa/công bố/ngừng kinh doanh sản phẩm, 5 size S–XXL, media có quyền và bảng đo. | Quản trị Sản phẩm & Kho | FR-001, FR-019, FR-031 |
| UC017 | Nhập kho và kiểm định chất lượng hàng nhập | Lập phiếu nhập kho, ghi thực nhận theo chứng từ vật lý và phân loại hàng đạt (+Q) / cách ly (+H). | Quản trị Sản phẩm & Kho | FR-023, FR-025 |
| UC018 | Kiểm kê tồn kho và điều chỉnh chênh lệch | Ghi nhận số đếm kiểm kê thực tế theo SKU, lập đề nghị điều chỉnh và phê duyệt độc lập trước khi áp kho. | Quản trị Sản phẩm & Kho | FR-024, FR-025 |
| UC019 | Quản lý tài khoản nhân viên và phân quyền RBAC | Cho phép Admin tạo/cập nhật tài khoản nhân viên, khóa/mở tài khoản và cấp/thu hồi quyền theo 5 vai trò gốc. | Quản trị Hệ thống & Báo cáo | FR-030 |
| UC020 | Xem báo cáo vận hành và đối soát doanh thu | Cho phép Quản lý cửa hàng xem 10 chỉ số vận hành (RPT-01..RPT-10) theo kỳ, kênh và mốc as-of. | Quản trị Hệ thống & Báo cáo | FR-026, FR-027, FR-028 |

## 3. Đặc tả chi tiết 20 Use Case (Bảng mô tả, Activity & Sequence)

### 3.1 UC001_Đăng nhập

#### 3.1.1 Mô tả use case UC001

- **Tên usecase:** UC001_Đăng nhập
- **Mục đích:** Xác thực danh tính người dùng trên máy chủ bằng Argon2id, tạo phiên bảo mật và phân luồng đúng theo vai trò hoặc trang đích trước khi bị chặn.
- **Mô tả:** Chức năng cho phép Khách hàng, Nhân viên bán hàng, Nhân viên kho, Quản lý cửa hàng và Quản trị viên đăng nhập vào hệ thống MODEVA tại /dang-nhap.
- **Tác nhân:** Khách hàng, Nhân viên bán hàng, Nhân viên kho, Quản lý cửa hàng, Quản trị hệ thống
- **Điều kiện trước:** Người dùng đã có tài khoản ở trạng thái active trong hệ thống và đang ở trạng thái chưa đăng nhập.
- **Điều kiện sau:** Phiên làm việc được lưu trong collection sessions, cookie __Host-modeva_session được thiết lập; người dùng chuyển tới trang đích next hợp lệ hoặc /tai-khoan (Khách hàng) / /van-hanh (Nhân viên).

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Truy cập /dang-nhap (hoặc bấm vào nút/link/sản phẩm trên trang chủ khi chưa đăng nhập). | 2. Hiển thị biểu mẫu đăng nhập gồm Email, Mật khẩu và liên kết chuyển sang /dang-ky. |
| 3. Nhập địa chỉ email và mật khẩu vào các ô tương ứng. |  |
| 4. Nhấn nút Đăng nhập hoặc phím Enter. | 5. Kiểm tra giới hạn tần suất (throttle), xác thực định dạng, đối chiếu hash Argon2id trong collection users và trạng thái tài khoản. |
|  | 6. Tạo bản ghi phiên trong collection sessions, gắn cookie HttpOnly/SameSite=Lax và điều hướng tới trang đích next (hoặc /tai-khoan, /van-hanh). |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Thông báo email/mật khẩu không chính xác, tài khoản bị khóa hoặc vượt quá số lần thử cho phép (HTTP 401/429). |
|  | 5.2 Ghi nhật ký kiểm toán auth_bucket và giữ người dùng tại biểu mẫu đăng nhập (bước 2). |
| 5.2.1 Nhập lại thông tin đăng nhập chính xác (hoặc chọn Tạo tài khoản). | 5.2.2 Thực hiện kiểm tra lại thông tin tài khoản và mật khẩu. |

#### 3.1.2 Biểu đồ

**Sơ đồ Activity (UC001):**

![Sơ đồ Activity UC001](srs-diagrams/uc001-activity.png)

**Sơ đồ Sequence (UC001):**

![Sơ đồ Sequence UC001](srs-diagrams/uc001-sequence.png)

### 3.2 UC002_Đăng ký tài khoản khách hàng

#### 3.2.1 Mô tả use case UC002

- **Tên usecase:** UC002_Đăng ký tài khoản khách hàng
- **Mục đích:** Tạo danh tính tài khoản Customer mới an toàn, lưu hồ sơ ban đầu và đảm bảo email không trùng lặp.
- **Mô tả:** Chức năng cho phép khách vãng lai tự đăng ký tài khoản tại /dang-ky để sử dụng các tính năng khám phá, giỏ hàng và đặt hàng trên MODEVA.
- **Tác nhân:** Khách vãng lai (Guest)
- **Điều kiện trước:** Người dùng chưa đăng nhập và truy cập trang /dang-ky (hoặc nhấn Tạo tài khoản từ /dang-nhap).
- **Điều kiện sau:** Tài khoản mới (mật khẩu băm Argon2id, vai trò Customer) được tạo trong users và customers; hiển thị thông báo thành công cùng nút chuyển sang /dang-nhap (giữ nguyên đích next).

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Truy cập trang /dang-ky hoặc bấm liên kết Tạo tài khoản. | 2. Hiển thị biểu mẫu đăng ký gồm Họ và tên, Email, Mật khẩu, Xác nhận mật khẩu. |
| 3. Nhập đầy đủ thông tin cá nhân và mật khẩu đạt yêu cầu độ mạnh. |  |
| 4. Nhấn nút Tạo tài khoản. | 5. Kiểm tra hợp lệ dữ liệu, chuẩn hóa email, kiểm tra trùng lặp loginKey và giới hạn tần suất đăng ký. |
|  | 6. Băm mật khẩu bằng Argon2id, lưu users + customers với quyền Customer mặc định trong transaction, hiển thị màn hình thành công kèm nút Đến đăng nhập. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Thông báo lỗi chi tiết tại từng trường (email không hợp lệ, đã tồn tại, mật khẩu yếu hoặc xác nhận không khớp). |
|  | 5.2 Giữ nguyên các giá trị đã nhập hợp lệ để khách chỉnh sửa tại bước 2. |
| 5.2.1 Chỉnh sửa thông tin và nhấn Tạo tài khoản lại. | 5.2.2 Kiểm tra lại dữ liệu và lưu tài khoản mới. |

#### 3.2.2 Biểu đồ

**Sơ đồ Activity (UC002):**

![Sơ đồ Activity UC002](srs-diagrams/uc002-activity.png)

**Sơ đồ Sequence (UC002):**

![Sơ đồ Sequence UC002](srs-diagrams/uc002-sequence.png)

### 3.3 UC003_Đăng xuất

#### 3.3.1 Mô tả use case UC003

- **Tên usecase:** UC003_Đăng xuất
- **Mục đích:** Thu hồi phiên đăng nhập ở cả phía máy chủ lẫn trình duyệt nhằm bảo vệ an toàn tài khoản.
- **Mô tả:** Chức năng cho phép người dùng đã đăng nhập thoát khỏi tài khoản từ khu vực /tai-khoan hoặc /van-hanh.
- **Tác nhân:** Khách hàng, Nhân viên bán hàng, Nhân viên kho, Quản lý cửa hàng, Quản trị hệ thống
- **Điều kiện trước:** Người dùng đang có phiên đăng nhập hợp lệ trong hệ thống.
- **Điều kiện sau:** Phiên tương ứng bị đánh dấu thu hồi trong collection sessions, cookie phiên bị xóa và trình duyệt chuyển về trang chủ /.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở khu vực tài khoản (/tai-khoan) hoặc bàn làm việc (/van-hanh). | 2. Hiển thị thanh điều hướng kèm nút Đăng xuất. |
| 3. Nhấn nút Đăng xuất. | 4. Kiểm tra Origin/Intent header, xác thực phiên hiện tại. |
|  | 5. Cập nhật thu hồi phiên trong collection sessions, ghi auditLog, xóa cookie __Host-modeva_session và chuyển hướng về trang chủ /. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 4.1 Nếu phiên đã hết hạn hoặc mất kết nối mạng, hệ thống xóa cookie cục bộ và thông báo phiên đã kết thúc. |
|  | 4.2 Chuyển người dùng về /dang-nhap để đăng nhập lại khi cần. |

#### 3.3.2 Biểu đồ

**Sơ đồ Activity (UC003):**

![Sơ đồ Activity UC003](srs-diagrams/uc003-activity.png)

**Sơ đồ Sequence (UC003):**

![Sơ đồ Sequence UC003](srs-diagrams/uc003-sequence.png)

### 3.4 UC004_Quản lý hồ sơ và sổ địa chỉ cá nhân

#### 3.4.1 Mô tả use case UC004

- **Tên usecase:** UC004_Quản lý hồ sơ và sổ địa chỉ cá nhân
- **Mục đích:** Giúp khách hàng lưu sẵn thông tin người nhận để tái sử dụng khi đặt hàng mà không làm thay đổi lịch sử đơn đã chốt.
- **Mô tả:** Chức năng tại /tai-khoan cho phép Khách hàng sửa họ tên, số điện thoại liên hệ và thêm/sửa/xóa/chọn mặc định địa chỉ nhận hàng theo cơ chế kiểm soát phiên bản If-Match.
- **Tác nhân:** Khách hàng (Customer)
- **Điều kiện trước:** Khách hàng đã đăng nhập và truy cập /tai-khoan.
- **Điều kiện sau:** Hồ sơ và sổ địa chỉ trong collection customers được cập nhật kèm tăng version và ghi auditLogs; snapshot địa chỉ trên các đơn cũ giữ nguyên.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Truy cập trang /tai-khoan. | 2. Tải hồ sơ cá nhân, danh sách địa chỉ hiện hành và phiên bản dữ liệu (ETag/version). |
| 3. Chỉnh sửa thông tin liên hệ hoặc thêm/sửa/đặt địa chỉ mặc định. |  |
| 4. Nhấn nút Lưu thay đổi. | 5. Kiểm tra quyền sở hữu own, kiểm tra If-Match version, Idempotency-Key và hợp lệ các trường bắt buộc. |
|  | 6. Cập nhật collection customers, tăng version, ghi auditLogs và hiển thị thông báo đã lưu. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu dữ liệu thiếu/sai định dạng (422) hoặc phiên bản đã cũ (412 Precondition Failed), thông báo lỗi tương ứng. |
|  | 5.2 Giữ form để khách tải dữ liệu mới hoặc sửa lại trường báo lỗi. |
| 5.2.1 Tải lại phiên bản mới hoặc sửa trường lỗi rồi nhấn Lưu. | 5.2.2 Kiểm tra lại phiên bản và lưu thành công. |

#### 3.4.2 Biểu đồ

**Sơ đồ Activity (UC004):**

![Sơ đồ Activity UC004](srs-diagrams/uc004-activity.png)

**Sơ đồ Sequence (UC004):**

![Sơ đồ Sequence UC004](srs-diagrams/uc004-sequence.png)

### 3.5 UC005_Tìm kiếm, lọc và xem chi tiết sản phẩm

#### 3.5.1 Mô tả use case UC005

- **Tên usecase:** UC005_Tìm kiếm, lọc và xem chi tiết sản phẩm
- **Mục đích:** Giúp khách hàng chọn chính xác mẫu thiết kế, màu sắc, 5 cỡ S–XXL, xem bảng số đo và kiểm tra tình trạng còn hàng trước khi thêm giỏ.
- **Mô tả:** Chức năng tại /san-pham và /san-pham/[productId] truy vấn theo lô (batch SKU/inventory) để hiển thị nhanh 172 sản phẩm, 1.650 biến thể SKU, bộ ảnh theo màu nền đá vôi Địa Trung Hải và bảng số đo chuẩn.
- **Tác nhân:** Khách hàng (Customer)
- **Điều kiện trước:** Khách hàng đã đăng nhập tài khoản hợp lệ.
- **Điều kiện sau:** Hiển thị đúng danh sách sản phẩm khớp điều kiện lọc/phân trang và thông tin chi tiết SKU (giá VNĐ, tồn kho tại thời điểm kiểm tra, bảng size 5 cỡ S–XXL).

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở /san-pham từ thanh điều hướng hoặc ô tìm kiếm. | 2. Truy vấn theo lô products, skus, inventory; hiển thị bộ lọc và lưới sản phẩm phân trang cursor. |
| 3. Nhập từ khóa, chọn danh mục, size (S–XXL), màu, khoảng giá, sắp xếp và nhấn Áp dụng. | 4. Thực thi truy vấn lọc có phân trang, trả về danh sách khớp tiêu chí. |
| 5. Nhấn vào một thẻ sản phẩm để mở /san-pham/[productId]. | 6. Hiển thị ảnh theo màu, mô tả, các nút biến thể sắp xếp S→M→L→XL→XXL, tình trạng hàng và bảng hướng dẫn chọn size. |
| 7. Chọn tổ hợp size/màu, mở bảng số đo hoặc nhấn Kiểm tra lại tình trạng hàng. | 8. Đổi ảnh tương ứng màu, cập nhật URL (?sku=...&qty=...) và gọi API kiểm tra tồn kho trực tiếp không giữ hàng. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 4.1 Nếu không có sản phẩm khớp hoặc bộ lọc sai khoảng giá, hiển thị trạng thái trống trung thực cùng nút Xóa bộ lọc (không giả có hàng). |
|  | 6.1 Nếu sản phẩm đã ngừng kinh doanh (retired) hoặc ID không tồn tại, trả về trang không tìm thấy (404). |

#### 3.5.2 Biểu đồ

**Sơ đồ Activity (UC005):**

![Sơ đồ Activity UC005](srs-diagrams/uc005-activity.png)

**Sơ đồ Sequence (UC005):**

![Sơ đồ Sequence UC005](srs-diagrams/uc005-sequence.png)

### 3.6 UC006_Quản lý giỏ hàng và xem báo giá dự kiến

#### 3.6.1 Mô tả use case UC006

- **Tên usecase:** UC006_Quản lý giỏ hàng và xem báo giá dự kiến
- **Mục đích:** Cho phép khách hàng chuẩn bị giỏ hàng, kiểm tra giá gốc, mức giảm sản phẩm, mã giảm giá cấp đơn và phí giao trước khi cam kết đặt đơn.
- **Mô tả:** Chức năng trên trang chi tiết sản phẩm (nút Thêm vào giỏ) và /gio-hang. Giỏ hàng và bản báo giá không giữ tồn kho hay chiếm lượt mã giảm giá.
- **Tác nhân:** Khách hàng (Customer)
- **Điều kiện trước:** Khách hàng đã đăng nhập; các SKU được chọn đang ở trạng thái active thuộc sản phẩm published.
- **Điều kiện sau:** Giỏ hàng được lưu trong collection carts với version mới; bản báo giá dự kiến (quote, hiệu lực 5 phút) hiển thị rõ tiền hàng, giảm giá, phí và tổng dự kiến.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Chọn size/màu/số lượng tại trang chi tiết sản phẩm và nhấn Thêm vào giỏ (hoặc mở /gio-hang). | 2. Kiểm tra SKU đang bán, tạo hoặc cập nhật collection carts với Idempotency-Key và If-Match. |
| 3. Tại /gio-hang, điều chỉnh số lượng, xóa dòng hoặc nhập mã giảm giá cấp đơn và chọn hình thức nhận hàng. |  |
| 4. Nhấn Cập nhật giỏ hàng / Xem báo giá. | 5. Kiểm tra tồn khả dụng (Q − R >= qty), kiểm tra quy tắc giảm giá sản phẩm, điều kiện tối thiểu, quota và độ tương thích mã giảm giá. |
|  | 6. Trả về bản báo giá dự kiến (hiệu lực 5 phút, stockHeld=none, quotaHeld=none) hiển thị đầy đủ tiền hàng, giảm SP, giảm mã, phí vận chuyển và tổng cộng. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu SKU không đủ tồn khả dụng, đã ngừng bán hoặc mã giảm giá không đủ điều kiện/không tương thích, trả mã lỗi rõ ràng (INSUFFICIENT_STOCK / rejected / incompatible). |
|  | 5.2 Giữ nguyên giỏ để khách điều chỉnh số lượng hoặc gỡ mã giảm giá. |
| 5.2.1 Sửa số lượng hoặc bỏ mã giảm giá rồi xem lại báo giá. | 5.2.2 Tính lại báo giá hợp lệ và hiển thị trên màn hình. |

#### 3.6.2 Biểu đồ

**Sơ đồ Activity (UC006):**

![Sơ đồ Activity UC006](srs-diagrams/uc006-activity.png)

**Sơ đồ Sequence (UC006):**

![Sơ đồ Sequence UC006](srs-diagrams/uc006-sequence.png)

### 3.7 UC007_Đặt hàng và khởi tạo thanh toán (COD / MoMo)

#### 3.7.1 Mô tả use case UC007

- **Tên usecase:** UC007_Đặt hàng và khởi tạo thanh toán (COD / MoMo)
- **Mục đích:** Chốt đơn hàng an toàn dưới concurrency: giữ tồn kho Q >= R, giữ lượt mã giảm giá, lưu snapshot giá/địa chỉ bất biến và mở bước thanh toán.
- **Mô tả:** Chức năng checkout tại /gio-hang. Cho phép khách chọn địa chỉ từ sổ địa chỉ (CR-001) hoặc nhập mới, chọn phương thức COD hoặc MoMo và xác nhận đồng ý (consent) với Idempotency-Key chống đặt trùng.
- **Tác nhân:** Khách hàng (Customer)
- **Điều kiện trước:** Khách hàng đã đăng nhập, có giỏ hàng hợp lệ và bản báo giá còn hiệu lực.
- **Điều kiện sau:** Trong 1 MongoDB transaction: tăng tồn đã giữ R trong inventory, ghi stockReservations & couponUsages, tạo đơn hàng trạng thái Pending trong orders (kèm snapshot bất biến), đóng giỏ hàng và tạo phiên thanh toán COD hoặc MoMo QR.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Từ bản báo giá hợp lệ tại /gio-hang, nhấn Tiếp tục thanh toán. | 2. Hiển thị bước xác nhận đặt hàng gồm địa chỉ giao (chọn từ sổ địa chỉ hoặc nhập mới), phương thức thanh toán (COD / MoMo) và tổng thanh toán. |
| 3. Chọn/kiểm tra địa chỉ, phương thức thanh toán và tick xác nhận đồng ý đặt đơn. |  |
| 4. Nhấn Xác nhận đặt hàng. | 5. Thực thi MongoDB transaction: kiểm tra bản ghi giá/tồn/quote chưa đổi, kiểm tranh chấp Q − R >= qty, kiểm quota mã giảm giá và Idempotency-Key. |
|  | 6. Tăng R trong inventory, tạo stockReservations, couponUsages, lưu đơn hàng Pending trong orders, đóng carts và hiển thị màn hình mã đơn / mã QR MoMo thanh toán. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu báo giá hết hạn, giá thay đổi, hết tồn khả dụng do tranh chấp đồng thời hoặc hết quota mã, hủy transaction (không giữ dở) và thông báo cụ thể. |
|  | 5.2 Nếu gặp lỗi mạng không rõ kết quả (UnknownTransactionCommitResult), giữ nguyên Idempotency-Key trên trình duyệt để tra cứu lại cùng ý định, tuyệt đối không tạo đơn thứ hai. |
| 5.2.1 Nhấn kiểm tra lại giao dịch cũ hoặc cập nhật báo giá mới. | 5.2.2 Trả về đơn đã tạo (replay an toàn) hoặc cho phép đặt lại. |

#### 3.7.2 Biểu đồ

**Sơ đồ Activity (UC007):**

![Sơ đồ Activity UC007](srs-diagrams/uc007-activity.png)

**Sơ đồ Sequence (UC007):**

![Sơ đồ Sequence UC007](srs-diagrams/uc007-sequence.png)

### 3.8 UC008_Theo dõi đơn hàng cá nhân và xem chính sách

#### 3.8.1 Mô tả use case UC008

- **Tên usecase:** UC008_Theo dõi đơn hàng cá nhân và xem chính sách
- **Mục đích:** Cung cấp minh bạch tiến độ xử lý đơn, tình trạng thanh toán, việc còn chờ và các điều khoản giao/đổi trả/bảo mật.
- **Mô tả:** Chức năng tại /don-hang, /don-hang/[orderId], /thong-tin và /thong-tin/[policyKey]. Dữ liệu đơn được cách ly nghiêm ngặt theo chủ sở hữu userId.
- **Tác nhân:** Khách hàng (Customer)
- **Điều kiện trước:** Khách hàng đã đăng nhập tài khoản hợp lệ.
- **Điều kiện sau:** Hiển thị danh sách đơn thuộc tài khoản hiện tại, chi tiết snapshot từng đơn hoặc nội dung chính sách công bố hiện hành.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở mục Đơn của bạn (/don-hang) hoặc Thông tin & chính sách (/thong-tin). | 2. Kiểm tra phiên sở hữu, tải danh sách đơn phân trang của khách (hoặc 7 mục chính sách). |
| 3. Chọn một mã đơn để mở /don-hang/[orderId] (hoặc chọn 1 trang chính sách như Đổi trả 30 ngày). | 4. Kiểm tra đúng chủ sở hữu đơn hàng trên server. |
|  | 5. Hiển thị chi tiết dòng SKU, snapshot giá/địa chỉ, trạng thái đơn, trạng thái thu tiền riêng biệt, dòng thời gian và các thao tác hợp lệ (hủy/trả hàng/phản ánh). |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 4.1 Nếu khách nhập mã đơn của tài khoản khác hoặc mã không tồn tại, trả 404 Not Found (không tiết lộ sự tồn tại đơn của người khác). |
|  | 4.2 Nếu truy cập policyKey không hợp lệ, hiển thị trang 404 kèm lối về hợp lệ. |

#### 3.8.2 Biểu đồ

**Sơ đồ Activity (UC008):**

![Sơ đồ Activity UC008](srs-diagrams/uc008-activity.png)

**Sơ đồ Sequence (UC008):**

![Sơ đồ Sequence UC008](srs-diagrams/uc008-sequence.png)

### 3.9 UC009_Tiếp nhận yêu cầu mua tại quầy / Social (POS)

#### 3.9.1 Mô tả use case UC009

- **Tên usecase:** UC009_Tiếp nhận yêu cầu mua tại quầy / Social (POS)
- **Mục đích:** Chuẩn hóa tiếp nhận đơn quầy/Facebook/Zalo trên một nguồn SKU/tồn kho chung, lưu cả yêu cầu thành công lẫn không thành công.
- **Mô tả:** Chức năng tại /van-hanh/tiep-nhan/[requestId] và /van-hanh/don-hang cho phép Sales Staff tạo purchaseRequest, tra SKU, gắn hồ sơ khách hoặc giữ khách quầy ẩn danh hợp lệ và chốt đơn.
- **Tác nhân:** Nhân viên bán hàng (Sales Staff)
- **Điều kiện trước:** Nhân viên đã đăng nhập với quyền Sales Staff hợp lệ (scope store:MODEVA_MAIN).
- **Điều kiện sau:** Yêu cầu được lưu trong purchaseRequests kèm người phụ trách và kết quả; nếu chốt thành đơn, tồn kho R được giữ nguyên tử trên cùng nguồn tồn website.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở phân hệ Tiếp nhận / Bán hàng tại /van-hanh/don-hang. | 2. Kiểm tra quyền Sales Staff, hiển thị giao diện ghi nhận yêu cầu quầy/Social. |
| 3. Chọn kênh (Quầy/Social), tra SKU, nhập số lượng, gắn hồ sơ khách (hoặc để khách quầy ẩn danh) và ghi chú đủ/thiếu thông tin. |  |
| 4. Nhấn Lưu yêu cầu / Chốt đơn hàng. | 5. Kiểm tra tồn khả dụng Q − R, chính sách giá hiện hành và tính hợp lệ của thông tin giao/nhận. |
|  | 6. Lưu purchaseRequests và (nếu chốt đơn) tạo đơn hàng trong orders kèm giữ tồn R trong cùng transaction, ghi nhận auditLogs. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu khách chưa chốt hoặc thiếu thông tin giao hàng, lưu yêu cầu với kết quả pending/lost (không ép tạo đơn giả). |
|  | 5.2 Nếu hết hàng ở SKU chọn, từ chối giữ tồn (không ưu tiên quầy vượt tồn Q − R) và thông báo để tư vấn size/màu khác. |

#### 3.9.2 Biểu đồ

**Sơ đồ Activity (UC009):**

![Sơ đồ Activity UC009](srs-diagrams/uc009-activity.png)

**Sơ đồ Sequence (UC009):**

![Sơ đồ Sequence UC009](srs-diagrams/uc009-sequence.png)

### 3.10 UC010_Xác nhận, phân công và cập nhật đơn hàng

#### 3.10.1 Mô tả use case UC010

- **Tên usecase:** UC010_Xác nhận, phân công và cập nhật đơn hàng
- **Mục đích:** Quản lý hàng đợi xử lý rõ trách nhiệm cá nhân, tách người tạo với người phụ trách và kiểm soát mọi thay đổi trên đơn hàng.
- **Mô tả:** Chức năng tại /van-hanh/don-hang cho phép xác nhận đơn (Pending → Confirmed), phân công/nhận xử lý có lịch sử bàn giao và sửa trường được phép trước khi bàn giao vận chuyển.
- **Tác nhân:** Nhân viên bán hàng (Sales Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Nhân viên có quyền order.read_scope / order.confirm_process; đơn hàng đang ở trạng thái cho phép thao tác.
- **Điều kiện sau:** Đơn hàng cập nhật trạng thái/người phụ trách/revision mới trong orders kèm tăng version và lưu lịch sử trước/sau trong auditLogs.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở hàng đợi đơn hàng tại /van-hanh/don-hang. | 2. Kiểm tra quyền theo phạm vi, tải danh sách đơn kèm bộ lọc trạng thái và người phụ trách hiện hành. |
| 3. Chọn một đơn hàng ở trạng thái Pending/Confirmed và chọn thao tác (Xác nhận / Phân công / Sửa địa chỉ-ghi chú). |  |
| 4. Nhập lý do thay đổi và nhấn Lưu thao tác. | 5. Kiểm tra quyền, phiên bản If-Match, điều kiện chuyển trạng thái và ràng buộc trường được sửa theo mốc. |
|  | 6. Cập nhật orders (tăng version, ghi revision/handoff mới), lưu auditLogs và cập nhật lại hàng đợi. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu đơn đã bị người khác cập nhật trước (412 Precondition Failed) hoặc đã chuyển sang Shipping nên bị khóa sửa (409), từ chối và báo rõ. |
|  | 5.2 Yêu cầu nhân viên tải lại phiên bản mới nhất trước khi quyết định. |

#### 3.10.2 Biểu đồ

**Sơ đồ Activity (UC010):**

![Sơ đồ Activity UC010](srs-diagrams/uc010-activity.png)

**Sơ đồ Sequence (UC010):**

![Sơ đồ Sequence UC010](srs-diagrams/uc010-sequence.png)

### 3.11 UC011_Soạn hàng, xuất kho, giao hàng và hoàn tất đơn

#### 3.11.1 Mô tả use case UC011

- **Tên usecase:** UC011_Soạn hàng, xuất kho, giao hàng và hoàn tất đơn
- **Mục đích:** Thực hiện đúng vòng đời thực thi đơn hàng (Confirmed → Processing → Shipping → Delivered → Completed), trừ tồn kho chính xác một lần khi xuất kho.
- **Mô tả:** Chức năng tại /van-hanh/soan-hang và /van-hanh/hoan-tat. Xuất kho trừ đồng thời Q và R một lần duy nhất trong stockMovements; tách biệt mốc bàn giao/giao hàng với trạng thái thu tiền.
- **Tác nhân:** Nhân viên kho (Warehouse Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Đơn hàng ở trạng thái Confirmed (có phần giữ tồn R hợp lệ); nhân viên có quyền fulfillment/delivery.
- **Điều kiện sau:** Tồn kho Q và R được trừ đúng 1 lần trong inventory + stockMovements; đơn hàng chuyển lần lượt Processing → Shipping → Delivered → Completed kèm chứng từ bàn giao trong shipments.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở danh sách soạn hàng tại /van-hanh/soan-hang. | 2. Hiển thị các đơn Confirmed/Processing cần soạn kèm chi tiết SKU, size, màu, số lượng. |
| 3. Nhấn Bắt đầu soạn hàng (Confirmed → Processing), kiểm đủ kiện và nhập mã bàn giao vận chuyển. |  |
| 4. Nhấn Xác nhận xuất kho & bàn giao. | 5. Kiểm tra không có yêu cầu hủy đang chặn, kiểm tra phần giữ tồn R và Idempotency-Key. |
|  | 6. Thực thi transaction: trừ Q và R trong inventory, ghi stockMovements (kind=ship), tạo bản ghi shipments, chuyển đơn sang Shipping; khi có nguồn giao thành công cập nhật Delivered và hoàn tất Completed tại /van-hanh/hoan-tat. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu đơn đang có yêu cầu hủy chưa xử lý hoặc bàn giao trả kết quả bất định (unknown), không cho xuất/giao lặp mù mà đưa vào danh sách cần đối soát. |
|  | 5.2 Nếu có phản ánh chưa nhận hàng đang mở, chặn chuyển Completed cho tới khi kết luận điều tra. |

#### 3.11.2 Biểu đồ

**Sơ đồ Activity (UC011):**

![Sơ đồ Activity UC011](srs-diagrams/uc011-activity.png)

**Sơ đồ Sequence (UC011):**

![Sơ đồ Sequence UC011](srs-diagrams/uc011-sequence.png)

### 3.12 UC012_Đối chiếu thanh toán MoMo và thu hộ COD

#### 3.12.1 Mô tả use case UC012

- **Tên usecase:** UC012_Đối chiếu thanh toán MoMo và thu hộ COD
- **Mục đích:** Ghi nhận dòng tiền tách biệt với trạng thái giao hàng, theo dõi rõ gross/phí/net và ngăn nhân đôi khoản thu khi nhận lại sự kiện.
- **Mô tả:** Chức năng tại /van-hanh/momo và /van-hanh/cod. Mọi khoản thu phải có tham chiếu nguồn (eventId / mã giao dịch MoMo / bảng kê COD); không coi màn hình quay về hoặc trạng thái Delivered là đã nhận tiền.
- **Tác nhân:** Nhân viên bán hàng (Sales Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Đơn hàng đã có nghĩa vụ thanh toán COD hoặc MoMo đang chờ xác nhận; nhân viên có quyền cod.record_evidence / money.reconcile.
- **Điều kiện sau:** Bản ghi trong payments / momoLedger được cập nhật trạng thái confirmed kèm số tiền gross/phí/net, mốc occurredAt và recordedAt riêng biệt; đơn hàng cập nhật trạng thái thanh toán.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở phân hệ đối chiếu tại /van-hanh/momo hoặc /van-hanh/cod. | 2. Hiển thị danh sách khoản thu chờ xác minh, chờ đối chiếu hoặc lệch số tiền. |
| 3. Chọn khoản thanh toán, nhập mã tham chiếu giao dịch/bảng kê COD, số tiền thực nhận, phí khấu trừ và mốc thực xảy ra. |  |
| 4. Nhấn Ghi nhận đối chiếu. | 5. Kiểm tra quyền, chống trùng eventId/Idempotency-Key và so khớp số tiền với nghĩa vụ đơn hàng. |
|  | 6. Cập nhật payments/momoLedger trong transaction, lưu tách biệt occurredAt/recordedAt và ghi auditLogs. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu mã giao dịch đã được ghi nhận trước đó (replay), trả về kết quả đối chiếu gốc mà không nhân đôi số tiền. |
|  | 5.2 Nếu số tiền thực nhận lệch với đơn hàng hoặc thiếu bằng chứng, đánh dấu trạng thái needs_reconciliation để Quản lý xử lý. |

#### 3.12.2 Biểu đồ

**Sơ đồ Activity (UC012):**

![Sơ đồ Activity UC012](srs-diagrams/uc012-activity.png)

**Sơ đồ Sequence (UC012):**

![Sơ đồ Sequence UC012](srs-diagrams/uc012-sequence.png)

### 3.13 UC013_Hủy đơn hàng trước và sau bàn giao

#### 3.13.1 Mô tả use case UC013

- **Tên usecase:** UC013_Hủy đơn hàng trước và sau bàn giao
- **Mục đích:** Ngăn xung đột giữa thao tác hủy và giao hàng, bảo đảm chỉ nhả tồn R khi chưa xuất kho và không để tồn âm.
- **Mô tả:** Chức năng tại /van-hanh/huy-don và /don-hang/[orderId]. Phân tách rõ nhánh hủy trước bàn giao (nhả R trực tiếp) và sau bàn giao (yêu cầu chặn hàng với đơn vị vận chuyển, chờ xác nhận kết quả).
- **Tác nhân:** Khách hàng (Customer), Nhân viên bán hàng (Sales Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Đơn hàng chưa hoàn tất/trả hàng; tác nhân có quyền đề nghị hoặc quyết định hủy đơn.
- **Điều kiện sau:** Nếu hủy thành công trước xuất kho: đơn chuyển Cancelled, nhả phần giữ tồn R và xử lý quota mã theo policy; nếu sau bàn giao: ghi nhận tác vụ chặn vận chuyển chờ kết quả rõ.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở đơn hàng cần hủy tại /don-hang/[orderId] hoặc /van-hanh/huy-don. | 2. Kiểm tra mốc trạng thái đơn hiện tại (Pending/Confirmed/Processing hay đã Shipping). |
| 3. Nhập lý do hủy đơn và nhấn Gửi yêu cầu / Duyệt hủy. | 4. Kiểm tra quyền, phiên bản If-Match và trạng thái bàn giao vận chuyển. |
|  | 5. Nếu chưa bàn giao: thực thi transaction chuyển đơn sang Cancelled, giảm R trong inventory (không tăng Q), cập nhật stockReservations/couponUsages và ghi auditLogs. |
|  | 6. Nếu đã bàn giao: tạo yêu cầu chặn hàng (intercept) gửi mock carrier và ghi trạng thái chờ xác nhận, không tự hủy mù. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 4.1 Nếu đơn đã giao thành công (Delivered/Completed), từ chối hủy và hướng dẫn chuyển sang luồng Trả hàng (UC014). |
|  | 6.1 Nếu đơn vị vận chuyển báo chặn thất bại hoặc chưa rõ, giữ nguyên trạng thái đang vận chuyển và ghi nhận việc chờ xử lý khi hàng quay đầu. |

#### 3.13.2 Biểu đồ

**Sơ đồ Activity (UC013):**

![Sơ đồ Activity UC013](srs-diagrams/uc013-activity.png)

**Sơ đồ Sequence (UC013):**

![Sơ đồ Sequence UC013](srs-diagrams/uc013-sequence.png)

### 3.14 UC014_Xử lý yêu cầu trả hàng và hoàn tiền

#### 3.14.1 Mô tả use case UC014

- **Tên usecase:** UC014_Xử lý yêu cầu trả hàng và hoàn tiền
- **Mục đích:** Kiểm soát chặt chẽ hàng hoàn trả (chưa đạt không tự mở bán) và ngân sách hoàn tiền (không hoàn vượt số đã thu).
- **Mô tả:** Chức năng xuyên suốt từ /don-hang/[orderId] → /tra-hang/[caseId] đến /van-hanh/tra-hoan và /van-hanh/hoan-tien/[refundId]. Tách bạch 3 bước: nhận/kiểm hàng kho (H→Q), xét điều kiện trả, duyệt & thực hiện hoàn tiền mock.
- **Tác nhân:** Khách hàng (Customer), Nhân viên kho (Warehouse Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Đơn hàng đã ở trạng thái Delivered/Completed trong thời hạn quy định; số lượng yêu cầu trả không vượt quá số lượng còn lại trên dòng đơn.
- **Điều kiện sau:** Hồ sơ returnCases ghi nhận đầy đủ quyết định và lựa chọn khách; hàng đạt chuẩn mới chuyển từ H sang Q trong inventory; khoản hoàn tiền (refunds) được duyệt độc lập và không vượt ngân sách đã thu.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Khách hàng mở đơn đã giao tại /don-hang/[orderId], chọn dòng SKU/số lượng trả và gửi yêu cầu. | 2. Tạo hồ sơ returnCases trạng thái pending (kể cả khi cần xét thêm) và chuyển tới /tra-hang/[caseId]. |
| 3. Nhân viên kho tiếp nhận hàng gửi về tại /van-hanh/tra-hoan, nhập số lượng vào vùng cách ly H và ghi kết quả kiểm định (đạt / lỗi). | 4. Ghi stockMovements nhận hàng cách ly; chỉ phần đạt chuẩn được chuyển H → Q vào tồn sẵn bán. |
| 5. Quản lý xét điều kiện chính sách, lập đề nghị hoàn tiền và phê duyệt độc lập tại /van-hanh/hoan-tien/[refundId]. | 6. Kiểm tra số dư còn được hoàn (đã thu − đã hoàn − đang xử lý), thực hiện hoàn tiền mock, cập nhật refunds, returnCases và chuyển đơn sang Returned nếu hoàn trả toàn phần. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 2.1 Nếu số lượng trả vượt quá số đã mua còn lại, từ chối với mã RETURN_QUANTITY_EXCEEDED. |
|  | 6.1 Nếu người đề nghị và người duyệt trùng nhau (thiếu independent reviewer) hoặc số tiền vượt ngân sách đã thu, từ chối thực hiện hoàn tiền (409/403). |

#### 3.14.2 Biểu đồ

**Sơ đồ Activity (UC014):**

![Sơ đồ Activity UC014](srs-diagrams/uc014-activity.png)

**Sơ đồ Sequence (UC014):**

![Sơ đồ Sequence UC014](srs-diagrams/uc014-sequence.png)

### 3.15 UC015_Xử lý phản ánh giao hàng (chưa nhận hàng)

#### 3.15.1 Mô tả use case UC015

- **Tên usecase:** UC015_Xử lý phản ánh giao hàng (chưa nhận hàng)
- **Mục đích:** Bảo vệ quyền lợi khách hàng và bằng chứng đối soát với đơn vị vận chuyển, tránh tự ý đóng đơn hay hoàn tiền thiếu căn cứ.
- **Mô tả:** Chức năng tại /van-hanh/phan-anh-giao-hang và /van-hanh/phan-anh-giao-hang/[disputeId]. Gắn hồ sơ phản ánh với sự kiện giao hàng, phân công người kiểm tra, lưu chứng cứ và kết luận có thẩm quyền.
- **Tác nhân:** Khách hàng (Customer), Nhân viên bán hàng (Sales Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Đơn hàng đã có bản ghi báo giao thành công (Delivered) từ nguồn vận chuyển.
- **Điều kiện sau:** Hồ sơ dispute lưu trọn bằng chứng, người phụ trách và kết luận cuối cùng; đơn hàng không bị tự động sửa trạng thái giao nếu thiếu kết luận hợp lệ.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Khách hàng (hoặc nhân viên hỗ trợ) gửi phản ánh chưa nhận được hàng gắn với đơn Delivered. | 2. Tạo hồ sơ trong collection disputes, tự động chặn chuyển đơn sang Completed trong khi đang điều tra. |
| 3. Nhân viên/Quản lý mở /van-hanh/phan-anh-giao-hang/[disputeId], bổ sung bằng chứng đối chiếu vận chuyển. |  |
| 4. Quản lý nhập kết luận điều tra và nhấn Đóng hồ sơ phản ánh. | 5. Kiểm tra thẩm quyền kết luận, sự đầy đủ của bằng chứng và phiên bản If-Match. |
|  | 6. Lưu kết luận trong disputes, ghi auditLogs và mở hướng xử lý tiếp theo (giao lại / đề nghị hoàn tiền riêng nếu đủ căn cứ). |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu thiếu bằng chứng xác minh hoặc tài khoản không có quyền kết luận phản ánh, hệ thống giữ hồ sơ ở trạng thái investigating (403/422). |

#### 3.15.2 Biểu đồ

**Sơ đồ Activity (UC015):**

![Sơ đồ Activity UC015](srs-diagrams/uc015-activity.png)

**Sơ đồ Sequence (UC015):**

![Sơ đồ Sequence UC015](srs-diagrams/uc015-sequence.png)

### 3.16 UC016_Quản lý danh mục, sản phẩm, SKU (5 size) và bảng đo

#### 3.16.1 Mô tả use case UC016

- **Tên usecase:** UC016_Quản lý danh mục, sản phẩm, SKU (5 size) và bảng đo
- **Mục đích:** Quản trị dữ liệu chuẩn toàn bộ danh mục thời trang MODEVA mà vẫn bảo toàn dấu vết lịch sử các đơn hàng cũ.
- **Mô tả:** Chức năng tại /van-hanh/san-pham. Quản lý cửa hàng thực hiện tạo/sửa danh mục, sản phẩm, biến thể SKU (mã, màu, size S–XXL, giá VNĐ), ảnh đã duyệt quyền, bảng đo (cm), công bố (publish), ngừng bán (retire) và công bố chính sách. Nhân viên kho chỉ được gửi đề xuất (proposal).
- **Tác nhân:** Quản lý cửa hàng (Store Manager), Nhân viên kho (Warehouse Staff - chỉ đề xuất)
- **Điều kiện trước:** Người dùng đã đăng nhập với quyền catalogue.write_master (Quản lý) hoặc catalogue.propose_identity (Kho).
- **Điều kiện sau:** Dữ liệu trong categories / products / skus / policies được cập nhật kèm tăng version và ghi auditLogs; lệnh ngừng bán dùng state=retired thay vì xóa cứng.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở khu vực quản trị tại /van-hanh/san-pham. | 2. Kiểm tra quyền, tải danh sách sản phẩm phân trang và các tab thao tác (Sản phẩm, SKU, Ảnh, Bảng đo, Công bố, Ngừng bán, Chính sách). |
| 3. Chọn sản phẩm (hoặc tạo mới), nhập thông tin danh mục/SKU/giá VNĐ/ảnh có quyền/bảng đo và lý do thay đổi. |  |
| 4. Nhấn Lưu thao tác. | 5. Kiểm tra Zod schema (giá nguyên VNĐ, mã SKU không trùng, bảng đo khớp size đang bán), kiểm quyền và If-Match. |
|  | 6. Ghi thay đổi vào MongoDB (tăng version), lưu auditLogs và hiển thị thông báo đã lưu. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Khi nhấn Công bố (publish) mà thiếu danh mục đã công bố, thiếu SKU active, thiếu ảnh có quyền hoặc thiếu bảng đo có nguồn, từ chối với mã COVERAGE_REQUIRED (422). |
|  | 5.2 Nếu Nhân viên kho gọi thao tác ghi master, server từ chối 403 Forbidden và chỉ cho phép gửi đề xuất (proposal). |

#### 3.16.2 Biểu đồ

**Sơ đồ Activity (UC016):**

![Sơ đồ Activity UC016](srs-diagrams/uc016-activity.png)

**Sơ đồ Sequence (UC016):**

![Sơ đồ Sequence UC016](srs-diagrams/uc016-sequence.png)

### 3.17 UC017_Nhập kho và kiểm định chất lượng hàng nhập

#### 3.17.1 Mô tả use case UC017

- **Tên usecase:** UC017_Nhập kho và kiểm định chất lượng hàng nhập
- **Mục đích:** Đảm bảo mọi lần tăng tồn kho đều có chứng từ nguồn rõ ràng, tách bạch hàng đạt chất lượng với hàng cách ly chờ kiểm.
- **Mô tả:** Chức năng tại /van-hanh/kho theo quy trình 3 bước: tạo phiếu nháp (draft), ghi số lượng thực nhận gắn chứng từ vật lý (received) và nghiệm thu áp kho (applied) ghi sổ cái stockMovements bất biến.
- **Tác nhân:** Nhân viên kho (Warehouse Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** SKU cần nhập đã tồn tại (không retired) và có số dư đầu kỳ coverage=known; nhân viên có quyền receipt.record_count / receipt.accept_qualified.
- **Điều kiện sau:** Phiếu nhập trong stockDocuments chuyển applied; inventory tăng Q (hàng đạt) và H (hàng cách ly); ghi đầy đủ stockMovements (trước/sau) và auditLogs.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở khu vực quản lý kho tại /van-hanh/kho. | 2. Hiển thị tồn kho Q/R/A/H/I và danh sách phiếu nhập kho. |
| 3. Tạo phiếu nhập mới (chọn SKU, số lượng dự kiến, mã nguồn NCC), sau đó nhập số lượng thực nhận kèm mã chứng từ thực nhận. |  |
| 4. Chuyển sang bước Nghiệm thu, nhập số lượng Đạt (goodQty) và Cách ly (quarantineQty), căn cứ kiểm hàng rồi nhấn Xác nhận nhập kho. | 5. Kiểm tra goodQty + quarantineQty = receivedQty, kiểm tra cộng dồn không vượt nguồn dự kiến và kiểm If-Match. |
|  | 6. Thực thi transaction: cập nhật stockDocuments (applied), cộng Q và H vào inventory, ghi stockMovements bất biến và auditLogs. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu số liệu thực nhận vượt nguồn dự kiến hoặc SKU chưa có số dư đầu kỳ known, chuyển phiếu sang pending_review (không tự cộng kho). |
|  | 5.2 Khi hàng cách ly H được kiểm đạt sau đó, dùng thao tác Chuyển đạt (qualify_held) để chuyển từng phần từ H sang Q. |

#### 3.17.2 Biểu đồ

**Sơ đồ Activity (UC017):**

![Sơ đồ Activity UC017](srs-diagrams/uc017-activity.png)

**Sơ đồ Sequence (UC017):**

![Sơ đồ Sequence UC017](srs-diagrams/uc017-sequence.png)

### 3.18 UC018_Kiểm kê tồn kho và điều chỉnh chênh lệch

#### 3.18.1 Mô tả use case UC018

- **Tên usecase:** UC018_Kiểm kê tồn kho và điều chỉnh chênh lệch
- **Mục đích:** Phát hiện sai lệch giữa tồn kho vật lý và sổ sách, ngăn chặn sửa trực tiếp số tổng không qua phê duyệt độc lập.
- **Mô tả:** Chức năng tại /van-hanh/kiem-ke thực hiện chu trình: ghi phiếu kiểm kê (countedQty so với qAtCount) → lập đề nghị điều chỉnh kèm lý do → Quản lý duyệt độc lập → áp dụng điều chỉnh vào inventory (bảo đảm Q >= R) và stockMovements.
- **Tác nhân:** Nhân viên kho (Warehouse Staff), Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** SKU có coverage=known; người duyệt điều chỉnh phải khác người lập đề nghị (independent reviewer).
- **Điều kiện sau:** Phiếu kiểm kê và điều chỉnh được lưu vĩnh viễn trong stockDocuments; chênh lệch deltaQ được áp vào inventory (Q >= R) và ghi sổ cái stockMovements + auditLogs.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Nhân viên kho mở /van-hanh/kiem-ke, chọn SKU và nhập số đếm thực tế (countedQty). | 2. Hệ thống chụp tồn sổ sách tại mốc kiểm kê (qAtCount, comparisonVersion) và tính chênh lệch deltaQ. |
| 3. Nếu có chênh lệch, lập Đề nghị điều chỉnh kèm lý do và bằng chứng kiểm đếm. | 4. Lưu phiếu điều chỉnh trạng thái pending_approval. |
| 5. Quản lý cửa hàng xem phiếu, kiểm chứng cứ và nhấn Phê duyệt & Áp dụng điều chỉnh. | 6. Kiểm tra người duyệt độc lập, kiểm tồn sau điều chỉnh không thấp hơn R (Q_after >= R), cập nhật inventory, ghi stockMovements và auditLogs. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 6.1 Nếu tồn sau điều chỉnh âm hoặc nhỏ hơn phần đang giữ chỗ R (Q_after < R), từ chối áp kho (409 STATE_CONFLICT) và yêu cầu xử lý đơn đang giữ chỗ trước. |
|  | 6.2 Nếu người duyệt trùng người đề nghị hoặc thiếu quyền inventory.adjust_approve, từ chối 403 Forbidden. |

#### 3.18.2 Biểu đồ

**Sơ đồ Activity (UC018):**

![Sơ đồ Activity UC018](srs-diagrams/uc018-activity.png)

**Sơ đồ Sequence (UC018):**

![Sơ đồ Sequence UC018](srs-diagrams/uc018-sequence.png)

### 3.19 UC019_Quản lý tài khoản nhân viên và phân quyền RBAC

#### 3.19.1 Mô tả use case UC019

- **Tên usecase:** UC019_Quản lý tài khoản nhân viên và phân quyền RBAC
- **Mục đích:** Đảm bảo nguyên tắc quyền tối thiểu, đúng 5 vai trò xác thực, không mở quyền duyệt nghiệp vụ ngầm cho Admin kỹ thuật.
- **Mô tả:** Chức năng tại /van-hanh/nhan-vien và /van-hanh/phan-quyen. Khi thay đổi quyền hoặc khóa tài khoản, hệ thống tự tăng authVersion để vô hiệu hóa phiên cũ ngay lập tức.
- **Tác nhân:** Quản trị hệ thống (Admin)
- **Điều kiện trước:** Người dùng đã đăng nhập với quyền Admin (staff.manage_identity / role grants).
- **Điều kiện sau:** Hồ sơ nhân viên và mảng grants trong collection users được cập nhật kèm tăng version và authVersion; mọi phiên cũ không còn hiệu lực; ghi nhận auditLogs đầy đủ.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở /van-hanh/nhan-vien hoặc /van-hanh/phan-quyen. | 2. Kiểm tra quyền technical Admin, tải danh sách nhân viên, trạng thái (active/locked/retired) và ma trận capability. |
| 3. Tạo tài khoản nhân viên mới hoặc chọn nhân viên để sửa trạng thái / cập nhật role, capabilityCodes và scopeKeys. |  |
| 4. Nhập lý do và nhấn Lưu phân quyền. | 5. Kiểm tra tập quyền hợp lệ theo access-policy.json (không vượt quyền cho phép của role, có personKey/identityEvidenceRef), kiểm If-Match. |
|  | 6. Cập nhật collection users, tăng version và authVersion, ghi auditLogs và thông báo hoàn tất. |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 5.1 Nếu cấp capability không thuộc role trong access-policy.json hoặc thiếu phạm vi store:MODEVA_MAIN, từ chối 403 Forbidden. |
|  | 5.2 Nếu tài khoản không phải Admin truy cập trang này, hiển thị Chưa có quyền truy cập và từ chối 403 ở API. |

#### 3.19.2 Biểu đồ

**Sơ đồ Activity (UC019):**

![Sơ đồ Activity UC019](srs-diagrams/uc019-activity.png)

**Sơ đồ Sequence (UC019):**

![Sơ đồ Sequence UC019](srs-diagrams/uc019-sequence.png)

### 3.20 UC020_Xem báo cáo vận hành và đối soát doanh thu

#### 3.20.1 Mô tả use case UC020

- **Tên usecase:** UC020_Xem báo cáo vận hành và đối soát doanh thu
- **Mục đích:** Cung cấp số liệu quản trị chính xác từ dữ liệu nguồn (tách gross/phí/net, tách phần thiếu coverage), hỗ trợ ra quyết định điều hành.
- **Mô tả:** Chức năng tại /van-hanh/bao-cao chỉ cấp cho Store Manager (Admin và các role khác trả 403). Hỗ trợ lọc khoảng thời gian half-open [start, end), kênh bán (web/pos/all), mốc as-of và định nghĩa SIM-COM-1.
- **Tác nhân:** Quản lý cửa hàng (Store Manager)
- **Điều kiện trước:** Người dùng đã đăng nhập với vai trò Store Manager có quyền đọc báo cáo vận hành.
- **Điều kiện sau:** Hiển thị chính xác 10 chỉ số RPT-01..RPT-10 cùng mức độ đầy đủ dữ liệu (complete/incomplete) và danh sách dòng nguồn đối chiếu.

**Luồng sự kiện chính:**

| Tác nhân | Hệ thống |
|---|---|
| 1. Mở khu vực báo cáo tại /van-hanh/bao-cao. | 2. Kiểm tra quyền Store Manager, hiển thị bộ lọc khoảng thời gian, kênh bán và danh mục 10 báo cáo RPT-01..RPT-10. |
| 3. Chọn chỉ số báo cáo, khoảng ngày [start, end), kênh bán và nhấn Xem báo cáo. | 4. Kiểm tra tham số thời gian, định nghĩa version (SIM-COM-1) và quyền truy cập. |
|  | 5. Tổng hợp dữ liệu đúng grain từ orders, payments, refunds, inventory; tách riêng doanh thu gộp, phí, doanh thu thuần và đánh dấu coverage. |
|  | 6. Trả về kết quả tổng hợp kèm dòng nguồn đối chiếu (nếu thiếu nguồn ghi nhận incomplete/null, không tự điền 0 giả). |

**Luồng sự kiện thay thế:**

| Tác nhân | Hệ thống |
|---|---|
|  | 4.1 Nếu Admin, Nhân viên bán hàng, Nhân viên kho hoặc Khách hàng gọi API báo cáo, server từ chối 403 Forbidden. |
|  | 4.2 Nếu khoảng thời gian không hợp lệ (start >= end hoặc thiếu definitionVersion), trả lỗi 400/422. |

#### 3.20.2 Biểu đồ

**Sơ đồ Activity (UC020):**

![Sơ đồ Activity UC020](srs-diagrams/uc020-activity.png)

**Sơ đồ Sequence (UC020):**

![Sơ đồ Sequence UC020](srs-diagrams/uc020-sequence.png)

## 4. Đối chiếu trạng thái xây dựng 41 FR theo SRS

| Mã FR | Nội dung nghiệp vụ | Phân kỳ | Trạng thái | Route / Module / UC |
|---|---|---|---|---|
| FR-001 | Quản lý danh mục, sản phẩm, SKU, ảnh, bảng đo | Core | Đã build | /van-hanh/san-pham, database/catalogue.ts, UC016 |
| FR-002 | Trang chủ, tìm kiếm, lọc, sắp xếp, chi tiết 5 size S–XXL | Core | Đã build | /, /san-pham, /san-pham/[id], UC005 |
| FR-003 | Hiển thị tồn kho SKU Q/R/A/H/I và kiểm lại khi cam kết | Core | Đã build | /van-hanh/kho, /api/v1/catalogue/skus/*/availability |
| FR-004 | Ghi nhận yêu cầu mua tại quầy / Social (POS) | Core | Đã build | /van-hanh/tiep-nhan/[id], UC009 |
| FR-005 | Quản lý hồ sơ khách hàng & sổ địa chỉ (CR-001) | Core | Đã build | /tai-khoan, /van-hanh/khach-hang, UC004 |
| FR-006 | Tạo đơn hàng kèm snapshot giá/SKU/địa chỉ bất biến | Core | Đã build | database/checkout.ts, /don-hang/[id], UC007 |
| FR-007 | Hàng đợi xử lý đơn theo người phụ trách & bàn giao | Core | Đã build | /van-hanh/don-hang, database/order-work.ts, UC010 |
| FR-008 | Giỏ hàng thêm/sửa/xóa/tạm tính (không giữ tồn) | Core | Đã build | /gio-hang, database/cart.ts, UC006 |
| FR-009 | Checkout xác nhận tổng/consent & chống đặt trùng | Core | Đã build | /gio-hang, database/checkout.ts, UC007 |
| FR-010 | Giữ/nhả tồn kho nguyên tử Q >= R trên nguồn chung | Core | Đã build | database/checkout.ts, fulfillment.ts, cancellations.ts |
| FR-011 | Bán tại quầy (POS) dùng chung tồn kho website | Core | Đã build | /van-hanh/tiep-nhan/[id], UC009 |
| FR-012 | Ghi nhận thanh toán tiền mặt / COD tách biệt giao hàng | Core | Đã build | /van-hanh/cod*, database/cod.ts, UC012 |
| FR-013 | Thanh toán online MoMo QR mô phỏng/sandbox & đối chiếu | Core | Đã build | /van-hanh/momo*, database/momo-manual.ts, UC012 |
| FR-014 | Vòng đời 8 trạng thái đơn, soạn hàng, bàn giao, hoàn tất | Core | Đã build | /van-hanh/soan-hang*, /van-hanh/hoan-tat*, UC011 |
| FR-015 | Hủy đơn trước/sau bàn giao & theo dõi chặn kiện | Core | Đã build | /van-hanh/huy-don*, database/cancellations.ts, UC013 |
| FR-016 | Sửa đơn hàng có kiểm soát theo mốc, version & audit | Core | Đã build | database/order-work.ts, UC010 |
| FR-017 | Tính giá, giảm SP, 1 mã đơn & kiểm tương thích | Core | Đã build | database/pricing.ts, UC006 |
| FR-018 | Kiểm soát quota tổng/theo khách nguyên tử & hoàn trả | Core | Đã build | database/cart.ts, checkout.ts, cancellations.ts |
| FR-019 | Quản lý khuyến mãi & mã giảm giá không sửa đơn cũ | Core | Đã build | database/pricing.ts, collection promotions |
| FR-020 | Quản lý yêu cầu trả hàng, cách ly H→Q & lựa chọn khách | Core | Đã build | /tra-hang/[id], /van-hanh/tra-hoan*, UC014 |
| FR-021 | Workflow đổi sang SKU thay thế có bù chênh lệch | After-Core | Chưa build (ngoài Core) | Phân kỳ Full Scope sau Core (MVP_SCOPE.md) |
| FR-022 | Đề nghị, duyệt độc lập & thực hiện hoàn tiền mock | Core | Đã build | /van-hanh/hoan-tien/[id], database/aftersales.ts, UC014 |
| FR-023 | Nhập kho theo chứng từ, phân loại đạt (+Q) / cách ly (+H) | Core | Đã build | /van-hanh/kho, database/stock.ts, UC017 |
| FR-024 | Kiểm kê tồn kho, đề nghị & duyệt độc lập điều chỉnh | Core | Đã build | /van-hanh/kiem-ke, database/inventory.ts, UC018 |
| FR-025 | Sổ cái biến động tồn kho bất biến (stockMovements) | Core | Đã build | database/stock.ts, inventory.ts, fulfillment.ts |
| FR-026 | Đối chiếu thu/hoàn MoMo & bảng kê COD (gross/phí/net) | Core | Đã build | /van-hanh/cod*, /van-hanh/momo*, UC012 |
| FR-027 | Báo cáo vận hành RPT-01..RPT-10 đúng grain & coverage | Core | Đã build | /van-hanh/bao-cao, database/reporting.ts, UC020 |
| FR-028 | Tách mốc thực xảy ra (occurredAt) và mốc ghi (recordedAt) | Core | Đã build | database/common.ts, toàn bộ 25 collections |
| FR-029 | Đăng ký, đăng nhập, đăng xuất, rào đăng nhập toàn trang | Core | Đã build | /dang-nhap, /dang-ky, GuestClickGate, UC001–UC003 |
| FR-030 | Quản lý nhân viên & phân quyền RBAC 5 vai trò gốc | Core | Đã build | /van-hanh/nhan-vien, /van-hanh/phan-quyen, UC019 |
| FR-031 | 7 trang thông tin & chính sách cửa hàng công bố | Core | Đã build | /thong-tin, /thong-tin/[policyKey], UC008 |
| FR-032 | Xử lý phản ánh giao hàng (chưa nhận hàng) | Core | Đã build | /van-hanh/phan-anh-giao-hang*, UC015 |
| FR-033 | Quản trị bộ sưu tập & sắp xếp thứ tự media nâng cao | After-Core | Một phần (Nam/Nữ/Lookbook) | Bản nâng cao drag/order thuộc Full Scope |
| FR-034 | Danh sách yêu thích (Wishlist) | After-Core | Chưa build (ngoài Core) | Phân kỳ Full Scope sau Core |
| FR-035 | Quản lý Nhà cung cấp & Đơn đặt mua (PO) | After-Core | Chưa build (ngoài Core) | Phân kỳ Full Scope sau Core |
| FR-036 | Cảnh báo tồn kho tối thiểu theo ngưỡng SKU | After-Core | Chưa build (ngoài Core) | Phân kỳ Full Scope sau Core |
| FR-037 | Dashboard biểu đồ nâng cao ngày/tháng/năm | After-Core | Chưa build (ngoài Core) | Hiện có 10 chỉ số báo cáo Core tại /van-hanh/bao-cao |
| FR-038 | Đánh giá / review sản phẩm sau mua & kiểm duyệt | After-Core | Chưa build (ngoài Core) | Phân kỳ Full Scope sau Core |
| FR-039 | Gửi thông báo Email / SMS tự động | Conditional | Chưa build (Conditional) | Chưa chọn nhà cung cấp gửi tin thật |
| FR-040 | Xuất báo cáo Excel/CSV chống formula injection | After-Core | Chưa build (ngoài Core) | Phân kỳ Full Scope sau Core |
| FR-041 | Stacking nhiều mã khuyến mãi cùng lúc | After-Core | Chưa build (ngoài Core) | Core áp dụng tối đa 1 mã đơn + giảm SP |
