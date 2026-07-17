# KSGov — dữ liệu thủ tục khai sinh cho AI

Repository này chứa bộ dữ liệu đã trích xuất và chuẩn hóa từ Cổng Dịch vụ công Quốc gia để phục vụ bài toán **AI-guided public service procedures** trong AI Innovation Challenge.

Mục tiêu của bộ dữ liệu là giúp hệ thống AI:

- hỏi người dân các câu làm rõ để chọn đúng thủ tục;
- hướng dẫn giấy tờ, biểu mẫu, cơ quan và cách nộp;
- kiểm tra trước khi nộp hồ sơ;
- phát hiện trường bỏ trống, sai định dạng và dữ liệu không nhất quán;
- luôn dẫn lại nguồn chính thức để người dùng kiểm chứng.

## Phạm vi dữ liệu

- Từ khóa nguồn: `khai sinh`.
- Số kết quả: **16/16 thủ tục**.
- Thời điểm trích xuất: **17/07/2026**.
- Nguồn tìm kiếm: [Cổng Dịch vụ công Quốc gia](https://dichvucong.gov.vn/dvc-ket-qua-thu-tuc?keyword=khai+sinh).
- Tổng cộng 326 dòng thành phần hồ sơ và 32 tham chiếu biểu mẫu.
- Mỗi thủ tục có 7 quy tắc tiền kiểm đề xuất.

Hai biểu mẫu có tệp đính kèm trực tiếp trong dữ liệu nguồn đã được tải vào thư mục `attachments/`. Những biểu mẫu còn lại chỉ được Cổng DVCQG nêu tên hoặc cung cấp dưới dạng biểu mẫu tương tác, không có attachment để tải tại thời điểm trích xuất.

## Cấu trúc repository

| Tệp/thư mục | Mục đích |
|---|---|
| `birth_procedures_raw.json` | Phản hồi chi tiết gần nguyên bản từ API DVCQG, dùng để truy vết và tái kiểm chứng. |
| `birth_procedures_normalized.json` | Dữ liệu 16 thủ tục đã chuẩn hóa, phù hợp để nạp vào RAG, API hoặc vector database. |
| `birth_procedures_report.md` | Báo cáo dễ đọc cho con người: giấy tờ, biểu mẫu, nơi nộp, link nguồn và lỗi cần tiền kiểm. |
| `birth_procedures_summary.csv` | Bảng tổng hợp một dòng cho mỗi thủ tục, có thể mở bằng Excel. |
| `khai-sinh.json` | Bản knowledge-base chuyên sâu cho thủ tục đăng ký khai sinh thông thường mã `1.001193`. |
| `attachments/` | Các biểu mẫu gốc tải được từ API DVCQG. |
| `extract_birth_procedures.ps1` | Script gọi API công khai và trích xuất lại 16 thủ tục. |
| `download_attachments.ps1` | Script tải lại các attachment được nguồn cung cấp. |
| `build_dataset.mjs` | Script tạo JSON chuẩn hóa, Markdown và CSV từ dữ liệu thô. |

## `khai-sinh.json` dùng để làm gì?

Đây là bản ghi curated cho luồng demo quan trọng nhất: **đăng ký khai sinh lần đầu, mã thủ tục `1.001193`**.

Ngoài thông tin nguồn, hồ sơ và nơi nộp, file này có thêm:

- câu hỏi phân loại trường hợp;
- các bước hướng dẫn có ví dụ;
- schema trường đầu vào;
- quy tắc validation;
- lỗi thường gặp và gợi ý sửa;
- hội thoại mẫu;
- metadata phân biệt dữ liệu chính thức với nội dung do nhóm thiết kế cho AI.

File này không bao phủ đăng ký lại, yếu tố nước ngoài, khai sinh lưu động hay liên thông BHYT/thường trú. Với các trường hợp đó, hệ thống phải chuyển sang bản ghi tương ứng trong `birth_procedures_normalized.json`.

## Kiến trúc sử dụng khuyến nghị

```text
Người dân
   │
   ▼
Chatbot / Widget trên cổng dịch vụ công
   │
   ├── Bộ phân loại ý định và hỏi làm rõ
   │
   ├── RAG từ birth_procedures_normalized.json
   │
   ├── Rule engine từ validation_rules
   │
   └── LLM tạo hướng dẫn dễ hiểu + link nguồn
```

Nên dùng dữ liệu thủ tục làm nguồn cho **RAG**, không fine-tune mô hình để ghi nhớ quy định. Quy định và thủ tục có thể thay đổi; RAG cho phép cập nhật dữ liệu mà không cần huấn luyện lại mô hình.

Các kiểm tra xác định như CCCD có đúng 12 chữ số, ngày tháng hợp lệ, trường bắt buộc hoặc xung đột giữa hai tài liệu nên chạy bằng code/rule engine. LLM phù hợp hơn với việc hỏi làm rõ, giải thích và đề xuất cách sửa bằng ngôn ngữ tự nhiên.

## Cách tái tạo dữ liệu

Yêu cầu:

- Windows PowerShell;
- Node.js;
- kết nối đến `https://dichvucong.gov.vn`.

Chạy lần lượt:

```powershell
.\extract_birth_procedures.ps1
.\download_attachments.ps1
node .\build_dataset.mjs
```

Sau khi chạy, cần kiểm tra diff vì cấu trúc API, quy định, thẩm quyền và biểu mẫu có thể đã thay đổi.

## Nguyên tắc dữ liệu và độ tin cậy

- Mọi thủ tục đều giữ `source_url` để truy cập trang chi tiết chính thức.
- Nội dung giấy tờ trong dataset được giữ theo dữ liệu API tại thời điểm trích xuất.
- Trường `required=false` trong API không đủ để kết luận giấy tờ không bắt buộc; phải đọc nội dung và điều kiện của từng dòng hồ sơ.
- `common_error_checks`, `validation_rules`, câu hỏi làm rõ và hội thoại mẫu là nội dung nhóm đề xuất cho AI, **không phải thống kê lỗi chính thức** của cơ quan nhà nước.
- Khi triển khai thật, phải kiểm tra lại nguồn nếu dữ liệu đã cũ hoặc người dùng chọn địa phương có quy định phí, địa chỉ tiếp nhận hay quy trình riêng.
- Không đưa hồ sơ thật, CCCD, giấy khai sinh hoặc dữ liệu cá nhân của công dân vào repository này.

## Gợi ý chia việc cho nhóm

- **Data/RAG:** chunk dữ liệu theo `procedure_code`, giữ metadata nguồn và ngày cập nhật.
- **Backend:** xây API tra cứu thủ tục, rule engine và audit log.
- **AI:** thiết kế prompt hỏi làm rõ, trích xuất trường từ tài liệu và giải thích lỗi.
- **Frontend:** xây widget/chatbot, checklist hồ sơ và màn hình tiền kiểm.
- **QA/Legal:** đối chiếu câu trả lời với link nguồn và kiểm thử các trường hợp ngoại lệ.

## Trạng thái

Đây là dataset phục vụ prototype/cuộc thi, chưa phải hệ thống tư vấn pháp lý chính thức. Trước pilot thực tế cần có quy trình cập nhật nguồn, phê duyệt nội dung và kiểm thử với cán bộ nghiệp vụ.
