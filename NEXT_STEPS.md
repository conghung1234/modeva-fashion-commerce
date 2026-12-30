# Trạng thái hiện hành — 2026-12-30

Đã hoàn tất 4 đợt chỉnh sửa theo yêu cầu chủ website:
1. Tách ranh giới đăng nhập hợp lý (`8bcd633`): khách xem tự do `/`, `/san-pham`, `/san-pham/[id]`, `/thong-tin`;
   bấm `Tài khoản`, `Giỏ hàng`, `Đơn của bạn`, `Vận hành`, `/trang-thai` hoặc `Thêm vào giỏ` khi chưa đăng nhập chuyển ngay sang `/dang-nhap`.
2. Cân đối tỷ lệ chữ, hình ảnh và thu gọn khoảng trắng toàn website trên mọi kích thước màn hình (`1699d47`, `cbf2e13`, CI `52716760429` Passed).
3. Bỏ hai khối chữ phía trên chân trang (`39491b6`, Render live đã xác minh).
4. Mở rộng đủ 5 size (`S`, `M`, `L`, `XL`, `XXL`), tồn kho mô phỏng đồng bộ và bảng đo chuẩn theo nhóm trang phục cho toàn bộ sản phẩm quần áo (`03cd87b`).
5. Gỡ sản phẩm `Áo khoác be cài nút và áo len kem` (`71000000000000000000000b`) bằng `state: "retired"` (`378d6bc`, CI `52723425436` Passed, Render live đã xác minh).
6. Đồng bộ nền kiến trúc đá vôi Địa Trung Hải cho 160 sản phẩm chưa có nền kiến trúc (`c7774ea`, CI `52726928731` Passed 100%, Render live đã xác minh).
7. Sửa lỗi hiệu năng N+1 MongoDB queries (`bafdb15`, CI `52733547227` Passed 100%, Render live đã xác minh).
8. Khóa toàn bộ website cho khách chưa đăng nhập: bấm bất cứ chỗ nào trên trang chủ hoặc mở bất kỳ trang con nào đều chuyển ngay sang trang đăng nhập / đăng ký (`/dang-nhap` ↔ `/dang-ky`).

Tiếp theo: kiểm tra local, đẩy commit lên `main`, theo dõi CI đúng SHA và xác minh trực tiếp trên Render live bằng trình duyệt headless.

---

# Điểm tiếp tục xác minh sáu chỉnh sửa - 2026-12-29

Giao diện `59910d4` đã Live và rà ảnh Nữ/font/logo/footer/responsive online.
CI hai lượt lỗi bootstrap Docker recovery trước regression; sửa kết nối mới
mỗi lần thử và kiểm đúng `rs_recovery`, giữ nguyên isolation/restore gates.
Công bố một commit sửa CI, xác minh full CI đúng SHA và Render Live; ghi receipt
riêng, không dùng run lỗi hoặc kết quả lịch sử thay kết quả mới. Giữ dữ liệu
Atlas và không tự mở thêm backlog. Chi tiết hiện hành ở đầu PROGRESS.md.

---

# Cân đối khoảng cách trang chính - 2026-12-29

Theo yêu cầu chủ website, rà điện thoại/máy tính sau khi bỏ hai preview.
Nhịp phần chính 48px điện thoại,72px tablet,96px desktop; chuyển Nam/Nữ sang
Lookbook chia đều khoảng cách hai phía đường kẻ, tránh cộng dồn. Chú thích ảnh
phối đồ trở về luồng bố cục để xuống dòng không chen vào phần tiêu đề kế tiếp.
Chỉ sửa trình bày trang chính, giữ ảnh, sản phẩm, API và dữ liệu.
Kiểm tra responsive/build và CI/Render đúng commit được ghi riêng sau khi chạy.

---

# Thu gọn hai mục trên trang chính — 2026-12-29

Chủ website yêu cầu bỏ preview nổi bật và bộ liền thân riêng trên homepage;
Bộ sưu tập /san-pham vẫn hiển thị toàn bộ sản phẩm. Đã bỏ hai khối, giữ Nam/Nữ
và chuyển link chân trang sang lọc bộ liền thân trong cửa hàng. Không đổi dữ
liệu, API, giá/tồn, ảnh hay quyền. [Phạm vi hiện hành](docs/09-development/STOREFRONT_PRESENTATION_GUIDE.md).
Điều chỉnh browser assertions theo yêu cầu mới và kiểm sản phẩm còn trong
catalogue; hoàn tất local, công bố một commit rồi xác minh CI/Render đúng SHA.

