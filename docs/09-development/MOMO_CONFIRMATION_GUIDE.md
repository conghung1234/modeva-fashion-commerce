# Xác nhận khoản nhận MoMo thủ công

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-SPEC-289 |
| Ngày | 2026-12-27 |
| Quyết định | DEC-164 / MOMO-MANUAL-1 |
| Phạm vi | Chủ cửa hàng yêu cầu hoàn thiện đối soát, chỉ định riêng một tài khoản qua kênh riêng |

## Nguồn và giới hạn

MOMO-REPORT-1 vẫn là thông báo của khách, không chứng minh cửa hàng nhận tiền.
Extension này thêm hồ sơ đối soát và chứng từ sao kê do người được chủ cửa hàng
chỉ định trực tiếp kiểm tra. Không có kết nối MoMo API hoặc kiểm chứng tính xác
thực của ngân hàng bằng phần mềm. Người đối soát phải đọc sao kê do cửa hàng kiểm
soát và chịu trách nhiệm về nội dung nhập. Không dùng ảnh khách gửi, mock capture
hay dòng chữ “đã chuyển” làm chứng từ nhận tiền.

Đơn và ledger cũ vẫn là dữ liệu mô phỏng. `sandbox` và `live` có namespace quyền,
hồ sơ, chứng từ, command riêng; không trộn nguồn. Live cần thêm chứng từ thương
mại độc lập ít nhất30 ký tự, gắn với mã đơn/số tiền/nội dung đang đối chiếu. Đây
là lời xác nhận của người phụ trách, không tự biến checkout mô phỏng thành hợp
đồng kinh doanh thật. Chưa mở vận hành kinh doanh thật hoặc thay nhãn dữ liệu cũ.

Xác nhận chỉ ghi nhận khoản nhận trong sổ MoMo riêng. Không sửa `orders`,
`payments`, `moneyEvents`, kho, doanh thu, hoàn tiền, Completed hoặc số dư mock.
Luồng xử lý đơn cũ tiếp tục giữ chờ đối soát. Không tự hoàn/hủy đơn có hồ sơ MoMo;
guard hủy coi tiền là unknown, không coi thiếu posting cũ là chưa thu tiền.
Kết quả khách đọc có nhãn sandbox rõ ràng; live ghi rõ đối soát thủ công.

## Quyền tài chính

Chủ cửa hàng đã chỉ định email qua hội thoại riêng. Email không được đưa vào mã
công khai, không tạo mật khẩu hay sửa tài khoản thay cho chủ tài khoản. Lệnh cấp
quyền phải đọc đúng user hiện có, active/có credential; live bắt buộc xác nhận
`expectedUserId` và `expected` user.version. Quyền gắn `_id`, loginKey, personKey,
identityEvidenceRef và authVersion tại thời điểm cấp; identity/epoch thay đổi,
khóa tài khoản, hết hạn hay thu hồi đều chặn quyền hiện hành trước đọc/replay.

Đây là purpose tài chính hẹp, độc lập role chính. Customer/Admin được chỉ định
có thể đối soát trong phạm vi được cấp, nhưng không vì thế có quyền đọc địa chỉ,
quản lý nhân viên, kho, COD, hoàn tiền hoặc xử lý đơn. Admin/Manager mặc định
không có quyền MoMo. `scope=assigned` kiểm lại orders.assignedTo trước mỗi lần
đọc/ghi/replay; `store` là toàn bộ hồ sơ MoMo cửa hàng được chủ chỉ định.

`/tai-khoan` hiện nút Đối soát MoMo chỉ khi quyền hiện hành hợp lệ. Trang
`/van-hanh/momo` liệt kê tối đa100 thông báo gần nhất; trang chi tiết
`/van-hanh/momo/{orderId}` chỉ cung cấp mã/version đơn và hồ sơ tài chính.
Phân trang cũ hơn100 thông báo chưa có. Không tự mở quyền operations chung.

## Thao tác và dữ liệu

[OpenAPI extension](../06-system-design/api/momo-manual.openapi.yaml) định nghĩa
GET/POST `/ops/orders/{orderId}/momo-review`; không đổi112 API baseline.
[Mongo extension model](../06-system-design/momo-ledger-model.json) là nguồn
validator/indexes cho collection tùy chọn `momoLedger`;24 collection/368 field
và migration0001 gốc giữ nguyên. Payload JSON có schema strict theo kind ở
`database/momo-manual.ts` và `database/momo-ledger-view.ts`.

| Kind / thao tác | Nội dung và kiểm tra |
|---|---|
| schema | Receipt checksum validator/indexes MOMO-MANUAL-1; drift thì fail, không collMod/adopt |
| authority | userId/identityHash/authVersion/expiresAt/authorizationRef/scope/revoked; version thu hồi; không kế thừa quyền COD |
| prepare / case | Pending, report hợp lệ, due>0, consent; không capture/cancel; chụp revision, orderVersion audit, consentRef, amount, memo, orderCode, claimId, merchantOrderEvidence, walletHash; status pending |
| receipt | caseId/transactionRef/statementRef/amountVnd/memo/receivedAt/evidenceText/attested/walletHash; exact amount/memo; timestamp từ thời điểm tạo đơn đến hiện tại |
| confirm | Chứng từ đã lưu đúng case/order/mode/wallet; revision/due/consent/Pending hiện hành không đổi, không capture/cancel; case sang confirmed, ghi receiptId/confirmedBy/reason |
| request_information | Case sang needs_information, reason8..500 hiển thị khách; không ghi chứng từ riêng tư vào reason |
| command | Digest input strict, action và original result; actorId/recordedAt outer cùng transaction; không sửa/xóa lịch sử command |

