# Hướng dẫn làm việc với `restify_template`

## 1. Tổng quan kiến trúc

- Dự án sử dụng **Node.js ESM (`"type": "module"`)**, **TypeScript Strict**, **Restify**, **Zod**, **Pino**, và **OpenAPI 3.1**.
- Import nội bộ bắt buộc dùng đuôi `.js` theo chuẩn `NodeNext` (ví dụ: `import { env } from '../config/env.js';`).
- Tổ chức theo kiến trúc **Thin Controller + Feature-Based Hybrid** trong `src/modules/<feature>/`:
  - `controllers/`: Chỉ nhận request, validate input bằng Zod DTO, gọi service và trả response qua `sendSuccess()`.
  - `services/`: Chứa business logic, ném `AppError` (hoặc subclass trong `src/common/errors.ts`) khi có lỗi nghiệp vụ.
  - `dto/`: Định nghĩa Zod schemas kèm `.openapi()` metadata để đồng bộ validation và tài liệu API.
  - `entities/`: Định nghĩa kiểu dữ liệu domain/entity.
  - `routes/`: Đăng ký route lên Restify `Server` (bọc `asyncHandler`) và đăng ký spec lên `openApiRegistry`.

## 2. Quy tắc Response, Error & Middleware

- Mọi API response phải dùng `sendSuccess` / `sendError` trong `src/common/response.ts` theo format `{ success, data, message, timestamp }`.
- Không tự `try/catch` trả lỗi thủ công trong controller; ném `ZodError` hoặc `AppError` để `errorHandler.ts` xử lý tập trung.
- Không hardcode `PORT` hoặc biến môi trường; luôn đọc từ `env` trong `src/config/env.ts` và không sửa `PORT=3000` trong `.env.example`.
- Dùng `getRequestLogger(req.requestId)` thay cho `console.log` để đảm bảo log có `X-Request-ID`.

## 3. Tài liệu API & Chất lượng mã nguồn

- Mọi endpoint mới phải đăng ký vào `openApiRegistry` (`src/common/openapi/registry.ts`) để hiển thị trên `/docs` và `/docs-json`.
- Tuyệt đối không dùng `any`, không tắt rule ESLint trừ trường hợp bất khả kháng có giải thích rõ.
- Không tạo thêm file `.md`, `.txt`, `.log` ngoài 4 file Markdown chuẩn của repo.

## 4. Kiểm tra trước khi hoàn thành

- Luôn chạy đủ: `npm run type-check`, `npm run lint`, `npm run format:check`, và `npm run build`.
- Tuân thủ Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).
