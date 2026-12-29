# UI migration — MODEVA / GiaoDien01

Nguồn yêu cầu: Pasted markdown.md; chốt giữ tên/logo MODEVA ngày 2026-12-28. Baseline mã: `a679b3161c00a2e33d60aaf53c2afedfd0f01170`. Đã kiểm kê toàn bộ 40 page routes, 125 tệp frontend/source liên quan bằng AST trước khi sửa mã.

## Nguồn giao diện và phạm vi

- Đã đọc toàn bộ `D:\web\GiaoDien01`: code.html, screen.png (1440×6400), 11 PNG và 1 JPEG nhúng trong HTML; đã xem từng ảnh. Không dùng screenshot làm giao diện.
- Giữ nguyên logo MODEVA. Áp dụng nền kem #FBF9F6, chữ đen, accent #C8B9A6, góc vuông, Playfair Display/Raleway/Spline Sans Mono tự host, container 1440px, nhịp 24/48/96/128px.
- Một thiết kế trang chủ; các route khác kế thừa cùng design system. Vận hành giữ bố cục tác nghiệp, bảng/biểu mẫu và quyền.
- Ảnh Stitch dùng ở khối biên tập/cảm hứng và trang xác thực; catalogue mua sắm tiếp tục dùng ảnh/giá/SKU Mongo và ảnh AI đúng màu đang có. Không gán ảnh cảm hứng thành ảnh bán hàng của SKU khác.
- Không nhập 4 sản phẩm/giá mẫu của Stitch; không dùng bộ đếm giỏ/toast/đăng ký bản tin mô phỏng. CTA nối route/chức năng thật. Newsletter chưa có API được thay bằng liên kết tạo tài khoản thực.
- HTML nguồn có chuỗi JavaScript thừa cuối trang; không đưa lỗi xuất bản này lên web. Giữ nguyên bộ nguồn trong thư mục GiaoDien01.
- Loading, empty, validation, error, denied, unknown/retry và cảnh báo không chuyển tiền thật phải còn. Không đổi API/schema/luồng tiền/ủy quyền; không ghi Atlas.

## Checklist toàn bộ routes