Tiền là chuỗi số nguyên VND dương tối đa12 chữ số. Không nhận số tiền/state/
mode/actor/paid tùy ý trong confirm. Unique key giữ một case/order/mode, một
transactionRef viết hoa/wallet/mode; unique sourceHash chặn cùng excerpt và
unique mode+orderId chặn nhiều receipt cùng case. QR gốc/hash giữ nguyên; đổi
ví/ảnh sau này cần rà lại danh tính ví và lịch sử chống trùng, không thay ảnh
rồi dùng nó làm bằng chứng ví mới. Một receipt sai không được xóa/thay bằng
receipt khác; phải dừng và xử lý điều chỉnh có quy trình riêng. Chưa hỗ trợ
gộp nhiều chuyển khoản, thu thiếu/thừa hay đảo xác nhận; dùng yêu cầu bổ sung,
không ép paid. Confirmed không sửa tiếp.

Outer document chỉ có `_id`, schemaVersion Int32=1, kind/mode/key, version Long,
orderId/actorId nullable, recordedAt Date, sourceHash nullable, payload string.
Private statement/transaction/excerpt/merchant attestation/identity không ra
OwnOrder hoặc MomoPanel. Public `manualMomo`/`review` chỉ có id/version/mode/
status/amountVnd/orderCode/receiptConfirmed/reason công khai khi cần bổ sung.

## Giao dịch và mất phản hồi

Snapshot/majority transaction và storeConfig fence tuần tự hóa với thao tác đơn
cũ. Source/case và command audit cùng commit; lỗi audit rollback cả xác nhận.
Current authorization trước replay; cùng key khác input409. If-Match order cho
prepare, case cho bước sau; đổi phân công/metadata không làm sai commercial
snapshot nhưng assignment hiện hành vẫn bắt buộc. Hai confirm chỉ một thắng.

Browser binding gồm identity/authVersion/mode. POST bắt header
`X-Modeva-Momo-Mode` khớp mode server; không dùng header để chọn mode hoặc cấp
quyền. Trang cũ sau đổi env không được gửi ý định sandbox sang live.
Browser lưu key/version/context binding và SHA256 input trong sessionStorage
trước dispatch, không lưu sao kê. Mất ACK/reload giữ key; GET `?intent=...` đọc
original result rồi tải panel mới.403/404/409/503 không chứng minh chưa commit;
không xóa hint hoặc tạo xác nhận mới. Nếu request chưa đến server, nhập lại đúng
nội dung cho cùng fingerprint; không tự khôi phục nội dung sao kê vào storage.
400/412/422/428 no-effect cho phép đọc lại và sửa. Không tự chuyển tiền lần nữa.

## Cài đặt, cấp và thu hồi

Local: `pnpm momo:maintenance install`; designate/revoke nhận JSON riêng trong
`.credentials/`, không symlink, tối đa8192 byte. Chỉ install tạo collection mới,
không chạy seed/migrate core/reset/restore Atlas. Existing ledger phải đúng
validator/index/checksum; khởi tạo bị gián đoạn phải xử lý drift có review riêng.

Docker đóng gói graph JS maintenance bằng TypeScript compiler; zod/jsonc-parser
được copy riêng vì Next đã bundle chúng vào server chunks. MongoDB/argon2 dùng
external package đã có trong standalone. Build kiểm import trong
runtime image. Bình thường startup không ghi setup. Env riêng
`MODEVA_MOMO_SETUP_INSTRUCTION` chỉ dùng một lần: inspect chọn email và log
found/userId/version/authVersion/active/credentialPresent, không mật khẩu/token;
designate cần expected ID/version, mode, scope, owner authorizationRef, expiresAt.
Đặt `MODEVA_MOMO_MODE` trùng mode cấp. Setup lỗi thì deploy fail đóng; cấp lại
đúng instruction là idempotent, khác authority không ghi đè. Xóa nội dung biến
instruction sau kích hoạt, deploy lại cùng SHA. Giữ mọi biến Render khác.
Quyền tối đa366ngày; dùng CLI revoke với authority ID và version để thu hồi.

Backup manifest cũ24 collection vẫn tương thích. Khi ledger có mặt, fingerprint/
mongodump/restore gồm25 collection và momoLedgerChecksum; archive có thông tin
tài chính riêng tư, giữ trong `.backups/` và kiểm target recovery rỗng. Chỉ test
restore vào namespace owned; không restore hay backup giả định quiesced lên Atlas.

## Kiểm chứng

Unit kiểm strict source/attestation/mode; integration kiểm nguồn sai/trùng,
scope/revocation/assignment, rollback, race, ACK và tách live/sandbox; backup test
kiểm round trip25 collection bằng Database Tools. Browser có3 ca mới về form
tài chính/keyboard/mobile390/desktop1440, lost-ACK reload, HTTP và narrow role.
Tất cả sao kê trong test là SIM-TEST-ONLY, không dùng giao dịch tiền thật.

Local lint/type/unit/build được ghi riêng. Docker local chưa có daemon nên
Mongo/browser/backup/HTTPS container phải chạy owned CI. Số ca dự kiến không
phải kết quả Passed; xem CI đúng commit và receipt xác minh triển khai riêng.
[Self-review](../project-control/REVIEW_MOMO_CONFIRMATION.md) không thay UAT,
business acceptance hay kiểm toán tài chính.9 blocker rộng hơn trong bàn giao
Prompt7 vẫn giữ, ngoài phạm vi ưu tiên này.
