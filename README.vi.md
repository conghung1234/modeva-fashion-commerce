# MODEVA — Fashion & Everyday

![MODEVA logo](designs/brand/logo-selected.png)

[English](README.md) · [Tiếng Việt](README.vi.md) · [Documentation hub](docs/14-github-portfolio/README.md) · [Live website](https://modeva-demo.onrender.com)

Thời trang, cảm hứng phối đồ và trải nghiệm mua sắm cùng MODEVA.

![MODEVA — trang chủ máy tính](docs/14-github-portfolio/screenshots/2026-12-29/home-desktop.jpg)

<a id="overview"></a>

## Tổng quan dự án

Dự án thương mại thời trang và vận hành cửa hàng, nối phân tích nghiệp vụ với ứng dụng Next.js/MongoDB hoạt động thực tế. Có thể tra từ yêu cầu đến quy tắc, API, giao dịch và kiểm thử. Đây là dự án cá nhân với nghiên cứu và dữ liệu giao dịch mô phỏng, không phải kinh nghiệm làm việc cho khách hàng doanh nghiệp.

<a id="live"></a>

## Website online

[Mở MODEVA](https://modeva-demo.onrender.com) — Next.js trên Render, dữ liệu MongoDB Atlas. Trang chính gồm chiến dịch Thu Đông, cảm hứng Nam/Nữ, phối đồ, bốn gợi ý theo lựa chọn, Lookbook và bốn thiết kế tuyển chọn. Bộ sưu tập vẫn giữ đủ 13 mẫu Lookbook. Hai khối nổi bật và bộ liền thân đã bỏ khỏi trang chính; sản phẩm vẫn còn trong Bộ sưu tập.

Kiểm tra phát hành dùng kết nối mới khi thử lại fixture phục hồi riêng; xem [hướng dẫn phục hồi](docs/13-deployment-handover/BACKUP_RECOVERY_GUIDE.md). Trang mua sắm yêu cầu đăng nhập và đưa khách trở lại trang vừa chọn. [Điều hướng và đăng nhập](docs/09-development/GATED_SHOPPING_GUIDE.md) · [Tài khoản](docs/09-development/CUSTOMER_AUTH_GUIDE.md) · [Quy tắc đăng ký](docs/09-development/AUTH_CREDENTIAL_POLICY.md).

Giữ công khai ảnh AI, giá tham khảo và thanh toán thử nghiệm; chưa mở bán hoặc thu tiền thật. Bảy trang [thông tin và chính sách](docs/09-development/STOREFRONT_INFORMATION_GUIDE.md) có hướng dẫn mua hàng, giao hàng, chọn/đổi size và bảo mật.

<a id="business-problem"></a>

Đăng ký mới kiểm email/mật khẩu theo quy tắc chủ website đã chốt, có xác nhận
và lỗi tiếng Việt tại trường; giữ khả năng đăng nhập tài khoản cũ. Xem
[contract hiện hành và giới hạn kiểm chứng](docs/09-development/AUTH_CREDENTIAL_POLICY.md).

## Bài toán nghiệp vụ

Tin nhắn và bảng tính thủ công dễ làm lệch biến thể sản phẩm, cam kết tồn, xử lý đơn và ghi nhận tiền. Bài toán là tránh cam kết mâu thuẫn và giải thích từng biến động hàng/tiền. Đây là [bài toán giả định có nguồn](docs/01-project-initiation/PROBLEM_STATEMENT.md), chưa phải tổn thất đo tại cửa hàng thật.

<a id="solution"></a>

## Giải pháp đề xuất

Catalogue theo SKU, checkout nguyên tử, công việc theo quyền và biến động kho/tiền có nguồn. Giao hàng, thu tiền, đối soát và hoàn tất đơn là những quyết định riêng; thiếu nguồn được giữ chưa xác định.

<a id="ba-role"></a>

## Vai trò phân tích nghiệp vụ

Vai trò BA trong dự án cá nhân: xác định phạm vi/stakeholder; mô hình AS-IS/TO-BE; viết BRD/SRS, rules, stories và acceptance criteria; nối thiết kế với test; phân tích thay đổi và ghi nhận thiếu sót. Có AI hỗ trợ viết tài liệu và triển khai. Không nhận đã phỏng vấn stakeholder độc lập hoặc được doanh nghiệp nghiệm thu.

<a id="scope"></a>

## Phạm vi dự án

Sáu vai trò; catalogue/tài khoản, kho/kiểm kê, giỏ/báo giá/checkout, xử lý đơn, phản ánh giao hàng, COD, hủy, trả/hoàn và mười định nghĩa báo cáo có nguồn. Thiết kế có112 API; triển khai99 cặp route-method nghiệp vụ và2health endpoint. Đổi hàng trực tiếp, kiểm duyệt đánh giá, POS và các thiếu sót được [ghi rõ](docs/13-deployment-handover/KNOWN_ISSUES.md).

<a id="approach"></a>

## Cách tiếp cận BA

Thu thập mô phỏng → nối vấn đề/mục tiêu → MoSCoW/MVP → luồng thay thế và bảng quyết định → hợp đồng dữ liệu/API/quyền → triển khai và kiểm thử phản ví dụ. [Ví dụ xuyên suốt](docs/14-github-portfolio/CASE_STUDY.md).

<a id="sdlc"></a>

## Quy trình SDLC

Khởi tạo → thu thập → phân tích quy trình → yêu cầu/rules → thiết kế hệ thống/UI → review gate → phát triển từng phần → dữ liệu demo → QA → quản lý thay đổi → triển khai/bàn giao → trình bày repository. [Kế hoạch](PROJECT_PLAN.md) · [tiến độ](PROGRESS.md).

<a id="stakeholders"></a>

## Các bên liên quan

Customer/Guest chọn và mua; Sales xử lý đơn được giao; Warehouse kiểm soát hàng thực; Store Manager phê duyệt có điều kiện và xem báo cáo; Admin quản trị kỹ thuật. Xem [phân tích stakeholder](docs/01-project-initiation/STAKEHOLDER_ANALYSIS.md) và [ma trận quyền](docs/04-requirements-specification/ROLE_PERMISSION_MATRIX.md).

<a id="requirements"></a>

## Yêu cầu nghiệp vụ chính

Định danh size/màu theo SKU; kiểm tồn khả dụng Q−R trước cam kết; giữ snapshot giá/địa chỉ đã chốt; tách vai trò/mục đích/phân công; đối soát COD gross/phí/net; truy nguyên báo cáo theo nguồn và mốc chốt. [BRD](docs/04-requirements-specification/BRD.md) · [SRS](docs/04-requirements-specification/SRS.md).

<a id="as-is-to-be"></a>

## Xem AS-IS & TO-BE

AS-IS: nhân viên tổng hợp lựa chọn của khách thủ công. TO-BE: khách lưu giỏ và xem báo giá trước checkout nguyên tử. Báo giá chưa giữ hàng. [Phân tích quy trình](docs/03-business-process-analysis/processes/PROC-003.md).

<a id="bpmn"></a>

## Xem BPMN

[BPMN AS-IS chỉnh sửa được](diagrams/bpmn/PROC-003/as-is.bpmn) · [BPMN TO-BE chỉnh sửa được](diagrams/bpmn/PROC-003/to-be.bpmn) · [danh mục quy trình](docs/03-business-process-analysis/PROCESS_REGISTER.md).

<details><summary>AS-IS / TO-BE</summary>


![AS-IS process](diagrams/bpmn/PROC-003/as-is.svg)

![TO-BE process](diagrams/bpmn/PROC-003/to-be.svg)


</details>

<a id="use-cases"></a>

## Sơ đồ Use Case

[UML chỉnh sửa được](diagrams/uml/use-cases.puml) · [đặc tả use case](docs/04-requirements-specification/use-cases.json).

<details><summary>Use cases</summary>


![Use case design](diagrams/uml/use-cases.svg)


</details>

<a id="erd"></a>

## Xem ERD

ERD là góc nhìn khái niệm; MongoDB dùng [model chuẩn24collections](docs/06-system-design/mongo-data-model.json), không phải foreign key SQL. [Sơ đồ chỉnh sửa được](diagrams/erd/database-overview.mmd).

<details><summary>Data model</summary>


![Database design](diagrams/erd/database-overview.svg)


</details>

<a id="ui-ux"></a>

## Xem UI/UX

Nền ngà ấm, chữ đen, ảnh thời trang và font Be Vietnam Pro/Lora hỗ trợ tiếng Việt. Logo trong suốt, hiệu ứng tương tác, ảnh người mẫu Nữ và khung ảnh sản phẩm đồng đều trên điện thoại/máy tính. Cửa hàng có nút trang trước/tiếp theo; màu trang phục giữ nguyên. [Phạm vi giao diện](docs/09-development/STOREFRONT_PRESENTATION_GUIDE.md) · [Trang phục trong ảnh](docs/09-development/EDITORIAL_CATALOGUE.md) · [Ảnh theo màu](docs/09-development/PRODUCT_COLOR_MEDIA.md).

[Wireframes](designs/wireframes/customer-purchase/README.md) · [Nguồn prototype](designs/prototypes/README.md) · [Tham chiếu thiết kế lịch sử](designs/brand/interface-selected.png).

<a id="website-screenshots"></a>

## Ảnh website

Ảnh chụp trực tiếp website công khai ngày 29/12/2026, giao diện source `89b1735`. Ảnh máy tính ở đầu README; bên dưới là điện thoại và Lookbook. [Nguồn, kích thước và mã kiểm tra ảnh](docs/14-github-portfolio/screenshots/2026-12-29/capture.json). Ảnh giao diện không thay thế nghiệm thu mua sắm; sản phẩm/giá vẫn theo phạm vi thử nghiệm.

<details><summary>Điện thoại · 390px</summary>

![Trang chủ điện thoại](docs/14-github-portfolio/screenshots/2026-12-29/home-mobile.jpg)

</details>

<details open><summary>Lookbook · 1440px</summary>

![Lookbook trên website hiện tại](docs/14-github-portfolio/screenshots/2026-12-29/home-lookbook.jpg)

</details>

[Ảnh container lịch sử](docs/09-development/evidence/phase13/container-home-1440.png) được giữ riêng, không dùng làm ảnh giao diện hiện tại.

<a id="dashboard"></a>

## Ảnh báo cáo vận hành

Báo cáo Manager chạy thực trên300đơn mô phỏng, có truy nguyên nguồn. Đây là kết quả fixture, không phải doanh thu kinh doanh hoặc pilot thực.

<details><summary>Manager report / Báo cáo</summary>


![Manager report runtime](docs/09-development/evidence/phase13/demo/report-1440.png)


</details>

<a id="features"></a>

## Chức năng tiêu biểu

Giữ tồn và tạo đơn nguyên tử; phục hồi lần gửi mất phản hồi; đơn/phản ánh/COD/hoàn tiền theo nguồn; chọn địa chỉ sở hữu cho từng lần mua; báo cáo công khai phần thiếu coverage. [Hợp đồng triển khai](docs/09-development/IMPLEMENTATION_CONTRACT.md).

<a id="stack"></a>

## Công nghệ

Next.js App Router, React, TypeScript, MongoDB replica set/native driver, Argon2, iron-session, Vitest, Playwright, Docker, GitHub Actions, Render và Atlas. Phiên bản ghim tại [package.json](package.json) và [lockfile](pnpm-lock.yaml).

<a id="documentation"></a>

## Mục lục tài liệu

Mở trực tiếp tài liệu; [bản đồ repository](docs/14-github-portfolio/REPOSITORY_MAP.md) giải thích cấu trúc đang dùng.

[BRD](docs/04-requirements-specification/BRD.md) | [SRS](docs/04-requirements-specification/SRS.md) | [BPMN](docs/03-business-process-analysis/PROCESS_REGISTER.md) | [Use Cases](docs/04-requirements-specification/use-cases.json) | [User Stories](docs/04-requirements-specification/web-core-stories.json) | [Business Rules](docs/04-requirements-specification/BUSINESS_RULES_CATALOGUE.md) | [RTM](docs/04-requirements-specification/RTM.md) | [Wireframes](designs/wireframes/customer-purchase/README.md) | [ERD](diagrams/erd/README.md) | [Test Cases](docs/13-deployment-handover/TEST_CASES.md) | [UAT](docs/13-deployment-handover/UAT_PLAN.md) | [Change Requests](docs/12-change-management/CHANGE_REQUESTS.md)


[Website demo](https://modeva-demo.onrender.com) · [Evidence guide](docs/14-github-portfolio/EVIDENCE_GUIDE.md) · [Asset credits](ASSET_CREDITS.md)

<a id="testing"></a>

## Tóm tắt kiểm thử

Source giao diện `89b1735`: **189 unit / 306 integration / 193 browser**, sáu nhóm kiểm tra container; QA hard gate Passed, 141 ca Passed và chín ca nghiệp vụ Blocked. [CI đúng source](https://github.com/conghung1234/modeva-fashion-commerce/actions/runs/52434347420). Đây là bằng chứng cho source đó, không phải nghiệm thu kinh doanh. [CI hiện hành](https://github.com/conghung1234/modeva-fashion-commerce/actions) kiểm tra bản cập nhật tài liệu riêng.

<a id="installation"></a>

## Hướng dẫn cài đặt

Dùng Node/pnpm đã ghim và Docker Desktop. Làm theo [cài đặt](docs/13-deployment-handover/INSTALLATION_GUIDE.md) và [môi trường](docs/13-deployment-handover/ENVIRONMENT_SETUP_GUIDE.md). Chạy `pnpm install --frozen-lockfile`; giữ secrets trong file riêng được Git bỏ qua. Không seed/reset database Atlas đang có dữ liệu.

<a id="demo"></a>

## Hướng dẫn demo

Mở trang chủ, chọn Bộ sưu tập và đăng ký/đăng nhập để khám phá sản phẩm. Không dùng tiền thật. Môi trường local mới thuộc quyền sở hữu dùng [hướng dẫn catalogue](docs/10-demo-data/SHOWCASE_GUIDE.md) hoặc [bộ dữ liệu giao dịch lịch sử](docs/10-demo-data/TRANSACTION_DATA_SPEC.md); tài khoản sinh riêng, không công khai mật khẩu. [Hướng dẫn khách](docs/13-deployment-handover/USER_MANUAL_CUSTOMER.md).

<a id="lessons"></a>

## Bài học

Trạng thái hiển thị không chứng minh tác động kinh tế. Tiền chưa rõ phải giữ chưa rõ; test cần dữ liệu có ý nghĩa thay query rỗng; bằng chứng kỹ thuật phải gắn đúng source commit. [Bài học](docs/13-deployment-handover/LESSONS_LEARNED.md).

<a id="roadmap"></a>

## Hướng phát triển

Ưu tiên trải nghiệm khách hàng theo yêu cầu chủ website. Trang chủ, tài khoản, chính sách, QR và đối soát MoMo thủ công đã có [hướng dẫn phạm vi](docs/09-development/MOMO_CONFIRMATION_GUIDE.md). Xuất tài liệu, CV/phỏng vấn tiếp tục tạm hoãn; đổi hàng trực tiếp, load và khôi phục offsite vẫn là các mục còn mở. [Bước tiếp](NEXT_STEPS.md).

<a id="ai"></a>

## Công khai hỗ trợ AI

Chủ dự án quyết định hướng nghiệp vụ và nhận diện; AI hỗ trợ bản thảo phân tích, sơ đồ, code và kiểm chứng. Bằng chứng lấy từ file, lệnh thực thi và CI; không phải nghiệm thu doanh nghiệp độc lập. Phỏng vấn/dữ liệu mô phỏng và ảnh thời trang AI được ghi nguồn. Không tạo số tăng trưởng kinh doanh hoặc kinh nghiệm doanh nghiệp giả.
