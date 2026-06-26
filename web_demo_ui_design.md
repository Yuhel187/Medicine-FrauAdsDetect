# Thiết Kế Kịch Bản Demo Hệ Thống (Backend + Frontend)

Để buổi báo cáo đồ án thuyết phục tuyệt đối, hệ thống cần được mô tả theo mô hình **Client - Server (Frontend - Backend)**. Giảng viên không chỉ thấy giao diện đẹp, mà còn hiểu được máy chủ đằng sau đang gánh vác khối lượng công việc nặng nề ra sao. Dưới đây là mô tả toàn cảnh hệ thống mà không cần dùng đến code.

---

## PHẦN 1: BỘ NÃO XỬ LÝ (BACKEND - FASTAPI)
Backend là nơi các mô hình AI hạng nặng cư trú. Máy chủ Backend sẽ được khởi động ngầm trước khi demo.

### 1. Trạng thái "Trực chiến" (Initialization)
Ngay khi khởi động, Backend sẽ nạp (load) 4 thành phần cốt lõi vào bộ nhớ RAM/VRAM:
*   Mô hình nhận dạng giọng nói (ASR - VD: Whisper).
*   Công cụ đọc chữ từ ảnh (EasyOCR).
*   **Mô hình Nhánh A:** "Thợ sửa chữ" (BARTpho do Người 1 train).
*   **Mô hình Nhánh B:** "Quan tòa" (PhoBERT do Người 2 train).

### 2. Đường ống Xử lý API (API Pipeline)
Khi Frontend gửi một file Video thông qua cổng API (ví dụ: `POST /predict`), Backend sẽ vận hành cỗ máy qua 4 công đoạn liên tiếp:
*   **Công đoạn 1 (Bóc tách):** Tách Audio ra khỏi Video để Whisper dịch thành Text (`raw_transcript`). Đồng thời, cắt các frame ảnh đưa cho EasyOCR đọc chữ (`ocr_text`).
*   **Công đoạn 2 (Sửa lỗi):** Đưa `raw_transcript` qua mô hình BARTpho. Mô hình này sẽ nôn ra một câu tiếng Việt mượt mà, đúng ngữ pháp y khoa (`corrected_transcript`).
*   **Công đoạn 3 (Đóng gói):** Backend ghép nối `corrected_transcript` và `ocr_text` lại bằng các ký tự đặc biệt (`[CLS]`, `[SEP]`) chuẩn bị cho phán quyết.
*   **Công đoạn 4 (Phán quyết):** Nhét gói dữ liệu vào PhoBERT. PhoBERT tính toán xác suất và trả về con số 0 (An toàn) hoặc 1 (Có vi phạm).

**Kết quả trả về (JSON Response):** Backend sẽ gom tất cả thành phẩm từ bước 1 đến bước 4 (bao gồm cả text lỗi, text đã sửa, chữ trên ảnh, và nhãn kết quả) gói thành một tệp JSON và ném ngược lại cho Frontend.

---

## PHẦN 2: BỀ MẶT HIỂN THỊ (FRONTEND - STREAMLIT)
Nhiệm vụ của Frontend là nhận tệp JSON từ Backend và "kể lại câu chuyện" đó cho giảng viên xem một cách sinh động nhất.

### Bước 1: Khu vực Nhập liệu
*   **Giao diện:** Khung upload file.
*   **Tương tác:** Bạn tải video lên. Nhấn nút **"Kích hoạt Phân tích AI"**.
*   *Lúc này, UI hiện thanh loading báo hiệu: "Đang gửi dữ liệu đến máy chủ Backend..."*

### Bước 2: Trực quan hóa Dữ liệu thô
Thay vì bắt đợi kết quả cuối, màn hình sẽ bung ra các khối thông tin đầu tiên khi nhận được phản hồi từ Backend:
*   **Khối Nghe (ASR):** Hiển thị văn bản gốc lủng củng.
*   **Khối Nhìn (OCR):** Hiển thị các dòng chữ "phông bạt" bắt được trên màn hình video.

### Bước 3: Phô diễn sức mạnh Nhánh A (BARTpho)
Tạo hiệu ứng "Before / After" để tôn vinh Người số 1:
*   **Hiển thị:** Mũi tên chỉ từ Khối Nghe (ASR) sang khối **"Văn bản sau khi AI sửa lỗi"**.
*   **Nội dung:** In ra kết quả `corrected_transcript` láng mịn mà Backend vừa trả về.

### Bước 4: Tuyên án của Nhánh B (PhoBERT)
Đây là màn biểu diễn của Người số 2. Khu vực này thiết kế to, dùng màu sắc bắt mắt.
*   **Nếu An toàn (Màu xanh):** `✅ KHÔNG PHÁT HIỆN VI PHẠM`.
*   **Nếu Vi phạm (Màu đỏ sẫm):** `🚨 PHÁT HIỆN VIDEO QUẢNG CÁO SAI SỰ THẬT`.
*   **Bằng chứng:** UI sẽ tự động tô đỏ (Highlight) chính xác đoạn văn bản "lùa gà" (ví dụ: *Cam kết khỏi bệnh 100%*) dựa trên dữ liệu Backend cung cấp, giúp giảng viên tâm phục khẩu phục.

---

> **Tóm lược thông điệp khi báo cáo:** 
> "Kính thưa thầy cô, hệ thống của nhóm không phải là một cục code duy nhất. Nó là sự giao tiếp liên tục giữa **Frontend (Giao diện Streamlit siêu nhẹ, chỉ chịu trách nhiệm hiển thị)** và **Backend (Máy chủ FastAPI gánh 4 mô hình AI hạng nặng bên trong)**. Việc tách biệt này giúp hệ thống của chúng em có thể scale-up (mở rộng) dễ dàng trong thực tế."
