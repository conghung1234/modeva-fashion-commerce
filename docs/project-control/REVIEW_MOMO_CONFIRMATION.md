# Review xác nhận khoản nhận MoMo

| Thuộc tính | Giá trị |
|---|---|
| Document ID | DOC-REVIEW-072 |
| Ngày | 2026-12-27 |
| Nguồn yêu cầu | Chủ cửa hàng ưu tiên hoàn thiện đối soát, chỉ định email riêng, kiểm thử/push/Render |
| Phạm vi | DEC-164 / MOMO-MANUAL-1; self-review, không phải independent QA/UAT |

Đọc AGENTS, implementation contract, permission matrix và assertions thực tế,
không chỉ tên ca. Bằng chứng source mới phải từ CI đúng commit; số ca hoặc kết
quả cũ không chứng minh phiên bản này Passed.

| Finding / counterexample | Consumer và assertions | Disposition |
|---|---|---|
| Admin đọc tài khoản rồi tự xác nhận tiền | financeActor, dedicated finance pages; unit strict authority; integration role negatives và browser financial HTTP | Chỉ authority chủ chỉ định, identity/authVersion/expiry-bound; không kế thừa COD/Admin/Manager |
| Chủ chọn Customer thì phải nâng thành Manager mới dùng được | browser narrow financial designation + account link + dedicated page; revoke sau SSR chặn POST, giữ hint, no case | Purpose tài chính riêng, DTO không contact/address; không cấp quyền operations chung |
| Khách báo đã chuyển hoặc mock operation ID bị coi receipt | integration fake IDs, wrong memo/amount/time và paid:true; customer legacy receiptConfirmed vẫnfalse/needs_review | Receipt riêng cùng case/order/mode/wallet, human attestation; live merchant evidence bắt buộc; không có API xác thực ngân hàng |
| Hai đơn dùng lại một giao dịch hoặc cùng case nhập hai chứng từ | integration unique transaction/source/candidate; browser second receipt409 + count1 | DB unique indexes, rollback khi duplicate; không xóa/sửa receipt để né trùng |
| Mất ACK nhưng bấm lại tạo xác nhận mới | integration lostCommitAcknowledgement/replay/different-input; browser route.fetch commit rồi abort/reload/GET intent + audit count1 | Hint có fingerprint/key/version/context, không lưu bank excerpt; current auth trước recovery |
| Thu hồi/phân công lại rồi replay vẫn đọc được nguồn cũ | integration assigned reviewer ghi trước reassignment rồi read/replay404; manager revoke trước replay403; browser revoke sau SSR | Current scope trước command lookup; giữ uncertainty ở browser, không coi403 là no-effect |
| Tăng version do phân công làm khóa hồ sơ thương mại không đổi | Integration assigned test tăng core version nhưng vẫn ghi khi được giao; stale consent test409 | Case giữ orderVersion audit, guard revision/consent/due/state hiện hành; case If-Match độc lập |
| Audit lỗi nhưng confirmed còn lưu | integration fault insertOne trên ledger sau case update, before/after exact documents | Case update và immutable command audit trong một transaction; fence cùng core writes |
| Chuyển env mode khi browser còn mở làm gửi lại ý định sandbox sang live | Browser binding thêm mode; POST bắt X-Modeva-Momo-Mode khớp server; browser API sai context409 trước case write | Header chỉ là precondition, không được dùng để chọn mode/cấp quyền; giữ key khi context đổi |
| Live dùng nguồn sandbox hoặc ghi khoản nhận vào SIM core | Integration cross-mode receipt denial; exact unchanged order, moneyEvents0, safe OwnOrder | Separate namespaces; ghi live chỉ sổ MoMo riêng; không tự hoàn tất/refund/post mock |
| Hủy đọc core moneyEvents0 rồi coi chưa thu | cancellationMoney/hasManualMomo và guard new mock capture | Mọi case giữ tiền unknown, không tự hủy/thu mới; legacy report cũng tiếp tục chặn |
| OwnOrder thường bị thêm manualMomo:null làm thay allowlist API cũ | CI52118041842 checkout exact-keys assertion fail sau181unit/298integration Passed; payment browser chưa chạy | Chỉ thêm optional manualMomo khi thật sự có case; giữ assertions allowlist cũ, không nới test hoặc đổi bindings để che lỗi |
| Backup bỏ mất sổ mới | Fourth backup integration dùng Database Tools25 collection round trip fingerprint/checksum;24 baseline vẫn chạy | Optional versioned extension trong manifest, fail drift; không restore Atlas |
| Runtime standalone thiếu package đã được Next bundle | Render build của7914686 dừng ở import check: zod không còn trong root node_modules; inventory graph còn jsonc-parser | Đóng gói riêng hai package JS không có runtime dependency vào .maintenance/node_modules; giữ import check, không bỏ guard để deploy qua |
| Docker thiếu TS runner hoặc file config | Runtime JS dependency graph/import check trong Dockerfile; isolated HTTPS smoke CI | Build bằng TypeScript compiler trực tiếp, only referenced JSON, không mang tsx/dev tool vào runtime |

Chưa có điều chỉnh receipt đã nhập sai, partial/multiple/overpayment, đảo xác
nhận, tiền hoàn hoặc nối vào fulfillment thương mại thật. Không mở những quyền
này bằng reason text hay gỡ guard.9 blocker khác của Prompt7 vẫn giữ. Mã đã
thêm kiểm thử để quan sát các bất biến trên; runtime receipts và activation
được ghi riêng sau kiểm tra, không ghi kết quả dự kiến thành Passed.
