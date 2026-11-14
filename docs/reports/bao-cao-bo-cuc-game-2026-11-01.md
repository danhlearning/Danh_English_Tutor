# Báo cáo kiểm tra bố cục game toàn website

**Danh English Tutor · 01/11/2026**
Bản kiểm tra: main, commit 97d395d1. Đối chiếu thêm website công khai tại https://danhlearning.github.io/Danh_English_Tutor/.

## Kết luận

Chưa tái hiện lỗi tràn ngang, khung chơi cắt nội dung hoặc bàn phím che vùng chơi trong **7.517 lượt đo** đã thực hiện. Các màn hình dài đã kiểm tra cuộn tới được ô trả lời và nút thao tác.

Có **3 nhóm vùng bấm cần chỉnh** và **1 điểm nên tối ưu bố cục điện thoại**. Nên ưu tiên nút Kiểm tra và các mảnh xếp câu ngắn.

## Phạm vi và cách kiểm tra

- 324 trang nguồn; 331 lượt mở trang/phạm vi, gồm 7 trang ôn học kỳ 2 bổ sung.
- 1.505 tổ hợp trang/trạng thái; 7.517 lượt đo ở 320×568, 390×844, 768×1024, 1024×768 và 1440×900. Hai trạng thái chuyển hướng không có đủ bốn phép đo cảm ứng; liên kết cũ đã được kiểm tra lại thành công.
- 170 Unit hiện tại của lớp 1–12; 19 chủ đề phụ; ôn tập các lớp; ngữ pháp lớp 6–12; thư viện từ vựng; luyện IPA; các trang Unit/game cũ và trang dẫn vào game.
- Mở các kiểu game mà từng trang cung cấp: ghép chữ, trắc nghiệm, chính tả/gõ từ, viết/dùng từ trong câu, nghe chọn từ/tranh, lật thẻ và các dạng ôn tổng hợp. Kiểm tra thêm 6 kiểu game ở Phòng ngữ pháp qua 24 bố cục.
- Kiểm tra tràn ngang, vùng văn bản bị giới hạn, bàn phím chồng vùng chơi, kích thước vùng bấm và ảnh hỏng đang hiển thị. Đã xem trực tiếp các ảnh minh chứng tiêu biểu.
- Trên website công khai: 8 ảnh chụp game ở iPad ngang/dọc; 8/8 tệp giao diện/điều khiển trọng yếu khớp bản kiểm tra. Không ghi nhận lỗi chạy trang hay tài nguyên thiếu trong đợt đối chiếu này.

## Phát hiện

| Mức | Vấn đề | Bằng chứng và phạm vi đã đo | Đề xuất |
|---|---|---|---|
| Vừa | Nút Kiểm tra nhỏ trên điện thoại | Cao 38–42 px, phát hiện trên 34 trang Unit/chủ đề lớp 2. Ví dụ Unit 1 ở 320×568: 93×38 px; Body Parts: cao 40 px; Animals: cao 42 px. | Đặt chiều cao tối thiểu 44 px, giữ cỡ chữ và bố cục đang có. |
| Vừa | Mảnh xếp câu ngắn hẹp | “I” rộng 33 px, “a” có nơi rộng 38 px. Tái hiện ở ôn lớp 2, ôn lớp 4 và ngữ pháp lớp 7, trên điện thoại/iPad tùy trang. Những câu khác dùng cùng thành phần cũng cần rà khi chỉnh. | Đặt chiều rộng và chiều cao tối thiểu 44 px cho từng mảnh; cho xuống dòng tự nhiên. |
| Nhẹ | Nút chọn bộ/Unit chưa đồng nhất | Chọn từ cao 42 px trên 110 trang Unit/chủ đề; ô chọn Unit cao 42 px ở 7 trang ngữ pháp lớp 6–12. Tổng cộng 117 trang có phát hiện nhóm này. | Đồng bộ tối thiểu 44 px. |
| Tối ưu | Phần đầu trang dài trên điện thoại | Ví dụ Unit 1 lớp 1 ở 390×844: nút Chọn từ ở khoảng y=530 px; đề và nút chính nằm tiếp phía dưới. Các khối tiêu đề, liên kết, tab và chọn game chiếm nhiều chỗ. Nội dung vẫn cuộn tới được. | Khi vào game, thu gọn các khối đầu trang hoặc đưa câu hỏi vào tầm nhìn; giữ nút quay lại và đổi game. |

Các số trang là phạm vi đã phát hiện trong lần quét; không suy ra những trang còn lại hoàn toàn không có cùng lỗi ở câu khác. Danh sách đầy đủ nằm trong measured-findings.csv / measured-findings.json.

## Những phần đã đạt trong phạm vi kiểm tra

- Không phát hiện tràn ngang, văn bản bị cắt bởi khung con, khung chơi khóa mất nội dung, bàn phím chồng vùng chơi hoặc ảnh lỗi đang hiển thị trong 7.517 lượt đo.
- Trắc nghiệm ôn lớp 1–12 đã căn giữa ở các màn hình được kiểm tra.
- iPad 9,7 inch: đề, ô nhập và bàn phím nằm ở các vùng riêng; phần dài cuộn dọc được.
- Enter lớn hơn rõ rệt so với Xóa; bộ kiểm tra cuộn xác nhận Enter cao ít nhất 64 px, Xóa cao 44 px và rộng không quá 60 px.
- Chạy lại 170 kiểm tra tự động: đạt. Liên kết/ID hợp lệ trên 324 trang; footer hợp lệ trên 316 trang áp dụng; kiểm tra UTF-8/font đạt trên 324 trang.
- Chạy lại kiểm tra 198 bố cục ghép/gõ, đủ 4 mức ở 12 lớp và chiều cao bị giảm bởi thanh trình duyệt: đạt.
- Chạy lại 9 tình huống đề dài ở lớp 2/6/12, xếp câu và căn giữa ôn tập 12 lớp: vuốt cuộn được; giữ nháp/con trỏ và gõ tiếp đúng vị trí.

## Thứ tự nên xử lý

1. Nâng vùng bấm Kiểm tra và mảnh xếp câu lên tối thiểu 44×44 px; không cần phóng lớn toàn bộ game.
2. Đồng bộ nút Chọn từ và ô chọn Unit.
3. Thu gọn phần đầu trang khi chơi trên điện thoại; thử lại ở 320 px và 390 px.
4. Nghiệm thu trực tiếp bằng Safari trên iPad 9,7 inch và ít nhất một điện thoại thật trước khi dùng đại trà.

## Giới hạn của kết quả

Đợt quét rộng dùng Edge mô phỏng kích thước/cảm ứng, chủ yếu ở câu đầu của mỗi kiểu game. Kiểm tra bổ sung có đi qua các mức ghép/gõ và các tình huống dài, nhưng chưa chơi hết mọi câu, mọi từ hoặc mọi trạng thái tổng kết của từng trang. Chưa kiểm tra Safari/iOS thật, bàn phím hệ thống trên thiết bị thật, toàn bộ ảnh tải chậm ở cuối thư viện, độ tương phản bằng máy đo, hoặc mọi mức phóng to chữ. Vì vậy kết quả không phải chứng nhận tương thích tuyệt đối với mọi thiết bị.

Liên kết cũ condition-pratice.html tạo một cảnh báo trong bộ quét do tự chuyển trang; kiểm tra lại xác nhận chuyển đúng sang condition-practice.html. Không xếp cảnh báo này thành lỗi website.

Báo cáo này chỉ ghi nhận kết quả; mã giao diện không được thay đổi trong lượt kiểm tra.