---

# Trang phục giao diện, nền ngà và font tiếng Việt — 2026-12-29

Chủ đã duyệt Python đổi riêng nền và giá/tồn mô phỏng 10 mỗi size M/L.
Bổ sung 13 thiết kế/26 SKU từ 12 ảnh, importer bổ sung có transaction/audit/replay;
61 sheet nền ngà, Be Vietnam Pro/Lora tự host, liên kết mua từ lookbook.
[Phạm vi, tự rà và kiểm chứng](docs/09-development/EDITORIAL_CATALOGUE.md).
Local lint/typecheck/build và responsive đã qua; unit mới và CI/Render phải
kiểm đúng commit trước khi xác nhận online. Không reset/seed/restore Atlas.
Gom một commit cho mốc hoàn chỉnh; receipt công bố lưu riêng.

---

# Ảnh theo màu và người mẫu AI - 2026-12-28

Mốc đang giao: ảnh đổi theo màu cho mọi mẫu, thêm ảnh mặc và tư thế đa dạng.
Đã đủ40sheet/160mẫu/318cặp màu thực, giữ asset gốc. Local check187unit/build,
audit catalogue thật và review component responsive Passed. Chi tiết giới hạn
và tự rà: [PRODUCT-COLOR-MEDIA-1](docs/09-development/PRODUCT_COLOR_MEDIA.md).

Công bố một commit tính năng sau kiểm tài liệu/staged diff, kiểm CI đúng SHA
(dự kiến193browser với một case owned mới) và Render Live cùng source rồi kiểm
online health/ảnh/auth. Receipt công bố ghi riêng, không gán lại bằng chứng cũ.
Không ghi Atlas, chạy lại nhập tồn, thay quyền/QR/thanh toán hoặc mở backlog.

---

# Rà toàn bộ giỏ hàng và MoMo trên điện thoại/máy tính - 2026-12-28

Chủ website yêu cầu kiểm tra mọi bước và sửa thêm các chỗ chữ dài/bố cục chật.
Rà component thực trong môi trường giao diện riêng: giỏ có hàng/trống/lỗi, báo giá,
giao hàng, thanh toán MoMo, đã gửi báo, cần bổ sung, đã đối soát và COD. Dữ liệu
mẫu và các phản hồi API của preview chỉ nằm trong bộ nhớ, không kết nối Atlas;
kiểm thử chức năng backend thật dùng owned CI như trước.

Sửa các khung form lồng làm mất chiều ngang, thu tiêu đề tóm tắt, để dòng tiền
xuống hàng gọn khi hẹp, thay mã SKU dài trong quote bằng size/tên màu của snapshot,
hiển thị đầy đủ memo bằng ô nhiều dòng, bỏ khung đối soát lồng thừa. Không đổi
cảnh báo, số tiền, nội dung sao chép, source QR, API hoặc quyền/luồng đối soát.
[Phạm vi và kiểm chứng](docs/09-development/CART_CHECKOUT_EXPERIENCE.md).

Local đã đạt lint/typecheck,183 unit/build; 40 lượt trạng thái, 10 lượt giao hàng/quote và 5 lượt lỗi mã giảm giá ở năm kích thước không tràn. Memo hiển thị đầy đủ và clipboard khớp; xóa từng dòng/xóa hết hoạt động trong preview. Đây là kiểm tra client với API fixture, chưa thay thế owned CI.

Kiểm tra local, CI đúng commit và Render được ghi riêng sau khi chạy. Bản70ee232
là baseline đã đạt trước đợt rà này; không dùng kết quả cũ cho source mới.

---

# Thu gọn khung thanh toán MoMo - 2026-12-27

Chủ website gửi ảnh chữ bị ép thành cột dài trong sidebar giỏ hàng. Đã đổi
MoMo sang layout theo chiều rộng panel: khung hẹp xếp dọc, khung đủ600px mới
chia hai cột, QR giới hạn280px/tỷ lệ gốc; hướng dẫn có thể mở/đóng. Các cảnh báo,
số tiền/nội dung chuyển khoản và xác nhận thủ công giữ nguyên. Không đổi DB/API
hay chạy lại lệnh bổ sung kho. [Chi tiết và kiểm chứng](docs/09-development/CART_CHECKOUT_EXPERIENCE.md).

