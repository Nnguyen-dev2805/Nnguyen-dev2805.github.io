# Cơ sở nội dung portfolio

[Hồ sơ GitHub](https://github.com/Nnguyen-dev2805) giới thiệu Trương Nhất Nguyên theo hướng AI/LLM Engineering. Giới thiệu nghề nghiệp trên web dùng chức danh người dùng cung cấp. [LinkedIn](https://www.linkedin.com/in/tnhatnguyen2805/) hiện chỉ được dùng làm đường dẫn liên hệ. Chưa xác minh thời gian làm việc, nhà tuyển dụng hay chức danh ở công ty. Không đưa tên hay mã nguồn kho riêng tư vào website.

## Các dự án được chọn

- [InvoiceReferee](https://github.com/Nnguyen-dev2805/InvoiceReferee) cho thấy cách kiểm soát đầu ra LLM. [Bộ trích xuất](https://github.com/Nnguyen-dev2805/InvoiceReferee/blob/main/src/invoice_referee/evidence/extraction.py) kiểm tra số tiền có trong trích dẫn OCR, loại tỷ lệ phần trăm và chuẩn hóa tên trường. [Lớp chính sách](https://github.com/Nnguyen-dev2805/InvoiceReferee/blob/main/src/invoice_referee/reconciliation/policy.py) phân biệt quyền của hệ thống và quyền phê duyệt của con người. Số tiền trên giao diện là ví dụ tự tạo.
- [Matera Vision](https://github.com/Nnguyen-dev2805/matera-vision) xử lý phiếu đánh dấu tay. [Routing](https://github.com/Nnguyen-dev2805/matera-vision/blob/main/src/matera/vision/routing.py) kiểm tra tập lựa chọn và hai ngưỡng điểm. [Bộ giải VLM](https://github.com/Nnguyen-dev2805/matera-vision/blob/main/src/matera/vision/question_vlm_resolver.py) lấy vùng ảnh bao quanh từng câu hỏi và giữ trạng thái không chắc chắn. Bộ kiểm thử tách phần đánh giá, căn chỉnh và xử lý VLM.
- [Vietnamese PDF Engine](https://github.com/Nnguyen-dev2805/module-gen-file-pdf) mở rộng câu chuyện sang tạo tài liệu. Bước dịch ảnh dùng tọa độ OCR, gom nhãn và phục hồi nền. [Bộ kiểm định](https://github.com/Nnguyen-dev2805/module-gen-file-pdf/blob/main/src/pdf_validator.py) dò ký tự lỗi và nhãn dịch sót sau khi biên dịch, có các phương án phục hồi.
- [8-Puzzle](https://github.com/Nnguyen-dev2805/8_Puzzles_AI_Project) là đồ án cá nhân về tìm kiếm. A* dùng khoảng cách Manhattan, hàng đợi ưu tiên và ghi lại chi phí bộ nhớ qua kích thước tập đã duyệt và hàng đợi. Ví dụ trên trang trình bày hai nước đi có thể kiểm tra trực quan.

Các repo khác được đối chiếu gồm Dungeon Crawler (Q-learning và lựa chọn hành động), XRPUSDT (mô hình nhiều tầng, Ridge và LSTM), XLAS (bộ lọc ảnh), MinLish (SM-2) và phân tích dữ liệu giáo dục. Bốn dự án trên phù hợp nhất với mạch kể về kiểm chứng đầu ra, từ truy vết chứng từ đến đánh giá thuật toán. Không khẳng định độ chính xác hoặc hiệu quả triển khai khi chưa đo.

## Nguồn hình ảnh và tư liệu

- [Lanyard](https://lanyard-portfolio.framer.website/) gợi ý chuyển động của một thẻ đeo. Website dùng mô hình Three.js, dây dệt, khóa, logo NN và chất liệu do dự án dựng riêng.
- DSCF4936 cho ảnh trên thẻ, IMG_2135 cho About. DSC04532 và IMG_5249 cung cấp ngữ cảnh sự kiện. Hai tài liệu trong thư mục gốc xác nhận giải Khuyến khích của đội tại OLP AI và việc nộp bài hợp lệ tại EXACT. Ảnh hackathon chỉ được dùng để thể hiện sự tham gia.
- [Mẫu phiếu Matera](https://github.com/Nnguyen-dev2805/matera-vision/blob/f21b8844c5f44d941478949343e2606045507a08/profiles/reference_template.png) được thu nhỏ thành WebP. Nét đánh dấu trong kính lúp là dữ liệu minh họa.
- [Sơ đồ tạo PDF](https://github.com/Nnguyen-dev2805/module-gen-file-pdf/blob/712ccf94d5d3220d213924b400e2388c0cd6ad56/docs/finalized_workflow_diagram.png) được giữ nguyên trong phần chi tiết.
- [Bản ghi A*](https://github.com/Nnguyen-dev2805/8_Puzzles_AI_Project/blob/92947cc69e5901e380cb8acf4d44e2aaa37a46d3/assets/gif_solve/AStar.gif) được cắt từ giây 1,32 đến 6,64, chuyển sang MP4 để phát theo yêu cầu.
