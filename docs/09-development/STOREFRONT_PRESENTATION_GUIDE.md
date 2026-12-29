## Đồng bộ logo, tương tác, ảnh và phân trang — 2026-12-29

Theo sáu yêu cầu cùng đợt của chủ website:

- Logo bỏ nền trắng ở mọi vị trí website. Hai PNG trong suốt cùng hình học
  2400×960 giữ bản gốc; header overlay dùng chữ trắng và giữ xanh monogram,
  các nền sáng dùng chữ tối. [Nguồn/hash](../../public/brand/logo-variants.json).
  Dùng lại quy trình Python tách nền chủ đã duyệt, không resample hoặc vẽ lại logo.
- Links, buttons, thẻ sản phẩm, form controls và các menu có phản hồi hover trên
  thiết bị trỏ chuột; keyboard focus vẫn rõ và reduced-motion tắt chuyển động.
- Bốn gợi ý Nữ dùng ảnh người mẫu của đúng binding/sản phẩm/màu primary đang có
  SKU, qua productModelThumbnail; neutralSource dùng sheet nền ngà sẵn có.
  Không đổi danh sách hay ảnh Nam. Binding hoặc màu không hợp lệ trả null/fallback
  ảnh public gốc, không lấy ảnh người mẫu sản phẩm khác để lấp chỗ trống.
- Bỏ đúng hai dòng disclosure footer theo yêu cầu mới; giữ liên hệ, giờ mở cửa,
  copyright và các nội dung nguồn/thử nghiệm ở sản phẩm, thông tin, thanh toán.
  Đây không phải thay đổi phương thức thu tiền hoặc trạng thái mở bán hệ thống.
- CataloguePagination hiển thị Trang trước sau khi đã sang trang tiếp. Next
  vẫn dùng cursor server hiện có; sessionStorage chỉ ghi cursor public trước
  đó theo bộ lọc đã sắp xếp, tối đa50 mốc. Reload giữ đường quay lại, trang cuối
  vẫn có Previous, đổi bộ lọc không dùng lịch sử khác. Deep link hoặc storage bị
  chặn quay về trang đầu cùng bộ lọc. Đợi hydrate xong mới bật Previous để tránh
  click nhầm fallback trong lúc đọc storage. Không mở endpoint/quyền mới hoặc
  thay xác minh cursor/TTL phía server; URL luôn nằm trong /san-pham.
- Mọi thẻ có khung ảnh3:4. Ảnh đơn được object-fit:cover trên thẻ, ảnh ngang
  nhóm người căn65% để không còn dải trống cao/thấp. Gallery vẫn contain;
  atlas nhiều ô tiếp tục crop đúng ô để không lẫn sản phẩm bên cạnh. Không kéo
  méo, không resample asset gốc; next/image dùng kích thước đủ cho ảnh ngang.

Tự rà: logo alpha và header/nền sáng, hover/focus/reduced-motion, Nữ đúng màu
primary, khung ảnh và overflow320–1440px, footer không còn hai dòng cũ. Browser
test mới đi ba trang có bộ lọc, reload trang cuối, Previous về đúng trang2 rồi1.
TC-QA-110 chỉ cập nhật hash sau khi đọc assertion người mẫu mới; vẫn giữ category
membership, keyboard, bốn mẫu, hero và responsive. Không ghi/seed/reset Atlas.
Các mục cũ bên dưới là lịch sử, được yêu cầu mới thay thế ở đúng phạm vi này.

---

## Tuyển chọn Lookbook và bản quyền footer — 2026-12-29

Theo yêu cầu chủ website, đổi tên "Trang phục trong ảnh" thành "Tuyển chọn từ
Lookbook" và giảm13 thẻ xuống4 mẫu đại diện: sơ mi trắng/quần cát nữ, suit nam
màu than, đầm taupe và trench coat nam. Các ảnh khác nhau, gồm hai mẫu Nam/hai Nữ.
Desktop từ1024px hiển thị một hàng4 cột; dưới1024px là lưới2 cột. Nút "Xem toàn
bộ Lookbook" giữ tìm kiếm /san-pham?q=lookbook và cơ chế đăng nhập hiện hành.

Đây là giới hạn preview tại consumer EditorialCollection, không cắt danh sách
editorialProducts gốc13 mẫu hoặc sửa catalogue/API/DB/giá/tồn/media. Chỉ bốn
mẫu được đọc qua publicProduct hiện hành; lỗi nguồn vẫn báo cập nhật và không
thay bằng thẻ/giá hardcode. Tên mới áp dụng cả trạng thái ready và unavailable;
loading copy dùng "Đang tải tuyển chọn Lookbook…". Anchor kỹ thuật cũ giữ ổn định.