Local đã Passed lint/typecheck,183unit và production build. Preview component thật với CSS build tại320/390/768/1024/1440px không tràn ngang; cột thông tin ít nhất231px, nút sao chép53px cao, hướng dẫn mở đủ3bước. Preview chỉ có dữ liệu mẫu trong bộ nhớ, không kết nối DB. CI/Render của source mới còn chờ công bố.

Kiểm tra local, CI đúng SHA và Render cần hoàn tất riêng cho bản sửa giao diện;
kết quả cc884f0 là baseline trước sửa, không dùng làm Passed cho source mới.

---

# Giỏ hàng, tên màu và thanh toán trong giỏ - 2026-12-27

Chủ website yêu cầu mọi sản phẩm có thể thêm giỏ/thanh toán, ảnh nhỏ/đơn giá/thành
tiền, nút xóa/thêm riêng và bỏ tên giỏ nháp. Đã kiểm toàn catalogue online160sản
phẩm/638SKU:617in_stock,21out;3mẫu không còn variant khả dụng. Chủ đã chọn+10 tồn
**mô phỏng** cho mỗi size/màu của ba mẫu này, không seed/reset/restore Atlas.

[DEC-165 và kiểm chứng](docs/09-development/CART_CHECKOUT_EXPERIENCE.md): mặc định
variant còn hàng, full tên màu cả filter/giỏ/quote/đơn; thumbnail crop gốc/tiền;
auto-save trước quote và thanh toán MoMo trong /gio-hang?thanh-toan. Owned guard,
quote/consent/reservation/idempotency và financial confirmation riêng giữ nguyên.
Narrow operator receipt có ledger/source/audit và replay một lần; chỉ áp sau CI.

Local đã Passed lint/typecheck183unit/build/import maintenance. Mongo/browser và
Docker smoke chờ owned CI đúng commit; Render/nhập kho/online xác minh riêng.
Không dùng kết quả MoMo cũ làm bằng chứng phiên bản này.

---

# Hoàn thiện xác nhận khoản nhận MoMo - 2026-12-27

Người dùng yêu cầu ưu tiên phần còn thiếu về MoMo, kiểm thử, gom một commit,
push và kiểm CI/Render; đã chỉ định tài khoản qua kênh riêng. [DEC-164](docs/09-development/MOMO_CONFIRMATION_GUIDE.md)
thêm quyền tài chính hẹp độc lập, sổ MoMo tùy chọn, source/case/audit transaction,
UI đối soát riêng và khôi phục lost ACK. Không sửa migration0001, không seed/reset/
restore Atlas, không relabel SIM hoặc tự paid/Completed/refund. QR gốc giữ nguyên.

Local đã Passed lint/typecheck,181unit, production build và import graph maintenance.
Kiểm tài liệu Passed456Markdown/343ID/18045links. Local Docker chưa có daemon: DB/browser/backup/HTTPS smoke dùng owned CI target.
Cần xác minh CI đúng commit, Render Live đúng SHA và quyền tài khoản đã chọn;
không lấy kết quả Prompt7 làm bằng chứng source mới. Kết quả công bố ghi trong
receipt xác minh riêng;9QA blocker rộng hơn vẫn giữ ngoài phạm vi này.

## Sửa đóng gói runtime sau lần công bố đầu

7914686 đã push một commit tính năng. Render dep-dcoheeom7kps739ek1r0 build_failed
ở runtime import check vì zod đã bị Next bundle nên không có package độc lập.
Giữ bản web cũ, chưa cấp quyền tài chính. Bản sửa đóng gói riêng zod/jsonc-parser
vào maintenance, không bỏ kiểm import. Local graph/package isolation Passed;
CI52118041842 đạt181unit/298integration, dừng ở checkout DTO exact-keys vì
manualMomo:null xuất hiện cả khi chưa có case; payment browser chưa chạy. Sửa
projection chỉ thêm trường optional khi có case, giữ test allowlist cũ. Cần công bố bản
sửa quan trọng riêng, không rewrite/force-push lịch sử đã công bố.

---

# Prompt7 — kiểm thử tổng thể và bàn giao — 2026-12-25

Người dùng đã giao Prompt7. [Bàn giao và mapping kiểm thử](docs/09-development/STOREFRONT_HANDOVER.md)
rà auth/navigation/giỏ/chính sách/QR, giữ phạm vi web và9QA Blocked. Bổ sung kiểm
QR decode đúng kích thước trước screenshot ở320/390/768/1440 và clipboard thật qua
keyboard Enter. Không đổi runtime/API/model/grants, không seed/reset/restore Atlas,
không thu tiền thật. Xác nhận tiền thật của Prompt6 vẫn còn chờ quyết định tài chính.
Baseline0884514 đã Passed178unit/290integration/186browser và Render Live; đó là
kết quả cũ. Source Prompt7 phải kiểm local, CI, Render và online riêng sau push.
Docker local chưa có daemon; DB/browser runtime dùng owned CI namespace.

