# Giỏ hàng, tên màu và thanh toán trong giỏ

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-SPEC-290 |
| Ngày | 2026-12-27 |
| Quyết định | DEC-165 / CART-EXPERIENCE-1 |
| Nguồn | Chủ website yêu cầu tất cả sản phẩm thêm giỏ/thanh toán được, có ảnh/tiền/nút riêng; bỏ “giỏ nháp”; thay mã màu bằng tên đầy đủ |

## Rà đầy đủ giỏ/MoMo trên màn hình nhỏ và lớn - 2026-12-28

Nguồn: chủ website yêu cầu tiếp tục rà và sửa các chỗ chữ dài, bố cục chưa gọn.
Phạm vi là trình bày hiện có của CART-EXPERIENCE-1, không mở nghiệp vụ tài chính.

- Loại border/padding fieldset dư trong panel giỏ để tên sản phẩm và địa chỉ có
  đủ chiều ngang; nút form dùng hết chiều rộng. Mã giảm giá xếp input/nút trên
  cùng hàng khi đủ rộng, giữ thông báo lỗi riêng hàng.
- Tiêu đề tóm tắt nhỏ hơn; nhãn và số tiền được tách hàng khi không đủ chỗ, không
  ép nhãn thành cột chữ. Quote dùng size/tên màu từ snapshot thay mã SKU dài.
- Memo MoMo dùng textarea readonly hai dòng, vẫn chọn/sao chép đúng toàn bộ giá
  trị gốc; ảnh QR nguyên byte/tỷ lệ, không đổi recipient hoặc nội dung memo.
- Đối soát khách hàng trong panel MoMo bỏ lớp khung/padding lồng; cảnh báo và lý
  do dài vẫn đầy đủ. Hàng sản phẩm trong đơn có khoảng cách và đường phân cách.

Rà bằng component thực/CSS production/font Be Vietnam trong preview tương tác
riêng tại 320/390/768/1024/1440px, cả trước và sau sửa. Các đáp ứng API preview
là fixture trong bộ nhớ, chỉ dùng kiểm tra hiển thị/tương tác client; không phải
bằng chứng backend hay giao dịch thật. Owned CI hiện có kiểm cart/quote/checkout,
QR hash, clipboard, report lost ACK, quyền xem và đối soát. Không thêm test body
hoặc đổi reviewed binding hash cho thay đổi trình bày này. Không ghi Atlas để
thử và không chạy lại receipt tồn kho đã duyệt. Kết quả local/CI/Render tách riêng.

## Thu gọn khung MoMo theo chiều rộng thực tế - 2026-12-27

Theo ảnh lỗi do chủ website gửi, cột QR cố định chiếm gần hết khung thanh toán
trong sidebar giỏ hàng ở desktop; breakpoint theo viewport không nhận ra khung
đang hẹp. Khối MoMo nay mặc định một cột, QR tối đa 280px; chỉ chia 260px/khối
thông tin khi chính panel có ít nhất 600px chiều rộng nội dung (container query).
Desktop từ 1100px dành cột rộng hơn cho phần thanh toán. Thông tin có min-width:0, nút sao chép đủ hàng ngang. Hướng dẫn chuyển khoản giữ
nguyên nội dung trong details/summary mở được bằng bàn phím; cảnh báo thử nghiệm
và yêu cầu cửa hàng xác nhận vẫn luôn hiển thị. Ảnh QR giữ nguyên byte/tỷ lệ,
không thay API, số tiền, nội dung chuyển khoản, báo chuyển tiền hoặc quyền đối soát.

Kiểm chứng: kiểm tra giao diện component thật trong khung giỏ hẹp/khung rộng,
chạy lại kiểm tra hiện có cho MoMo và thanh toán qua CI đúng source. Không thêm
bộ test mới cho thay đổi trình bày này; không ghi dữ liệu Atlas để thử giao diện.
Kết quả local, CI và Render được ghi riêng theo phiên bản công bố.

## Chẩn đoán và quyết định được chủ duyệt

