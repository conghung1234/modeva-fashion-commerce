# Review giỏ hàng và thanh toán

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-REVIEW-073 |
| Ngày | 2026-12-27 |
| Phạm vi | DEC-165 / giỏ có ảnh, tiền, thao tác riêng, inline MoMo, tên màu, +10 tồn mô phỏng cho3mẫu chủ duyệt |
| Loại | Self-review, không phải independent QA/UAT |

| Counterexample | Actual assertions/consumer | Disposition |
|---|---|---|
| Tưởng toàn catalogue hết hàng, rồi set stock vô hạn | Public160/638:617in_stock,21out;3mẫu all-out; owner chọn+10/variant | Giữ inventory checks; narrow simulated receipt, không reset Q/R/H hoặc relabel actual |
| Mở sản phẩm/đăng nhập tự thêm nhầm biến thể | ProductDetail mặc định first in_stock nhưng không HTTP write; add test kiểm selected SKU + qty trong server cart | Hiện full size/màu, giữ URL selection khi có; chỉ add khi click |
| Hình gallery atlas bị dùng nguyên tấm trong thumbnail | FashionImage chung + asset panel; browser naturalWidth và responsive checks | Dùng crop mapping gốc, không sửa màu ảnh; approved public media only |
| Giá hiện tại lấn giá đã đồng ý | CartLabel tạm tính vs QuoteView server; CartPayment order snapshot | Không tính giá authoritative ở browser; quote/consent/reservation gốc giữ nguyên |
| Xóa chỉ biến mất local, reload lại hiện | Cart UI test xóa từng dòng/all rồi reload và đọc cart API | PUT đúng version ngay khi xóa; source error giữ current server cart |
| Qty/coupon chưa lưu làm thanh toán không được | New cart browser đổi qty2 rồi bấm Thanh toán, server cart qty2 + quote đúng | Tự lưu theo latest returned version trước quote; không tắt If-Match |
| Chuyển QR ra ngoài giỏ làm khách không thấy bước thanh toán | Checkout browser route cart?thanh-toan + QR1142x1249/mobile/desktop + report lost ACK/count1/money0 | Render owned payment trong giỏ; không auto-capture mock hoặc tự xác nhận tiền |
| Đổi orderId ở URL đọc PII | New cross-owner SSR test no orderCode/QR; read/reload order count1, money0 | readOwnOrder và current session trước projection; error page không fallback PII |
| Báo giỏ nháp/BLU vẫn lẫn UI | Color unit + catalogue/product/cart/quote/payment consumers | Full Vietnamese labels, filter giữ code nội bộ; dictionary fallback rõ ràng |
| Cấp quyền kho rộng hoặc giả phiên Warehouse | Maintenance module chỉ narrow source, actor system/null + explicit owner reference | Không HTTP route, không staff impersonation hoặc nới role grants; evidenceType simulated |
| Restart deploy cộng thêm stock, hoặc audit hỏng vẫn tăng Q | Integration concurrent Applied/AlreadyApplied +12receive/audit1; before/after equality khi inject audit failure | Operation/source idempotency + fence; receipt/movement/balance/audit một transaction |
| Cộng kho che ledger lệch | Unknown balance, owner sai, qty11 bị từ chối; live Q/R/H phải khớp sums trước áp | Fail closed, không tự sửa opening/coverage/ledger; nâng cấp source cần review riêng |

Đã đọc các UI assertions đổi và giữ bảo vệ kinh tế: TC-QA-013,050,051,055,063,
064,065,066,070,139,140,143. Chỉ cập nhật12 body hashes trong catalogue Phase13;
Phase11/12 và runtime receipts cũ giữ nguyên. Một thay tên nhãn trên inventory
test do thay chuỗi diện rộng đã được hoàn nguyên; không đổi kiểm thử ngoài phạm vi.
TSC/lint phát hiện typing projection/unused import được sửa; QA freshness gate
ban đầu từ chối hashes cũ đúng thiết kế. Local kiểm xong không chứng minh Mongo/
browser/Render; chờ receipts đúng commit trước báo hoàn tất và áp nhập kho.

## Bổ sung review lỗi bố cục MoMo - 2026-12-27

Nguồn: hai ảnh chủ website gửi, cột chữ bên cạnh QR quá hẹp trong giỏ ở desktop.
Counterexample: viewport lớn nhưng panel nhỏ nên media query650px không giúp.
Disposition: container query trên panel, mặc định một cột; desktop dành cột rộng
hơn cho thanh toán, QR260/280px theo bố cục, hướng dẫn details/summary. Không
thay nội dung cảnh báo, số tiền, source QR, report/financial authority hoặc DB.
Đã đọc assertions hiện có trong payments-browser và checkout-browser: byte hash
QR, natural size, clipboard, lost ACK, owned order và không moneyEvents vẫn giữ.
Không sửa test body/hash hoặc thêm test cho thay đổi trình bày nhỏ này. Preview
SSR component thật + CSS production build kiểm tại320/390/768/1024/1440px: không
tràn ngang, cột thông tin231..403px, copy button53px cao, mở đủ3 bước hướng dẫn.
Đây là kiểm tra hiển thị local, chưa phải CI source mới hoặc UAT độc lập.

## Rà giỏ và các trạng thái MoMo - 2026-12-28

| Surface/counterexample quan sát | Xử lý |
|---|---|
| Tên sản phẩm dài ở320px bị bó hẹp bởi panel cộng fieldset | Bỏ khung/padding fieldset riêng trong cart-page; giữ nhãn và focus |
| Tiêu đề quote29px và mã SKU dài chiếm nhiều dòng | Tiêu đề22..26px; hiển thị size/tên màu snapshot |
| Memo366px nội dung trong ô206px ở320px bị cắt khỏi tầm nhìn | Textarea readonly hai dòng; vẫn select/copy nguyên giá trị |
| Đối soát lồng panel làm text chỉ190px, notice còn hẹp hơn | Scope class customer status trong momo-panel; bỏ border/padding lồng |
| Tổng tiền nhiều chữ số ép nhãn hẹp | Cho hàng tổng tiền wrap và canh tiền phải; không cắt/che giá trị |

Đọc lại test cart-browser, checkout-browser và payments-browser: guard/ownership,
quote consent, immutable snapshot, lost ACK, QR hash/natural size và clipboard
vẫn giữ nguyên. Không đổi test body/hashes để che sai lệch. Preview tương tác
component thực có fixture API riêng trong bộ nhớ; chỉ chứng minh client UI, không
phải test Mongo/financial source. CI mới phải chạy đúng commit sau local review;
không gán183/303/192 của70ee232 cho source chưa kiểm chứng.

Kết quả rà local sau sửa: 40 tổ hợp trạng thái/kích thước không tràn ngang/nút
ra ngoài khung; thêm 10 lượt form giao hàng và quote giữ đủ trường/required
consent. Memo ở320px từ206px hiển thị/366px nội dung thành230px/230px, không
cuộn ngang/dọc; clipboard khớp tuyệt đối. Text đối soát từ190px thành231px.
Xóa từng dòng cập nhật tạm tính; xóa hết có empty state và không payment CTA.
Thao tác preview dùng API fixture trong bộ nhớ, không tuyên bố backend Passed
từ kết quả này. Kiểm tra mới không thay số liệu/receipt lịch sử.