---

# Prompt6 — công bố phần QR/thông báo và rà hiển thị — 2026-12-23

Chủ website đồng ý công khai QR trong GitHub và deploy Render. eb5d08b đã Live
đúng source tại dep-dclu0qbncjis738m3gh0. Online đã xem QR gốc1142x1249, bài payment
với cảnh báo chờ kiểm tra và guard đăng nhập của /don-hang. CI51361471871 đạt178unit/289 trong290integration, dừng1testfixture dùng
If-Match cũ sau mock capture tăng order version. Đã giữ assert412 cho phiên bản
cũ, đọc version hiện hành rồi assert409/MOMO_REPORT_NOT_ALLOWED; không sửa guard.
Browser và deployment smoke chưa chạy tại run này. Không write/seed/reset Atlas.
Rà tiếp thấy QR còn trưng ở COD hoặc sau khi báo; đã ẩn panel không eligible và
ẩn QR/hướng dẫn sau report. Browser case mới kiểm COD và reload sau báo, giữ17ca.
Local lint/typecheck/178unit Passed cho bản rà; build/tài liệu Passed. Bản rà và sửa fixture sẽ được kiểm CI source mới. Phần xác nhận nhận tiền thật còn chờ chủ website
chỉ định email phụ trách tài chính và hợp đồng nguồn/domain tiền thật; không tự
cấp quyền cho Admin hoặc tái dùng COD. Không coi toàn bộ Prompt6 đã hoàn tất.

---

# Prompt6 — QR MoMo và thông báo chờ kiểm tra — 2026-12-23

Đã xác định ảnh gốc D:\web\anh1.jpg, kiểm SHA256 và chép nguyên byte vào source.
Đã thêm QR/mã đơn/server amount/memo copy, cảnh báo đơn thử nghiệm và thông báo
một lần/đơn với audit. Current own/staff scope, origin, strict input, replay/rollback
được giữ; không đổi paid/Completed/ledger và không thêm collection/migration.
[Contract DEC-163](docs/09-development/MOMO_TRANSFER_GUIDE.md) ghi rõ phần xác nhận
nhận tiền thật **chưa triển khai**: thiếu hợp đồng nguồn nhận tiền thật, quyền tài
chính MoMo và ledger tách mô phỏng. Không coi phần thông báo là hoàn tất toàn bộ
Prompt6. Không tự mở Prompt7, mở bán hoặc dùng Atlas làm test database.

Local178unit/lint/typecheck/production build Passed; tài liệu Passed452MD/339IDs/18025links;
5 integration+3 browser mới chờ CI có Docker. Gate mới17payment browser, tổng dự
kiến186browser/290integration. CI, Render và online phải kiểm đúng SHA sau push.
Giữ9 QA Blocked; receipts lịch sử không đổi. Đây là snapshot trước công bố.

---

# Prompt5 — mốc đang được giao — 2026-12-23

fde9191 đã Live và kiểm online7 bài; CI mốc đó chưa chốt. Bản sửa kiểm thử
tiếp theo chỉ chờ heading nội dung thay h1 loading của Next trước chụp ảnh;
cần kiểm CI/Render đúng source cuối, không gán UI hoặc CI cũ thành toàn bộ
bằng chứng source mới. Không thay runtime ở bản sửa điểm chờ.

Đã triển khai7 nội dung “Thông tin & chính sách” theo DEC-162 và điều kiện đổi
size30 ngày do chủ website duyệt. Local lint/typecheck/178unit/build Passed,
accounts discovery34; cần kiểm tài liệu, CI183browser dự kiến và Render đúng
SHA mới sau push. Mongo/Docker local không khả dụng, không dùng Atlas để test.
[Contract và giới hạn](docs/09-development/STOREFRONT_INFORMATION_GUIDE.md).

Giữ9 QA Blocked và giới hạn full exchange/refund/production; không mở prompt
kế tiếp hoặc tự thêm thanh toán thật, cam kết giao/hoàn/miễn phí. Prompt4 đã
đóng ởf26bd61/CI51340566717/Render Live; pending trong snapshot cũ bên dưới
không phải việc còn phải làm của Prompt4. Chỉ làm Prompt5 được giao hiện tại.