| STT | Tên trang | Route | Chức năng hiện tại | Có thiết kế trong GiaoDien01 | Phương án UI | Trạng thái triển khai | Trạng thái kiểm thử | Kết quả bảo toàn chức năng |
|---|---|---|---|---|---|---|---|---|
| 1 | Đăng ký | `/dang-ky` | Tạo tài khoản; ràng buộc email/mật khẩu; giữ return URL | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 2 | Đăng nhập | `/dang-nhap` | Đăng nhập; validation; hết phiên; quay lại đúng URL/vị trí | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 3 | Đơn của bạn | `/don-hang` | Danh sách đơn riêng; phân trang; trạng thái | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 4 | Chi tiết đơn | `/don-hang/[orderId]` | Đơn riêng; thanh toán; MoMo; hủy; giao hàng; phản ánh; trả hàng | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 5 | Giỏ hàng và thanh toán | `/gio-hang` | Ảnh nhỏ/giá; sửa/xóa/thêm; mã giảm; nhận hàng/địa chỉ; báo giá; đặt đơn; MoMo | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 6 | Trang chủ | `/` | Xem 4 gợi ý thật; chọn Nam/Nữ; bộ liền thân; tìm kiếm; size; điều hướng | Có, trang chủ | Bố cục homepage theo Stitch + các khối sản phẩm thật | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 7 | Danh mục | `/san-pham` | Tìm/lọc/sắp xếp; phân trang; ảnh đúng mẫu; giá và trạng thái thật | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 8 | Chi tiết sản phẩm | `/san-pham/[productId]` | Đổi màu/size/ảnh AI; số lượng; kiểm tra tồn; bảng size; thêm giỏ | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 9 | Tài khoản | `/tai-khoan` | Hồ sơ; sổ địa chỉ; đăng xuất; liên kết quyền hiện hành | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 10 | Thông tin và chính sách | `/thong-tin` | 7 mục thông tin; size; hỗ trợ và liên hệ | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 11 | Chi tiết thông tin | `/thong-tin/[policyKey]` | Nội dung công bố/phiên bản; mục lục; điều hướng; trạng thái thiếu nguồn | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 12 | Theo dõi trả hàng | `/tra-hang/[caseId]` | Hồ sơ trả hàng của chủ đơn; các bước và phản hồi hiện hành | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 13 | Trạng thái kết nối | `/trang-thai` | Readiness được bảo vệ; tải lại; lỗi/kết nối thật | Không; suy rộng design system | Kế thừa shell, typography, form/card/ảnh và khoảng cách Stitch | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 14 | Báo cáo | `/van-hanh/bao-cao` | 10 chỉ số theo phạm vi; ngày/as-of; bộ lọc; coverage thiếu không thành 0 | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 15 | Đối soát COD | `/van-hanh/cod` | Danh sách và phạm vi thu hộ được giao | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 16 | Chi tiết COD | `/van-hanh/cod/[paymentId]` | Nguồn thu/phí/net; đối soát; quyền và phiên bản | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 17 | Tiếp nhận đơn | `/van-hanh/don-hang` | Hàng đợi; phân công; xử lý theo quyền và trạng thái | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 18 | Hoàn tất đơn | `/van-hanh/hoan-tat` | Danh sách điều kiện hoàn tất | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 19 | Chi tiết hoàn tất | `/van-hanh/hoan-tat/[orderId]` | Nguồn giao/tiền; xác nhận hoàn tất; lịch sử | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 20 | Hoàn tiền | `/van-hanh/hoan-tien/[refundId]` | Nguồn nghĩa vụ; tách người lập/duyệt; quyền tiền | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 21 | Xử lý hủy đơn | `/van-hanh/huy-don` | Hàng đợi yêu cầu và thao tác hủy | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 22 | Chi tiết hủy | `/van-hanh/huy-don/[operationId]` | Quyết định; nguồn giao/tiền; retry cùng thao tác | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 23 | Khách được giao | `/van-hanh/khach-hang` | Khách hàng trong phạm vi; liên hệ/địa chỉ theo purpose | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 24 | Kho và nhập hàng | `/van-hanh/kho` | SKU; nguồn nhập; số lượng; phiên bản | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 25 | Kiểm kê | `/van-hanh/kiem-ke` | Lập/duyệt điều chỉnh; kiểm soát tồn và phạm vi | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 26 | Đối soát MoMo | `/van-hanh/momo` | Hàng đợi chuyển khoản; quyền xác nhận riêng | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 27 | Xác nhận MoMo | `/van-hanh/momo/[orderId]` | Thông báo khách không là bằng chứng; xác nhận/từ chối đúng quyền | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 28 | Nhân viên | `/van-hanh/nhan-vien` | Tạo/cập nhật nhân viên; current scope; validation | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 29 | Tổng quan vận hành | `/van-hanh` | Các phần việc theo quyền; không nâng quyền từ giao diện | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 30 | Phản ánh giao hàng | `/van-hanh/phan-anh-giao-hang` | Hàng đợi phản ánh; phân công | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 31 | Chi tiết phản ánh | `/van-hanh/phan-anh-giao-hang/[disputeId]` | Điều tra/kết luận; nguồn giao; lịch sử | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 32 | Phân quyền | `/van-hanh/phan-quyen` | Cấp/thu hồi; phiên bản; quyền hiện tại | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 33 | Quản lý sản phẩm | `/van-hanh/san-pham` | Tìm/phân trang; sản phẩm/SKU/media/size/giá; validation | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 34 | Soạn và bàn giao | `/van-hanh/soan-hang` | Hàng đợi kho; phần việc được giao | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 35 | Chi tiết soạn hàng | `/van-hanh/soan-hang/[orderId]` | Lấy hàng; xuất vật lý; bàn giao; nguồn; retry | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 36 | Tài khoản kỹ thuật | `/van-hanh/tai-khoan` | Số tài khoản/đăng nhập; quyền Admin kỹ thuật riêng | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 37 | Chi tiết tiếp nhận | `/van-hanh/tiep-nhan/[requestId]` | Nhận/phân công đơn; kiểm tra trạng thái/phiên bản | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 38 | Đề nghị trả hàng | `/van-hanh/tra-hoan/de-nghi/[operationId]` | Xử lý đề nghị; bằng chứng và retry an toàn | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 39 | Trả hàng và hoàn tiền | `/van-hanh/tra-hoan` | Hàng đợi nhận hàng/eligibility/thương mại/tiền tách biệt | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |
| 40 | Chi tiết trả hàng | `/van-hanh/tra-hoan/[caseId]` | Nguồn nhận hàng; điều kiện; quyết định; tài chính theo quyền | Không; suy rộng design system | Giữ layout tác nghiệp; đổi token, typography, điều hướng, bảng/form responsive | Đã triển khai | Local build + theme; runtime theo CI của commit | Giữ route/consumer/guards; xem run CI |