Tự rà phản ví dụ: bốn thẻ trên trang chính không được làm mất chín mẫu còn lại
trong cửa hàng; link xem toàn bộ phải giữ lọc Lookbook sau đăng nhập; tiêu đề
dài không gây tràn ngang ở320/390/768/1024/1440px. Rà build, unit hiện có, browser
ready/unavailable và đối chiếu catalogue thật; CI/Render đúng SHA ghi riêng.
Theo yêu cầu bổ sung cùng đợt, cuối SiteFooter hiển thị một dòng "Copyright ©
2026 MODEVA. All rights reserved." ở hàng riêng, căn giữa, dùng chung mọi trang.
Giữ nguyên thông tin liên hệ và disclosure. Kiểm tra dòng này không tràn trên
màn hình hẹp. Các mục bên dưới là lịch sử, được yêu cầu mới thay thế ở preview.

---

## Cân đối khoảng cách sau khi bỏ preview - 2026-12-29

Yêu cầu chủ website được tiêu thụ tại .stitch-home: nhịp phần chính 48px dưới
768px,72px từ768–1023px,96px từ1024px. Khoảng Nam/Nữ–Lookbook trước đây
64+32px mobile,96+64px desktop nay chia đôi cùng một nhịp quanh đường kẻ.
Các phần ảnh Nam/Nữ, kiến trúc, phối đồ, Lookbook, trang phục và chọn size
dùng cùng nhịp ở từng kích thước; khung hero, lưới và nội dung giữ nguyên.
Caption phối đồ nằm trong figure sau khung ảnh3:4, để dòng dài tăng chiều cao
thực thay vì đè lên khoảng trống cố định.

Tự rà: caption xuống dòng tại320px, lựa chọn Nam/Nữ và divider khi nguồn ready
hoặc unavailable, không tràn ngang ở320/390/768/1024/1440px. So sánh ảnh thực
ở điện thoại và desktop; đây là tự rà giao diện, không phải nghiệm thu độc lập.
Không đổi DB/API, ảnh, phân quyền hoặc phạm vi sản phẩm. Local, CI và Render
trên source mới được xác nhận riêng; không dùng kết quả commit trước thay thế.

---

## Cập nhật trang chính — 2026-12-29

Theo yêu cầu mới của chủ website, bỏ mục “Gợi ý nổi bật cho bạn” và khối
“Bộ liền thân độc lạ” khỏi trang chính. Giữ “Khám phá theo lựa chọn” Nam/Nữ,
lookbook, trang phục trong ảnh và các mục khác. Đây là thay đổi trình bày;
không xoá/ẩn sản phẩm trong catalogue, không đổi SKU, giá, tồn hay API.
Nút Bộ sưu tập vẫn mở /san-pham với cơ chế đăng nhập hiện hành. Liên kết
bộ liền thân ở chân trang mở tìm kiếm “liền thân” trong cửa hàng thay cho
anchor đã bỏ. Các phần Prompt 4 bên dưới là phạm vi lịch sử, được yêu cầu
mới này thay thế riêng ở hai khối trang chính.

Tự rà: bỏ preview không được retire sản phẩm; bỏ anchor không được để link
chết; bộ chọn Nam/Nữ vẫn có bốn mẫu. Browser assertions kiểm hai khối vắng
mặt, sản phẩm cũ còn trên API, cả mười bộ liền thân còn trong danh mục và
trang cửa hàng. Các kiểm tra outage/khôi phục, login, responsive, disclosure
và nguồn dữ liệu tiếp tục được giữ. Không chạy seed/reset/restore Atlas.
Kiểm tra local và CI/Render trên commit công bố được ghi riêng.

---

# Trang chủ và lời văn dành cho khách hàng

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-SPEC-284 |
| Nguồn | Người dùng giao Prompt 4 ngày 2026-12-23; DEC-161 |

## Phạm vi

“Gợi ý nổi bật cho bạn” lấy tối đa 4 sản phẩm đã công bố từ MongoDB, giữ
thứ tự hiện có và thêm nút “Xem toàn bộ sản phẩm”. “Khám phá theo lựa chọn”
lấy tối đa 4 sản phẩm Nam hoặc Nữ, giữ bộ chuyển lựa chọn và nút xem tất cả
đúng danh mục. Bộ liền thân độc lạ giữ nguyên 4 gợi ý và đường xem bộ sưu tập.
Không phân trang hoặc cắt bớt danh sách sản phẩm tại `/san-pham` và API.