---

# Prompt 4 — mốc đang được giao — 2026-12-23

Đã triển khai tối đa4gợi ý featured/Nam/Nữ, link xem toàn bộ, responsive và
lời văn khách hàng theo DEC-161. Local lint/typecheck/170unit/build Passed;
đang hoàn tất kiểm tài liệu và kiểm source mới qua CI/Render. Docker local
không khả dụng; không dùng Atlas để thay test DB. Xem
[phạm vi và giới hạn](docs/09-development/STOREFRONT_PRESENTATION_GUIDE.md).

Sau push, kiểm CI đúng SHA gồm showcase7 ca (tổng browser dự kiến181) và Render
đúng cùng commit; báo local, CI và online riêng. Giữ9 QA Blocked ngoài phạm vi.
Prompt3 đã đóng ở167d8b0/CI51334709141/Render Live; các yêu cầu pending ở snapshot
cũ phía dưới không phải lệnh làm lại. Chỉ làm Prompt4, chưa mở prompt/phase mới,
portfolio tuyển dụng, CV hoặc phỏng vấn. Chủ website giao tiếp mới thực hiện.

---

# Prompt 3 — recovery giới hạn cho ERR_NETWORK_CHANGED — 2026-12-23

CI51329923648/source d258711 đã đạt runtime QA141Passed/9Blocked, nhưng
smoke trả mã xác định DEPLOY_HOME_NAVIGATION_ERR_NETWORK_CHANGED.
Chỉ bước đọc trang chủ của smoke được thử lại đúng một lần khi Chromium báo
mã này; lần lỗi thứ hai hoặc lỗi khác vẫn fail, giữ cause và mọi assertion.
Không retry POST/checkout/thanh toán, không thay TLS/auth/origin hoặc website.
Mỗi recovery được ghi trong log và navigationRetries của receipt deployment.
Có unit kiểm success không retry, recovery một lần, lỗi lặp dừng ở2calls và
certificate/connection error không retry. Local lint/typecheck/170unit Passed;
kiểm tài liệu Passed. Chờ CI source mới.

---

# Prompt 3 — bảo toàn cause trong chẩn đoán navigation — 2026-12-23

CI51329022136/source618250c dừng tại lint preserve-caught-error, chưa chạy
runtime/smoke. Đã giữ cause khi ném mã lỗi navigation; logger chỉ in enum và
vị trí đã lọc, không in cause/message gốc. Chạy đầy đủ lint/typecheck/unit local
trước công bố và kiểm CI source mới. Chưa nhận Prompt3/full release Passed.

---

# Prompt 3 — kiểm tra điều hướng trang chủ HTTPS — 2026-12-23

ff428c8 đã Live, CI51269694823 vẫn Failed tại deploy/smoke.mjs:36:93,
chính là page.goto(origin), trước restart. Runtime165unit/285integration/
180browser và QA141Passed/9Blocked vẫn Passed. Phép thử streaming redirect
local là finding riêng, chưa chứng minh nguyên nhân failure trang chủ HTTPS.

Smoke nay chờ DOMContentLoaded rồi assert URL trang chủ và đúng hero heading,
font/ảnh/footer/reflow vẫn kiểm đầy đủ. Nếu goto thất bại, xuất mã net::ERR_*
hoặc enum INTERRUPTED/TIMEOUT/UNKNOWN, không in message tùy ý/URL/secret.
Không retry hoặc bỏ qua lỗi; không nới TLS/auth/origin. Chờ CI đúng source mới
để xác định hoặc xác nhận hết lỗi. Chỉ Prompt3; giữ Atlas và dữ liệu lịch sử.

---

# Điểm tiếp tục — browser redirect smoke Prompt 3 — 2026-12-23

Đã tái hiện local anonymous/gio-hang200 + HTML meta redirect, không Location
và không nội dung giỏ. Next.js streaming redirect hoạt động qua browser;
APIRequestContext không thực thi meta. Smoke sau restart đã đổi sang browser,
giữ origin/path/next/reason/login heading/no cart body cùng readiness và các
nhóm kiểm cũ. Kiểm local, công bố rồi xác minh CI/Render đúng SHA. Giữ Atlas,
chỉ Prompt3; không nhận full release Passed trước CI source mới.

---

# Điểm tiếp tục — Docker HTTPS Prompt 3 — 2026-12-23

