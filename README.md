# Thiệp Mời Tốt Nghiệp (Graduation Invitation)

Thiệp mời tốt nghiệp điện tử theo phong cách nền hoa đen ánh nhũ kết hợp phong bì ren, khung ren trắng cổ điển, bản đồ chỉ đường và form xác thực tham dự (RSVP), tối ưu hiển thị cho điện thoại và triển khai trực tiếp trên **GitHub Pages**.

## Cấu trúc dự án

- `index.html` — Cấu trúc 4 phần của thiệp mời (Phong bì, Thiệp mời chính, Chỉ đường, Xác thực tham dự)
- `styles.css` — Giao diện, phông chữ nghệ thuật, hiệu ứng chuyển động & responsive
- `app.js` — Vẽ khung ren lưới kim cương SVG động, hiệu ứng mở phong bì, hạt ánh nhũ & xử lý form RSVP
- `config.js` — **Tệp cấu hình nội dung**: chỉnh tên tân cử nhân, ngày giờ, địa điểm, link Google Maps và webhook nhận RSVP
- `assets/` — Hình ảnh nền hoa tối (`bg-floral.jpg`), phong bì ren lụa (`envelope.png`), hoa mẫu đơn trắng (`peony.png`)
- `.nojekyll` — Đảm bảo GitHub Pages phục vụ file tĩnh nhanh và nguyên vẹn

## Xem trước trên máy

Mở trực tiếp tệp `index.html` bằng trình duyệt (Chrome / Edge), hoặc chạy server tĩnh cục bộ:

```bash
python -m http.server 8080
```

Sau đó truy cập `http://localhost:8080`.

## Cập nhật nội dung thiệp

Mở tệp `config.js` và chỉnh sửa các thông tin:
- `invitation.graduateName`: Tên của bạn
- `invitation.date`: Tháng, thứ, ngày, khung giờ và năm
- `invitation.venue` & `directions.mapEmbedUrl`: Tên trường và bản đồ Google Maps
- `rsvp.endpointUrl`: Dán link **Formspree** hoặc **Google Apps Script Web App** nếu muốn tự động lưu phản hồi RSVP của khách mời về Google Sheets / Email.

## Deploy lên GitHub Pages (`https://github.com/trieu22676191/ThuMoi`)

```bash
git init
git add .
git commit -m "Thiet ke thiep moi tot nghiep"
git branch -M main
git remote add origin https://github.com/trieu22676191/ThuMoi.git
git push -u origin main
```

Sau đó trên GitHub repository **ThuMoi**:
1. Vào **Settings** → **Pages**
2. Ở mục **Build and deployment** → **Source**, chọn **Deploy from a branch**
3. Chọn nhánh `main` và thư mục `/ (root)` → bấm **Save**
4. Sau khoảng 1–2 phút, thiệp sẽ live tại: `https://trieu22676191.github.io/ThuMoi/`