Đã đọc đủ bốn trang catalogue online:160 sản phẩm/638SKU,617 biến thể in_stock,
21 out_of_stock, không có unknown tại thời điểm đọc. Ba mẫu không còn biến thể
khả dụng là Bộ liền thân Gấu Trúc, Cánh Cụt và Robot Tương Lai. Không kết luận
tất cả sản phẩm hết hàng. UI cũ yêu cầu chọn variant rồi mới bật Thêm vào giỏ;
giỏ thiếu ảnh/đơn giá và phải lưu/xem báo giá trước khi thấy nút đặt đơn.

Chủ đã chọn bổ sung **10 đơn vị tồn mô phỏng cho mỗi size/màu của riêng ba mẫu**.
Đây là +10/variant theo phiếu nhập, không đặt lại Q=10 hoặc mở bán vô hạn.
Những variant hết hàng khác vẫn giữ kiểm tra kho; mỗi sản phẩm còn variant khác
có thể chọn. Không dùng yêu cầu này để nhận hàng thật hay bỏ chống oversell.

## Luồng mua hàng

1. Trang sản phẩm chọn mặc định variant còn hàng đầu tiên; nếu URL có lựa chọn
   hợp lệ thì giữ đúng lựa chọn đó. Người mua thấy size/màu đang chọn và có thể
   thay đổi trước khi bấm Thêm vào giỏ. Không tự ghi giỏ khi mở trang/đăng nhập.
2. Giỏ hiện ảnh đại diện đã duyệt, tên sản phẩm, size/tên màu, đơn giá, thành tiền
   theo số lượng và tạm tính tiền hàng. Có Thêm sản phẩm, Xóa từng dòng, Xóa tất
   cả, Cập nhật giỏ hàng. Xóa được lưu server ngay; số lượng chỉnh có thể lưu
   riêng hoặc tự lưu khi Tiếp tục thanh toán. Không còn tên “giỏ nháp” trên UI.
3. Chọn nhận tại cửa hàng/giao đến địa chỉ, chọn MoMo hoặc COD khi giao hàng.
   Bấm Thanh toán/Tiếp tục thanh toán lưu phần sửa và mã theo version hiện hành,
   rồi yêu cầu quote server. Tiền ở giỏ trước quote chỉ là tạm tính.
4. Quote vẫn5phút, kiểm giá/kho/mã và địa chỉ; khách đồng ý đúng snapshot trước
   Xác nhận và thanh toán. Core checkout giữ transaction, reservation, quota,
   If-Match và idempotency như trước. Không auto-paid/auto-Completed.
5. Sau commit chuyển tới `/gio-hang?thanh-toan={orderId}`: ảnh/số lượng/tiền lấy
   từ đơn đã chốt; MoMo QR và thông báo khách nằm ngay trong trang giỏ. COD hiện
   hướng dẫn thanh toán khi nhận. Có liên kết xem đơn và chọn thêm sản phẩm.
   Không tạo lần thu mock từ màn này. MoMo vẫn theo MOMO-MANUAL-1.

URL chỉ là tham chiếu: requirePageAccount + readOwnOrder/ownMomoPanel/paymentPanel
kiểm owner hiện hành. GET/reload không tạo đơn/giữ kho/ghi tiền. Link sai, account
khác hay session hết hạn không lộ orderCode, địa chỉ hoặc QR. Lost ACK checkout
vẫn lưu key/cartId/quoteId, tra/gửi cùng ý định; không dùng key mới để vượt unknown.
Giữ khôi phục lựa chọn khi login hết hạn và mọi kiểm tra origin/session/quyền.

## Tên màu và ảnh

`src/lib/product-colors.ts` là dictionary trình bày21 màu hiện hành, gồm BLU →
Xanh dương, CRM → Kem, BLK → Đen, NVY → Xanh đậm. Product choices, bộ lọc màu,
giỏ, quote, thanh toán và own order đều dùng tên đầy đủ. Filter vẫn gửi code gốc;
không đổi SKU/model/source code. Code mới chưa có tên hiển thị “Màu chưa có tên”
và cần catalogue bổ sung mapping; không biến code lạ thành tên dễ gây hiểu sai.