9c701f9 Live, CI51262509647 Passed165unit/285integration/180browser và QA
141Passed/9Blocked. Docker build Passed nhưng smoke cuối Failed, release
chưa đạt. Đã thêm diagnostic an toàn (mã lỗi/file-line/numeric allowlist),
giữ nguyên assertions/fail gate. Chạy CI source mới để lấy đúng lỗi rồi sửa;
không đọc kết quả runtime thành full release Passed, không mở prompt khác.

---

# Điểm tiếp tục — Customer403 và Guest401 Prompt 3 — 2026-12-23

e18c3be Live/ready/guard online đã kiểm. CI51260386291 Passed165unit/285integration,
cart17/checkout15/payment14/order12/fulfillment8/delivery8 và các suite trước;
disputes7Passed/1Failed vì buyer request đã login nhưng còn đòi401 thay403.
Đã sửa disputes/COD/completion: Customer403 + context cookies rỗng Guest401,
giữ các assertions khác. Kiểm local, công bố và xác minh CI/Render source mới;
các suite sau disputes chưa chạy, không mở prompt tiếp theo.

---

# Điểm tiếp tục — kiểm chứng TC-QA-053 Prompt 3 — 2026-12-23

b8a58fa Live, online thông báo mới/login/cart/logout đã kiểm. CI51257887866
attempt2 Passed165unit/285integration/foundation4/accounts32/stock8/inventory8;
cart16Passed/1Failed vì query operation còn source Guest trong TC-QA-053.
Đã sửa sang exact intent/account/source thật, GET200 trước expiry rồi giữ đủ
ba401 sau expiry; binding mới được review. Kiểm local, công bố và theo dõi
CI/Render đúng SHA mới. Các suite sau cart chưa chạy; không mở prompt khác.

---

# Điểm tiếp tục — bản chốt Prompt 3 — 2026-12-23

Fixture fix17ae492 đã Live; online registration/login return query và SKU/qty,
reload/logout/empty cart/390px/public information đã kiểm. Local check Passed.
Đã sửa thông báo giỏ/đơn còn hướng dẫn Guest; công bố cùng ghi nhận kiểm chứng.
Theo dõi CI/Render đúng commit chốt, xác minh nội dung online và chỉ nhận gate
Passed khi toàn bộ suite đã chạy. Không nhận source cũ là kiểm chứng source mới.
Chỉ Prompt3, giữ Atlas và bảo mật, không mở prompt tiếp theo.

CI51256390277 thực tế Failed:165unit/285integration/foundation4Passed,
accounts31Passed/1Failed ở login sau register detour. Helper đã bổ sung chờ
đúng form và response200; giữ assertions và timeout. Công bố bản sửa cùng UI
messages rồi kiểm lại toàn bộ CI; các suite sau accounts chưa chạy ở mốc này.

---

# Điểm tiếp tục — sửa CI Prompt 3 — 2026-12-23

`9cc3461` đã online đúng SHA nhưng application CI51229640389 Failed ở
foundation browser (165unit/285integration Passed; 1browser Passed/3Failed).
Bản sửa cấu hình fixture/session foundation và login ca trạng thái đang kiểm.
Commit/push bản sửa quan trọng, theo dõi CI mới, Render Live và kiểm online.
Không rewrite commit đã công bố, không seed/restore/reset Atlas, không mở prompt khác.

---

# Điểm tiếp tục — Prompt 3 — 2026-12-23

Đang hoàn tất riêng đăng nhập trước mua sắm và return target/selection.
33 page guards, API giỏ/checkout account-only; public homepage/preview/policies.
Local165unit/build Passed và browser anonymous redirect đã kiểm; discovery32
accounts. Cần chốt kiểm lint/typecheck/docs, công bố một commit, xác minh
CI đúng SHA, Render Live đúng SHA và online. [Chi tiết](docs/09-development/GATED_SHOPPING_GUIDE.md).
Giữ Atlas, source/log/data Guest cũ và mọi bảo vệ bảo mật. Không mở prompt khác.

Prompt 2 đã đóng83ecd47: CI51222808957/docs51222808978 success, Render
dep-dclijg5bedkc73a59vqg Live; kết quả Pending phía dưới là lịch sử.

---

# Điểm tiếp tục — Prompt 2 — 2026-12-23

Đã có fa7e109 trên GitHub/Render Live; kiểm online auth/duplicate/reload/logout
đạt. Phát hiện và sửa focus lỗi đầu form; local UI390/1440/unit/build đạt.
Người dùng đã cho phép thay riêng fa7e109 để giữ một commit Prompt 2; giữ
parent57cf9e7. CI đầu51221204988:140 unit/285 integration/26 trong27 accounts
browser Passed, lỗi duy nhất focus Họ tên; release Failed đúng như kiểm thực.
Công bố bản thay thế và kiểm CI/Render/website lại đúng SHA cuối, không dùng
kết quả cũ thay thế hoặc nhận các bài chưa chạy Passed.

