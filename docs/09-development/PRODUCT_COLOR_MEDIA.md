# Ảnh theo màu và người mẫu AI

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-SPEC-291 |
| Ngày | 2026-12-28 |
| Quyết định | DEC-166 / PRODUCT-COLOR-MEDIA-1 |
| Nguồn | Chủ website yêu cầu đổi ảnh khi chọn màu cho mọi mẫu và bổ sung ảnh AI mặc từng mẫu, được dùng nhiều tư thế |

## Hành vi

Trang chi tiết dùng đúng màu của SKU hiện đang chọn, kể cả khi mở URL có sẵn
SKU/số lượng. Màu gốc có ảnh sản phẩm ban đầu và nút Người mẫu AI; màu thứ hai
hiển thị ảnh mặc đúng màu. Đổi màu đổi ảnh ngay; đổi size cùng màu giữ lựa chọn
ảnh. Thêm vào giỏ vẫn gửi SKU/số lượng hiện hành qua luồng có sẵn. Thumbnail
SSR của giỏ dùng cùng bộ phân giải ảnh theo màu; giá/quote/kho vẫn do server kiểm.

Ảnh AI dùng người trưởng thành hư cấu với tư thế tự nhiên khác nhau giữa các mẫu;
hai màu của cùng mẫu giữ người/tư thế để so sánh. Khung ảnh giữ trọn ô toàn thân,
có chú thích minh họa phom mặc và sai khác chi tiết/sắc độ có thể có. Đây không
phải ảnh hàng thật, thông số đo hay bằng chứng nghiệm thu hàng hóa.

## Nguồn, phạm vi và giới hạn

- Đối chiếu read-only đủ bốn trang catalogue công khai:160 sản phẩm,638SKU,
  318 cặp sản phẩm–màu; ID, assetKey gốc và các màu đều khớp binding hiện hành.
- 40 tệp WebP mới,3.91MB tổng, chứa hai sheet/mỗi nhóm20nhóm.320 ô được tạo;
  hai ô màu phụ của hai mẫu nền chưa có SKU nên không được tự hiển thị/chào bán.
  Mỗi màu thực có một ảnh mặc. Ảnh gốc, logo, hai nhân vật và QR giữ nguyên byte.
- [Provenance manifest](../../public/media/try-on/manifest.json) ghi kích thước,
  lưới, thứ tự màu, hash output và reference. Chỉ mã hóa WebP từ output imagegen,
  không đổi/cắt ảnh bằng công cụ chỉnh ảnh khác. CSS hiển thị đúng từng ô lưới.
- [Binding trình bày](../../src/lib/try-on-products.json) chỉ bổ sung ảnh khi ID
  và assetKey gốc khớp public projection đã qua guard. Chỉ màu thật trong SKU
  hiện hành được giải ảnh; không dùng seed definitions làm dữ liệu storefront.
- Không có binding/màu tương lai: ghi rõ chưa có ảnh riêng, không gắn nhãn màu
  sai cho ảnh gốc. Binding đã biết nhưng màu chưa có ảnh: giỏ để ảnh trống thay
  vì dùng ảnh màu khác. Thay nguồn media hoặc thêm mẫu/màu cần cập nhật binding.
- Không write/seed/reset/restore Atlas, không chạy lại receipt bổ sung tồn,
  không sửa model/API/quyền/session/giá/thanh toán hoặc bảng số đo. Chỉ bỏ đúng
  câu mô tả ảnh phụ đã lỗi thời khi mọi màu thực có ảnh; giữ nguyên DB/lịch sử,
  thông tin mô phỏng và chưa mở bán.

## Kiểm chứng

Local đã đạt lint/typecheck,187unit và production build. Bốn unit mới kiểm đổi
màu Cánh Cụt/thumbnail, không tự tạo màu và sai nguồn, bảo toàn disclosure, cùng
hash/reference/lưới của40sheet và160binding. Discovery accounts35ca, thêm một
browser case đổi màu/giữ ảnh khi đổi size/URL số lượng/giỏ thật; case này tạo hai
variant tạm chỉ trong namespace localhost có receipt sở hữu, finally dọn đúng
hai ID đó. Không dùng tài khoản/giỏ/đơn của người dùng làm test.

Preview dùng component thật/CSS production/font hiện hành với fixture trong bộ
nhớ, không kết nối DB:40trạng thái đại diện20nhóm×2màu đều tải/không tràn;
15lượt ba mẫu ở320/390/768/1024/1440px đều giữ ảnh khi đổi size, đúng màu mới và
toàn bộ ô nằm trong khung. Đã xem ảnh toàn trang Cánh Cụt đen/nâu desktop/mobile.
Preview không thay thế integration/backend; các kiểm thử Mongo/browser/Docker
chạy qua owned CI vì local không có Docker daemon.

CI source mới dự kiến187unit/303integration/193browser và6nhóm Docker smoke;
phải kiểm đúng SHA sau push. Render phải Live đúng cùng commit rồi kiểm online
health/ảnh/publication/auth; không lấy CI/deploy7f49911 làm bằng chứng source mới.
Receipt riêng ghi kết quả công bố, không sửa hoặc gán lại receipt lịch sử.

Lần công bố c3fd79c: Render dep-dcos8vom7kps739snd7g dừng ở kiểm import runtime
với ERR_IMPORT_ATTRIBUTE_MISSING cho try-on-atlases.json. Next build đã thành
công nhưng gói maintenance chạy Node ESM trực tiếp cần `with { type: "json" }`.
Bản sửa bổ sung thuộc tính cho cả hai import JSON cấu hình ảnh, giữ nguyên bước
kiểm khởi động. Không thay runtime nghiệp vụ, sửa DB hoặc tái tạo ảnh. Kiểm lại
build, import graph và CI/Render theo SHA bản sửa; không coi lần build lỗi là Passed.
Local bản sửa đã đạt lại lint/typecheck187unit/build và import cả hai entry point
momo-startup/storefront-startup bằng Node ESM (MAINTENANCE_IMPORT_PASSED).

## Tự rà consumer và phản ví dụ

| Yêu cầu / phản ví dụ | Consumer / kiểm chứng | Kết quả rà |
|---|---|---|
| Chọn Cánh Cụt nâu vẫn thấy ảnh đen | productImages → ProductGallery; unit chọn BRN | Chỉ trả sheet nâu, panel3 |
| Đổi size mất lựa chọn ảnh AI | gallery key theo colorCode; browser/local | Cùng màu giữ state, khác màu remount đúng ảnh |
| Giỏ dùng ảnh đầu tiên bất kể SKU | cartLabels → productThumbnail; browser mới | Dùng màu SKU đã qua publicProduct guard |
| Seed/manifest biến thành sản phẩm đang bán | bindingFor và SKU projection hiện hành | Không có source ID/asset/color phù hợp thì không cấp ảnh màu |
| Thay ảnh gốc hoặc màu mới chưa có | unit mismatched ID/asset/future color | Không suy màu, giữ chú thích thiếu ảnh |
| Dọn câu thiếu ảnh làm mất cảnh báo | productDescription exact sentence replacement | Giữ nguyên mô phỏng, chưa mở bán, size guide và DB |
| Lưới khác tỉ lệ làm cắt đầu/chân | kích thước thực, atlasTile và preview | Dùng aspect của từng sheet, contain toàn ô |

Đây là tự rà và kiểm thử kỹ thuật của phạm vi ảnh; không phải QA độc lập, nghiệm
thu kinh doanh hoặc giải quyết chín blocker rộng hơn trong hồ sơ dự án.