Khi nguồn có ít hơn 4 sản phẩm hợp lệ, chỉ hiển thị số thực có; không lặp thẻ,
không chèn sản phẩm giả hoặc giả định còn hàng. Nguồn rỗng và lỗi kết nối vẫn
có thông báo riêng. Skeleton 4 ô chỉ là trạng thái tải, không phải dữ liệu.

Lưới nổi bật có 4 cột trên 1100px, 2 cột ở 601–1100px và 1 cột dưới 601px.
Lưới Nam/Nữ và bộ liền thân giữ cách xuống cột hiện hành. Các ca browser kiểm
320/390/768/1440px, ảnh giải mã được, không tràn ngang, đổi Nam/Nữ bằng phím
Space và đường xem tất cả. Logo, màu trắng–xanh, hai ảnh hero, tài nguyên ảnh
và màu quần áo giữ nguyên; không tạo hoặc sửa ảnh.

## Nội dung hiển thị

Metadata, hero, footer, đăng ký/đăng nhập, tài khoản khách, danh sách thông tin,
khung chính sách, danh mục, sản phẩm, giỏ, đặt đơn và thanh toán dùng lời văn
dành cho khách. Footer giữ nguyên địa chỉ, điện thoại, email và giờ mở cửa;
liên kết hỗ trợ dẫn ngay đến mục liên hệ. Trang chẩn đoán `/trang-thai` còn
nguyên nhưng không còn được quảng bá bằng nhãn “Trạng thái demo” ở footer.
Nhãn nội bộ của workspace vẫn giữ để người vận hành biết giới hạn môi trường.

Vẫn công khai ảnh AI, giá tham khảo, chức năng đặt hàng thử nghiệm, chưa mở bán
và không thu tiền thật. Thanh toán hiển thị “thử nghiệm”, nói rõ kết quả chưa
xác minh cần kiểm tra trước khi thanh toán lại. Không đổi trạng thái giao dịch,
phương thức `online_mock`/COD, kịch bản adapter, số tiền, consent, key khôi phục,
scope, kiểm tra origin, session hoặc phân quyền. Không tích hợp thanh toán thật.

Nội dung sản phẩm/chính sách do nguồn MongoDB công bố vẫn được hiển thị nguyên
văn, kể cả nội dung lịch sử còn nhắc mô phỏng. Prompt này sửa khung và lời văn
do mã giao diện quản lý, không tự biên tập chính sách đã công bố, ghi đè Atlas,
seed hoặc xóa bằng chứng. Tài liệu kỹ thuật, README, nhật ký và provenance
tiếp tục mô tả trung thực dự án mô phỏng; yêu cầu làm gọn giao diện không áp
dụng cho nguồn kỹ thuật nội bộ.

## Kiểm chứng và giới hạn

Đọc [review](../project-control/REVIEW_STOREFRONT_PRESENTATION.md) cùng
[guard mua sắm](GATED_SHOPPING_GUIDE.md). Ca mới mở homepage trong context đã
xóa cookie: kiểm 4 thẻ thật/không lặp, đổi Nữ khi chưa đăng nhập, thông tin
liên hệ/giờ, disclosure và cả hai nút xem toàn bộ về login với đúng `next`.
Ca Nam/Nữ hiện có kiểm category membership, loại danh mục đối diện, số cột,
hero/featured không đổi khi chuyển lựa chọn và ảnh ở các kích thước.

Các ca checkout/payment vẫn kiểm consent, tổng tiền bất biến, unknown không
thu lại, response loss dùng cùng key và storage lỗi không dispatch. Chỉ đổi
nhãn selector tương ứng; QA063/090/092/110 được đọc lại trước khi cập nhật
body hash. Không chỉnh receipts runtime cũ để nhận kết quả mới.

Mốc tài liệu này ở trước công bố mã: local lint/typecheck/170unit/build và kiểm
tài liệu Passed; discovery showcase7 ca. Docker/Mongo local chưa khả dụng. CI và
Render phải được kiểm trên đúng SHA mới sau push. Các QA Blocked và giới hạn
full release/kinh doanh từ các giai đoạn trước vẫn còn hiệu lực; self-review
và deployment không thay nghiệm thu độc lập hoặc xác nhận mở bán.