## Kiểm kê thành phần và hợp đồng bảo toàn

| Nhóm | Consumer / nguồn hiện hành | Yêu cầu bảo toàn |
|---|---|---|
| Shell | RootLayout, Brand, SiteNavigation, StitchFooter → SiteFooter, AccountShell | Logo; tìm kiếm GET q; links; skip link; thông tin liên hệ/giờ; logout; quyền link vận hành |
| Trang chủ | CollectionPreview → loadShowcase; CollectionPicker → loadCollectionSelections | 4 sản phẩm thật; lựa chọn Nam/Nữ; bộ liền thân; không fake fallback khi DB lỗi |
| Sản phẩm | ProductDetail, ProductGallery, FashionImage, AddToCart | 160 bindings/318 màu; ảnh đúng màu; size/qty/stock; giá thật; gallery; auth return |
| Giỏ/đặt đơn | CartManager, DeliveryAddressFields, CheckoutControl, CartPayment | Thumbnail/giá; sửa/xóa/thêm; mã giảm; địa chỉ; quote; consent; idempotency; response loss |
| MoMo/đơn | MomoTransfer, MomoManual, PaymentControl, OwnOrders | QR gốc; trạng thái đọc được ở panel hẹp; thông báo ≠ đã nhận tiền; scope chủ đơn/authority |
| Tài khoản | AuthForm, ProfileEditor, LogoutButton, Staff/Grant/CustomerManager | Tất cả fields, constraints, lỗi, role/scope, đăng nhập/đăng ký/địa chỉ/đăng xuất |
| Vận hành | Catalogue/Stock/Inventory/Order/Fulfillment/Dispute/COD/Completion/Cancellation/Aftersales workspace | Các bảng, bộ lọc, paging, thao tác theo trạng thái, versions, maker/checker, nguồn |
| Thông tin | storefront-information, InformationSupport, readiness | Nội dung đã công bố, phiên bản, liên hệ; thiếu nguồn không giả thành đã có |
| API | /api/v1/[...segments], /api/health/live, /api/health/ready | Giữ nguyên handlers, body/DTO, validation, origin, session/rate limits, permissions, no-store |
| Dữ liệu | database/*; canonical model/OpenAPI/permission matrix | Không đổi schema, reset, seed hoặc ghi dữ liệu production |

Vai trò hiện hành: Guest, Customer, SalesStaff, WarehouseStaff, StoreManager, Admin; quyền xác nhận MoMo độc lập với nhãn vai trò. Không bổ sung quyền/chức năng ngoài API hiện có. Không dựng quên mật khẩu, wishlist, review hoặc newsletter giả.

## Kế hoạch kiểm thử và review

- Local: lint, typecheck, unit, production build; import maintenance Node ESM. So sánh hash backend/database/API và media/QR với baseline.
- Responsive: 1920, 1440, 1366, 1280, 768, 430, 390, 375px (giữ thêm 320px hồi quy); homepage, danh mục, chi tiết, auth, giỏ, MoMo và shell vận hành. Đối chiếu screen.png và ghi khác biệt có chủ đích.
- Browser/API/DB hồi quy: trên CI với database tự tạo, không tạo đơn/chuyển tiền production; kiểm route/role, lọc, màu/size/giỏ/quote/checkout/MoMo, trạng thái lỗi và retry.
- Phản biện: ảnh biên tập không khớp SKU → tách caption/cảm hứng; giỏ chưa biết số lượng → không hiển thị 0 giả; menu mobile không làm mất route; form hẹp không xén chữ; style không ẩn lỗi/quyền.
- Local đã qua lint, typecheck và 187 unit tests; production build đủ 40 route. 120 kiểm tra bố cục bằng các component thật với fixture bộ nhớ tại 8 chiều rộng yêu cầu: không tràn ngang trang hoặc cắt nội dung nút. Đây là bằng chứng trình bày, không phải kiểm thử giao dịch Mongo.
- Đã so sánh 138 hash backend/database/API/media quan trọng: không đổi. 39 page consumers ngoài trang chủ giữ nguyên source; đủ 40 routes. 12 ảnh Stitch byte-identical; QR, ảnh gốc và 160 bindings/318 màu giữ nguyên.
- CI và Render được kiểm tra sau khi công bố commit. Kết quả runtime gắn với SHA trong GitHub Actions/Render và báo riêng bằng run/deploy ID; không dùng receipt cũ, không tự coi build là chức năng đã qua UAT. Xem workflow `MODEVA application checks` của commit chứa checklist này và deploy cùng SHA trên `modeva-demo`.

## Kết quả chuyển giao diện và điều chỉnh có chủ đích

- Header mới: logo MODEVA gốc, liên kết Nam/Nữ chọn đúng tab qua URL; tìm kiếm GET `q` thật trong panel có label/focus/Escape; menu mobile truy cập đủ cửa hàng, đơn, thông tin và vận hành. Giỏ hàng giữ link thật, không gắn số 0 giả khi chưa đọc được số lượng.
- Trang chủ: hero, 2 ảnh danh mục, featured 4 sản phẩm thật, editorial, gợi ý phối đồ, Nam/Nữ và bộ liền thân thật, lookbook, dịch vụ và hướng dẫn size. Giữ các anchors `bo-suu-tap`, `selection-title`, `novelty-title`, `cau-chuyen`, `chon-size`.
- Khác screenshot nguồn: giữ logo; giá/ảnh sản phẩm theo hệ thống; 4 ảnh sản phẩm mẫu Stitch chuyển thành thumbnail cảm hứng ở phần phối đồ, không có giá/nút thêm giỏ giả. Các khối lựa chọn Nam/Nữ và bộ liền thân được giữ thêm vì có chức năng hiện hành. Footer giữ liên hệ, giờ mở cửa, cảnh báo thử nghiệm, các route thông tin và tạo tài khoản thật; không hứa đăng ký newsletter chưa tồn tại.
- Tất cả form/card/button/panel/typography ở customer và workspace dùng palette/nhịp/góc vuông mới; các màu đỏ/xanh lá báo lỗi/thành công có ý nghĩa được giữ. Account sidebar mobile cuộn ngang thay vì đẩy nội dung tác nghiệp xuống quá dài; các bảng lớn giữ vùng cuộn riêng.
- Giỏ/MoMo: không đổi logic. Thumbnail, tiền, thêm/xóa/sửa, báo giá, đồng ý đặt đơn, recovery, trạng thái chờ/thiếu thông tin/xác nhận và các nút hiện hành giữ nguyên. QR theo container một cột khi hẹp, hai cột khi đủ rộng; mã đơn và memo có thể xuống dòng, không ép thành cột chữ hẹp.

## Review consumer và counterexample

| Tình huống | Bằng chứng/kiểm tra | Xử lý |
|---|---|---|
| Ảnh áo khoác Stitch không phải SKU trong Mongo | So sánh catalogue và 12 ảnh thiết kế | Chỉ ghi cảm hứng; cards mua hàng giữ loadShowcase/loadCollectionSelections thật |
| Nút bản tin/giỏ trong HTML chỉ sửa biến tại chỗ | Đã đọc script nguồn; kiểm tra API catchall | Không nhập script CDN/fake toast; newsletter thành CTA tài khoản; không tạo endpoint mới |
| Header mobile ẩn navigation desktop | Đọc auth-navigation test và thử menu thật bằng bàn phím | Test mở menu mobile trước khi click; vẫn assert next URL và auth guard, không bỏ kiểm tra |
| Người chọn Nữ trên hero nhưng tab mặc định Nam | Truy vết query → HomePage → CollectionRecommendations → CollectionPicker | URL `selection=women`; key khởi tạo lại đúng tab; test assert pressed và 4 cards |
| Đổi hình hero làm selector test cũ không còn đúng | Đọc assertions foundation/showcase; TC-QA-110 | Chỉ đổi selector/tiêu đề mới; giữ kiểm IDs/cards/ảnh bất biến sau đổi tab; cập nhật đúng body hash đã review |
| Font/asset ngoài source fingerprint | Đọc foundation-validation file list | Thêm 4 font mới + tokens/manifest vào fingerprint; giữ font/nguồn cũ |
| Thông tin thanh toán dài tại 375px hoặc sidebar desktop | 120 layout checks + quan sát MoMo 390/1440 | Giữ container query, wrap mã/tiền, nút đầy đủ; không đổi DTO hay trạng thái tiền |

Tự review kỹ thuật không phải independent QA hay nghiệm thu kinh doanh. Chín blocker ngoài phạm vi kinh doanh của dự án vẫn giữ nguyên; migration giao diện không tuyên bố website đã sẵn sàng thu tiền thật.

Module `brand.tsx` chứa phần liên hệ được giữ nguyên byte-for-byte từ baseline. Header mới dùng lại Brand; footer mới ghép các link khám phá/tài khoản với SiteFooter có sẵn. Khâu duyệt tự động không cho gửi lại module liên hệ, nên phần nội dung liên hệ không được sửa hay gửi lại; vẫn được áp dụng theme CSS chung.

## Sửa sau lần chạy CI 113

Run `52215430577` trên commit `18b918c` đã qua unit/integration nhưng dừng ở kiểm tra alt logo: test dùng dấu gạch ngắn trong khi Brand gốc dùng dấu gạch dài. Giữ Brand nguyên trạng, sửa expectation đúng chuỗi gốc. Nhãn CTA thành viên ở phần footer mới đổi thành “Tham gia MODEVA”, để liên kết “Tạo tài khoản” trong form đăng nhập giữ duy nhất và giữ đúng return URL. Không xóa assertion, không sửa guards/logic giao dịch. Kết quả hồi quy đầy đủ phải theo run CI của commit sửa này; không coi lần chạy dừng là Passed.

## Sửa tràn tiêu đề đối soát phát hiện bởi CI 114

Run `52231058059` trên `b8adaf6` đã qua 187 unit, 303 integration, trang chủ/tài khoản/giỏ/checkout; dừng ở kiểm tra responsive của hồ sơ MoMo sau khi ghi chứng từ. Đã tái hiện bằng ManualMomoWorkspace thật với fixture bộ nhớ: mã đơn dài trong h1 tràn cột chữ ở 390px. Cho heading và các đoạn chứa mã trong account-main ngắt dòng tự nhiên bằng overflow-wrap; không ẩn overflow của body và không cắt mã. Giữ kiểm thử cũ và tăng lên đủ 8 kích thước, so với clientWidth thực thay vì cả vùng scrollbar; thêm kiểm tra tiêu đề tự vừa cột. Logic tài chính/receipt/recovery không đổi. Local: đã qua đủ 8 chiều rộng, scrollWidth bằng clientWidth và heading không tràn cột; runtime theo run CI của commit sửa. Run dừng không phải Passed.

## Đồng bộ smoke test container sau CI 115

Run `52232871873` trên `5eeee9f` đã qua 187 unit, 303 integration và 193 browser; cả 141 QA bindings chạy Passed (9 blocker kinh doanh cũ vẫn Blocked). Docker image build và kiểm tra import maintenance đã qua; smoke UI dừng vì vẫn tìm tiêu đề trang chủ trước migration. Đổi expectation sang đúng tiêu đề Stitch, tiếp tục kiểm tra footer theo địa chỉ cấu hình hiện hành thay vì một chuỗi cứng. Node 24 đã kiểm tra import cấu hình TypeScript; không đổi giá trị cấu hình. Giữ toàn bộ kiểm tra non-root/read-only, private-input isolation, HTTPS, Secure/HttpOnly cookie, 5 role, report scope, auth redirect, ảnh, restart và phân biệt liveness/readiness. Kết quả CI release đầy đủ phải theo commit cập nhật smoke; không gán Docker smoke Passed cho run dừng.
## Cập nhật 2026-12-29

Theo yêu cầu mới của chủ website, [13 thiết kế từ 12 ảnh Stitch](docs/09-development/EDITORIAL_CATALOGUE.md)
được bổ sung riêng vào catalogue với giá/tồn mô phỏng đã duyệt. Nền studio đổi
sang ngà ấm, font hiện hành là Be Vietnam Pro/Lora. Các ghi chú migration bên
dưới giữ phạm vi lịch sử tại thời điểm chuyển giao diện.
