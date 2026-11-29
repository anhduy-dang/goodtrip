# goodtrip · Nhật Bản 7 ngày 6 đêm

Cẩm nang tự túc Nhật Bản (Phú Sĩ · Tokyo · Kyoto · Nara, 20–26/02/2026), dựng từ file kế hoạch `Japan_7N6Đ.xlsx`.

## Tính năng

- **Song ngữ VI / EN**: chuyển ngay trên thanh trên cùng, nhớ lựa chọn.
- **Lịch trình 7 ngày** theo từng giờ, kèm "trải nghiệm thực tế", vé tàu/xe, khách sạn và chi phí từng ngày.
- **Bản đồ tương tác** (Leaflet + OpenStreetMap/CARTO): lọc theo ngày (vẽ tuyến theo thứ tự), loại địa điểm, trạng thái.
- **Tích "đã đi / đã chuẩn bị"** và **ghi chi phí thực tế** theo ngày, so sánh với dự trù. Dữ liệu lưu trong `localStorage` của trình duyệt người xem; có nút tải/nhập file `.json` để chuyển sang máy khác.
- Chuẩn bị & hồ sơ visa, hướng dẫn Highway Bus / Shinkansen / HELLO CYCLING / nhập cảnh, ~80 địa điểm khám phá, khách sạn, 10 bài học, tiếng Nhật bỏ túi.
- Giao diện sáng/tối (theo hệ thống hoặc chọn tay), tối ưu điện thoại.

## Chạy thử

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # xuất ra thư mục dist/
```

## Deploy lên Vercel

1. Vào vercel.com → **Add New… → Project** → chọn repo `goodtrip`.
2. Vercel tự nhận **Vite**: Build Command `npm run build`, Output Directory `dist`. Giữ nguyên và bấm **Deploy**.

## Sửa nội dung

| Muốn sửa | File |
| --- | --- |
| Lịch trình, chi phí, chuẩn bị, hướng dẫn, bài học, tiếng Nhật | `src/data/trip.js` |
| Địa điểm & toạ độ trên bản đồ | `src/data/places.js` |
| Ảnh và thông tin tác giả/giấy phép | `public/images/` và `src/data/images.js` |
| Chữ trên giao diện (nút, tiêu đề mục) | object `T` trong `src/main.js` |

Mọi nội dung đều có dạng `{ vi: '…', en: '…' }`.

## Ảnh

Ảnh lấy từ Wikimedia Commons với giấy phép tự do (CC0 / CC BY / CC BY-SA); tên tác giả và giấy phép hiện ở góc mỗi ảnh và ở cuối trang. Khi thay bằng ảnh của chính bạn, sửa `src/data/images.js`.