`cartLabels` là SSR presentation riêng, không mở rộng CartView API gốc. Chỉ lấy
giá/ảnh từ SKU active + publicProduct đã kiểm publication/media rights. Dùng
FashionImage và atlas panel hiện có, không recolor hay tạo ảnh mới. Ảnh đại diện
vẫn là ảnh của mẫu; màu đã chọn hiển thị bằng tên. Mẫu bị ẩn/retired không trả
ảnh/giá private; lỗi DB không bị coi là sản phẩm có giá0. Thanh toán đọc đơn giá
immutable trên order, không lấy giá hiện tại của catalogue thay giá đã đồng ý.

## Bổ sung kho mô phỏng có giới hạn

`database/cart-restock.ts` chỉ cho đúng ba product ID đã duyệt, mỗi mẫu đúng4
active simulated SKU, quantityPerVariant literal10. Trusted operator instruction
gồm ownerUserId/email/authVersion và authorizationRef riêng, không public HTTP,
không lấy quyền nhập kho từ quyền MoMo hoặc tự tạo staff session/grant.

Trước ghi: current owner active/credential/identity authority, product/SKU đều
simulated, balance known, tổng ledger Q/R/H khớp. Transaction + store fence tạo
một stockDocument receipt applied, một operation stock_apply,12 receive movements,
audit và cộng10 vào Q hiện hành; R/H giữ nguyên. occurredAt null, physicalReceiptRef
có SIM-ONLY, không giả thời điểm nhận hàng vật lý. Dùng appendEffect chung để giữ
CAS balance/version/incoming; không seed/reset/restore, không sửa opening hay dữ
liệu đơn/tiền cũ. Cùng instruction replay hoặc hai startup đồng thời chỉ cộng1 lần.
Lỗi audit/source rollback toàn bộ. Khác quantity/owner/snapshot thì từ chối.

`MODEVA_STOREFRONT_SETUP_INSTRUCTION` chỉ được áp sau CI đúng SHA đạt. Docker
compile graph cùng maintenance, kiểm import cả hai entry; không đổi lệnh MoMo.
Startup chỉ log kết quả/operation ID/số variant hoặc enum lỗi, không email/token.
Tắt nội dung instruction rồi deploy lại cùng SHA sau khi ghi thành công. Xác minh
public catalogue cho ba mẫu và toàn bộ160 mẫu còn ít nhất một variant mua được.

## Trace và kiểm chứng

| Nguồn | Consumer/giới hạn |
|---|---|
| FR-008/UC-008/AC-022…024/SCR-004, API056…059 | AddToCart/CartManager vẫn dùng owned cart, strict replace lines/coupon, ETag/key |
| FR-006/009/017/018, API060, SCR-005 | Quote từ server, tự lưu phần sửa trước quote; explicit consent |
| API061/062/063/064, UC-010/AC-028…036 | Pending atomic, lost-ACK recovery và owned cart payment page |
| DEC-164/MOMO-MANUAL-1 | QR gốc, customer report chưa phải receipt, financial designation riêng |
| Mongo migration0001 + optional momoLedger | Không thay model/core indexes/schema; receipt mới dùng shape hiện hành |

Unit kiểm tên màu; integration kiểm presentation/media privacy và receipt
idempotency/race/rollback/guard, rồi checkout cả12 variant qua reservation gốc.
Browser kiểm ảnh naturalWidth>0, số tiền đổi theo qty, tự lưu khi thanh toán,
add/remove/reload, full color names, inline MoMo QR/report lost ACK, URL cross-owner
và320/390/768/1440. Cập nhật12 binding hash đã review vì labels/route/thao tác UI
đổi đúng yêu cầu; giữ assertions tiền/ownership/rollback/replay, không tái dùng
receipt cũ làm Passed. Xem [review](../project-control/REVIEW_CART_CHECKOUT.md).

Docker local chưa có daemon. Local lint/type/unit/build/import kiểm riêng; Mongo/
browser/backup/HTTPS container chạy owned CI database. Kết quả đúng commit, Render
Live, nhập kho đã áp và kiểm website online được ghi trong receipt xác minh riêng.
Không nhận production business acceptance hay giao dịch tiền thật từ kiểm thử.