Đang hoàn tất riêng Prompt 2: chính sách email/password đăng ký mới và
confirmation client/server, duplicate409, login legacy. Lint/typecheck/140unit
Passed; build/foundation OpenAPI/tài liệu Passed, discovery27 accounts khớp gate.
[Phạm vi và kiểm chứng](docs/09-development/AUTH_CREDENTIAL_POLICY.md).
Gom một commit mới, theo dõi Actions đúng SHA và Render Live, rồi kiểm online.
Tài liệu là snapshot trước công bố, không nhận CI hoặc deploy tương lai Passed.

Prompt 1 đã đóng ở57cf9e7: CI51215033513/docs51215033834 success, Render
dep-dclht7ou01pc73dviv50 Live. Những pending/failure bên dưới là lịch sử.
Giữ Atlas và giới hạn ingress hiện hành; không seed/restore/reset. Chưa mở
prompt shopping/redirect, trang chủ/chính sách/MoMo hoặc portfolio/CV/phỏng vấn.

---

# Điểm tiếp tục — Prompt 1 — 2026-12-23

Đã có source `512ab24` online và CI 94 unit / 285 integration / 171 browser
Passed. Release gate vẫn Failed vì đếm accounts 22 thay vì 23; đã sửa
expected count và metadata, giữ mọi kiểm lỗi/skipped/flaky. Người dùng đã
cho phép thay riêng commit mới này để giữ một commit công bố; cần kiểm
CI và Render đúng SHA thay thế. Các đoạn chờ công bố phía dưới là lịch sử
trước lần công bố đầu, không phải yêu cầu làm lại tính năng hoặc dữ liệu.

Đang hoàn tất Prompt 1 và bổ sung thống kê tài khoản theo yêu cầu mới.
Cấu hình origin đã sửa trên Render; UI online đã đăng ký/đăng nhập/reload/
logout/chặn trang riêng sau logout thành công ở deploy cấu hình b574f17.
[Chi tiết nguồn và giới hạn](docs/09-development/CUSTOMER_AUTH_GUIDE.md).

Cần công bố phần mã + kiểm thử + tài liệu đã gom, theo dõi CI đúng SHA và
Render deploy đúng commit, kiểm lại website. Trang quản trị thống kê mới
chưa được xác nhận online ở mốc tài liệu này. Không gọi local integration
Passed khi MongoDB/Docker chưa chạy. Giữ Atlas; không seed/restore/reset.

Giới hạn: HTTPS ingress dùng chung rate limit cần được xác minh/thay adapter
trước khi nhận đã hỗ trợ lượng lớn khách đồng thời. Không hiển thị mật khẩu
cho owner. Các prompt 2–7, portfolio tuyển dụng, CV/phỏng vấn và phase khác
chưa được giao triển khai trong đợt này.

---

# Điểm tiếp tục hiện hành — 2026-12-23

Đã thiết lập [quy tắc chung](AGENTS.md) cho các đợt cải tiến website. Ưu tiên
một commit cho mỗi prompt hoàn thành, gom mã/kiểm thử/tài liệu và sửa nhỏ;
push mốc hoàn thành, kiểm riêng local, CI đúng SHA và Render đúng phiên bản.

**Chờ người dùng giao prompt triển khai tiếp theo.** Prompt 1 sửa origin và
đăng nhập online đã bị dừng trước khi sửa file; lần này chỉ thực hiện nguyên
tắc chung. Chưa triển khai ràng buộc email/mật khẩu, chặn trang mua sắm,
trang chủ, chính sách hoặc QR MoMo. Portfolio tuyển dụng, CV và phỏng vấn
đang tạm hoãn. Không tự chuyển sang Phase 15/16/17.

Giữ Atlas, nhận diện, ảnh và các chức năng tốt; không seed/restore/reset hoặc
nới bảo mật. Giữ nhật ký và nguồn kỹ thuật. Các mục bên dưới là lịch sử,
không thay thế phạm vi người dùng vừa giao hoặc trạng thái CI/online mới.

---

# Điểm dừng sau Phase14

