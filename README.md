# FabBooth

Photobooth của EIU FabLab, chạy trên trình duyệt, phong cách Hàn Quốc dễ thương. Giơ ngón cái 3 giây để máy đếm ngược và chụp.

## Mở ứng dụng

Cần Node.js 20 trở lên, Chrome hoặc Edge, và một webcam.

- **Cách nhanh:** nhấp đúp `Mo-FabBooth.bat`.
- **Bằng dòng lệnh:** `npm install` (lần đầu), rồi `npm start` và mở http://localhost:4848

Lần đầu vào buồng chụp cần có mạng để tải mô hình nhận diện tay của Google (khoảng 8 MB). Trình duyệt giữ lại cho các lần sau.

## Mã QR

Điện thoại phải dùng chung Wi-Fi với máy chạy booth. Nếu quét được mà không mở được trang, hãy cho phép Node.js qua Windows Firewall ở mạng Riêng tư (Private). Wi-Fi công cộng thường chặn các máy nhìn thấy nhau.

Ảnh chỉ được lưu vào thư mục `shares/` khi bấm "Nhận qua mã QR", và tự xóa sau 24 giờ khi máy chủ đang chạy.

## Tùy chỉnh

| Muốn đổi | Sửa ở đâu |
| --- | --- |
| Thời gian giơ ngón cái | `HOLD_MS` trong `public/js/hold.js` |
| Bộ lọc, mức chỉnh da và ánh sáng mặc định | `public/js/effects.js` |
| Sticker, câu chữ có sẵn | `public/js/stickers.js` |
| Khung và kích thước dải ảnh | `public/js/compose.js` |
| Hình FabLab (drone, máy in 3D, mBot, robot…) | `public/js/labart.js` |
| Chỗ đứng, cỡ của hình FabLab và lời thoại trên khung | `slots`, `bubble` và `items` trong `public/js/compose.js` |
| Thẻ nhận diện EIU và EIU FabLab trên mọi khung | `drawBrand` trong `public/js/compose.js`, logo ở `public/brand/` |
| Cổng, số giờ giữ ảnh | biến môi trường `PORT`, `SHARE_HOURS` |
| Địa chỉ trong mã QR khi đưa lên tên miền riêng | biến môi trường `PUBLIC_URL` |

Kiểm thử: `npm test`

## Đăng lên mạng cho mọi người dùng

Dự án có sẵn `render.yaml` để đăng lên [Render](https://render.com):

1. Đưa mã nguồn lên một kho GitHub.
2. Trên Render chọn **New > Blueprint**, nối với kho đó rồi bấm **Apply**.
3. Mở địa chỉ `https://….onrender.com` mà Render cấp.

Camera chỉ hoạt động trên địa chỉ HTTPS, Render có sẵn. Gói miễn phí tự ngủ sau 15 phút không có ai truy cập, lần mở kế tiếp chờ khoảng một phút, và ảnh QR đang giữ sẽ mất khi máy chủ ngủ. Khi có ít nhất một trang FabBooth đang mở, trang tự gọi máy chủ 5 phút một lần (`KEEP_AWAKE_MS` trong `public/js/app.js`) nên máy chủ không ngủ giữa sự kiện. Máy đang mở trang thì đừng để vào chế độ ngủ.

Khi chạy công khai, máy chủ giới hạn mỗi mạng gửi 60 ảnh trong 10 phút, mỗi ảnh tối đa 10 MB, giữ tổng cộng 300 MB và xóa ảnh sau 1 giờ. Đổi bằng `RATE_LIMIT`, `SHARE_MB`, `SHARE_HOURS`.

## Bản quyền

© 2026 EIU FabLab. Bảo lưu mọi quyền. Logo EIU FabLab trong `public/brand/` thuộc về EIU FabLab.

Thư viện dùng kèm giữ giấy phép riêng: MediaPipe Tasks Vision (Apache 2.0), qrcode (MIT), phông Dongle và Gowun Dodum (SIL OFL 1.1).
