# Trang phục giao diện, nền trung tính và font tiếng Việt

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-SPEC-292 |
| Ngày | 2026-12-29 |
| Nguồn | Chủ website yêu cầu đổi toàn bộ nền xanh, thêm trang phục trong ảnh giao diện và sửa font |

Chủ website đồng ý dùng Python đổi riêng nền; đồng ý giá mô phỏng theo nhóm
hàng và 10 đơn vị cho mỗi size M/L. Phạm vi gồm 13 thiết kế/bộ trang phục từ
12 ảnh Stitch, 26 SKU cùng màu với ảnh. Các bộ ghi rõ những món được bao gồm;
giày, túi, trang sức không bán kèm. Không suy diễn chất liệu/thông số hàng thật
từ ảnh. Bảng đo chưa có để null, thông báo rõ trong mô tả. Giá/tồn mô phỏng
không phải bằng chứng hàng thật hay cho phép thu tiền thật.

## Nguồn và trình bày

- [Định nghĩa nhập](../../src/lib/editorial-catalogue.ts) ghi ID, ảnh, màu,
  giá và size. Storefront vẫn đọc sản phẩm/SKU đã công bố từ Mongo qua guard;
  định nghĩa trong mã không thay thế dữ liệu cửa hàng.
- [Manifest nền](../../public/media/neutral/manifest.json) ghi 61 nguồn và
  hash output. Bản gốc không đổi; ảnh mới dùng nền ngà ấm. Bộ phân giải
  FashionImage dùng cùng crop cho trang chủ, danh mục, chi tiết, gallery và giỏ.
  Mặt nạ chọn vùng nền xanh nhạt có kết nối với mép ô, giữ cạnh trang phục;
  không dùng bộ lọc đổi màu toàn ảnh. Pixels ngoài mặt nạ giữ nguyên trong WebP
  lossless. Ảnh lookbook, QR, logo không đi qua phép đổi nền này.
- Ảnh nhóm mới giữ nguyên byte trong `/stitch`, credit và quyền riêng
  `MODEVA-STITCH-OWNER-20261229`. Không gắn ảnh vào SKU cũ khác thiết kế.
- Thêm mục “Trang phục trong ảnh”; các ảnh/lookbook và gợi ý phối đồ dẫn đến
  sản phẩm phù hợp. Đăng nhập trước mua sắm tiếp tục qua guard hiện có.
- Be Vietnam Pro cho nội dung/form và Lora cho tiêu đề; đều tự host và có
  ký tự tiếng Việt. Thay Spline Sans Mono tại nhãn tiếng Việt vì thiếu một số
  ký tự có dấu. Font cũ và giấy phép vẫn giữ để truy nguyên.

## Nhập bổ sung và khôi phục yêu cầu

[Importer](../../database/editorial-import.ts) là tác vụ vận hành hẹp, không có
HTTP endpoint. Đích database phải khớp. Một transaction kiểm authority hiện
hành, xung đột ID/slug/SKU, thêm sản phẩm/SKU mới và opening zero cho đúng
SKU mới. Phiếu nhận mô phỏng, stock movements, inventory, operation và audit
cùng commit. Không cập nhật giá, tồn, đơn, quyền hoặc tài khoản cũ.

`MODEVA_EDITORIAL_SETUP_INSTRUCTION` kích hoạt tác vụ qua maintenance graph
trong container; JSON gồm `action: owner_approved_editorial_20261229` và
`expectedDatabase` đúng database đang phục vụ. Replay trả AlreadyApplied,
không nạp lại tồn sau mua sắm. Thiếu dữ liệu/xung đột dừng và rollback; không
upsert, seed/reset/restore hoặc bỏ validation. Không bật biến này trong test
container hay database khác. Sau công bố, chỉ cấu hình trên service MODEVA
đã xác minh, sau khi regression cùng commit thành công.

## Kiểm chứng và giới hạn

Local đã qua 189 unit (gồm hai bài mới), lint/typecheck và production
build. Kiểm tra font bằng bảng cmap xác nhận các font được chọn có chữ có dấu;
Spline thiếu các ký tự như ạ/ậ/ế/ệ/ổ/ợ. Browser Chrome với build thật, trang chủ
và đăng nhập tại 320/390/768/1024/1440px không tràn ngang; đã xem ảnh desktop
và mobile. Local database không chạy: trạng thái bộ sưu tập unavailable được
hiển thị đúng, không tạo dữ liệu giả trên storefront.

Hai unit bổ sung kiểm provenance/nguồn ảnh, crop, binding đúng SKU và không
tạo màu giả. Ba integration bổ sung chạy trên namespace localhost tự tạo:
sai đích bị chặn, xung đột rollback, hai lệnh cạnh tranh/replay không nhân đôi
sản phẩm hoặc tồn; kiểm public media/price/availability và ledger bằng số dư.
Các bài Mongo/browser/container phải chạy trên CI đúng commit vì Docker
local chưa có daemon. Theo dõi CI, deploy cùng SHA và kiểm 173 sản phẩm/
664 SKU online riêng sau nhập; không lấy receipt cũ làm bằng chứng bản mới.

Tự rà phản ví dụ: ảnh nhóm hai người không được gán cho một bộ gồm cả hai;
mỗi thiết kế có mô tả riêng. Tồn giảm sau nhập không bị replay đặt lại về 10.
Lỗi DB không hiển thị bộ sản phẩm hardcode như đã bán. Credit/quyền của ảnh
Stitch không dùng quyền của bộ ảnh Everyday. Đây là tự review, chưa phải UAT
hay nghiệm thu kinh doanh.