Phase14 GitHub Portfolio đã có [đầu ra](docs/14-github-portfolio/README.md), README song ngữ và checks tài liệu. **Dừng chờ người dùng yêu cầu tiếp**, không tự thực hiện Phase15/16/17 hoặc các thay đổi web.

Việc web chờ: giới hạn4featured và4Nam/Nữ; giữonesies/hero; nội dung khách hàng; policy đổi size30ngày đãduyệt; sửa liveAPP_ORIGIN (hiện origin thật bị403, origin tạm đi qua guard); MoMoQRcánhân cầnảnh, xác nhận chuyển khoản thủ công, không tích hợpPSPAPI/auto paid. Giữ dữ liệu Atlas; không reseed/restore. CI e8ce730 còn full failure tại Docker smoke; đọc evidenceguide, không dùng QA xanh che gate lỗi. Tiếp tục kiểm CI mới/Render khi làm đợt sau.

Prompt chính sauPhase14 làPhase15 xuất bộBAWordExcelPDF,Phase16CVinterview,Phase17finalaudit, đều chưa tự triển khai. Next DOC281/DEC158/CTRL065. Các mục phía dưới là lịch sử.

---

# Cập nhật triển khai hiện hành — 2026-12-22

Website đã được chủ tài khoản đưa lên Render tại https://modeva-demo.onrender.com, restore Atlas đã Passed. Áp dụng Blueprint từ `main` với `autoDeployTrigger: commit`, kiểm Settings → Auto-Deploy → On Commit và deploy ứng với commit mới. [Hướng dẫn](docs/13-deployment-handover/AUTODEPLOY.md). Tiếp tục live smoke đăng nhập/giỏ hàng/phân quyền và thu hồi tài khoản nhập dữ liệu tạm sau khi kiểm xong. Phase14 vẫn là bước nội dung tiếp theo; ghi chú chưa có tài khoản bên dưới là lịch sử.

# Điểm tiếp tục

Bước prompt tiếp theo: **Phase14 — GitHub Portfolio**. Phase13 engineering/handover đã chốt20deliverables, Docker/Compose/Render và real isolated recovery/HTTPS smoke; exact-source CI,150TC=141Passed/9Blocked và15SimulatedUAT=14Passed/1Blocked theo PROGRESS. Không full business/production approval.

**Online còn Blocked**: owner xác nhận chưa có Render/Atlas account/config. Không hỏi lại cùng câu, signup phí, làm static/D1 thay Mongo backend hoặc bịa URL. DEPLOYMENT_GUIDE ghi tài khoản/quyền kết nối repo, Atlas DB user/replica-set/TLS/egress access, runtime secrets và origin thật còn thiếu. Khi được cấp kết nối/quyền/cấu hình, hoàn tất deployment đúng source/image, smoke URL thật và cập nhật status/manifest/checker/evidence tương ứng; không coi local HTTPS là online.

Đọc MASTER_PROMPT Phase14, AGENTS, README song ngữ, PORTFOLIO_CASE_STUDY, docs/13-deployment-handover/README và REVIEW_PHASE13 trước chỉnh. Tổ chức portfolio/điểm vào/case-study theo nguồn→decision→consumer→test/evidence/limitations; giữ các ID/path/source canonical đang hoạt động, không bulk move gây broken links hoặc sửa trạng thái lịch sử. Không lấy số test/dòng code/dataset làm KPI/ROI thật; user UAT template chưa ký.

Active QA ở docs/13-deployment-handover/qa release phase13; verify:release tạo separate replica set và Docker sau fullQA, verify:release-evidence check hashes/source/runtime/recovery/image/screenshots/docs. Khi code/case thay phải chạy batch mới, không dùng receipt cũ hoặc force-rebind. TC134 là supporting quiesced DB drill, chưa offsite/scheduler/live-write/PITR/production DR;9scope blockers/load/trusted ingress/businessUAT và các issue ngoài catalogue giữ công khai. TC143 đã sửa dùng orders.revisions thật, không có collection orderRevisions.

Giữ .env.local/.credentials/.backups private; user dataset300đơn/fingerprint/checkpoints, hai web4700/4800; public logo/trắng-xanh/2hero/featured/NamNữ/onesie/footer; original prompt và Phase10/11/12/13 history. Chỉ cleanup exact owned disposable resources, không drop/reset/adopt demo hoặc docker prune/down -v. Commit mốc đủ nghĩa/tests/docs/evidence và push mốc xong, không rewrite/squash/reset/force. TXT ngoài repo là snapshots cũ, không tự ghi đè. Next DOC276/DEC157/CTRL064.
