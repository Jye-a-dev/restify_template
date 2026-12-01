## Mô tả thay đổi

<!-- Tóm tắt ngắn gọn mục đích của PR và những thay đổi chính -->

## Loại thay đổi

- [ ] `feat`: Tính năng mới
- [ ] `fix`: Sửa lỗi
- [ ] `refactor`: Tái cấu trúc mã nguồn
- [ ] `docs`: Cập nhật tài liệu
- [ ] `chore`: Bảo trì / cấu hình

## Kiểm tra chất lượng (Checklist)

- [ ] `npm run type-check` pass không lỗi
- [ ] `npm run lint` pass không lỗi/warning
- [ ] `npm run format:check` đạt chuẩn Prettier
- [ ] `npm run build` build thành công ra `dist/server.js`
- [ ] Đã cập nhật Zod DTO & OpenAPI 3.1 spec cho endpoint mới (nếu có)
- [ ] Không làm lộ biến môi trường nhạy cảm hoặc sửa `PORT` mặc định trong `.env.example`
