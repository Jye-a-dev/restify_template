# Restify TypeScript ESM Template

Template REST API chuẩn production sử dụng **Restify** kết hợp **Node.js ESM**, **TypeScript Strict Mode**, **Zod**, **OpenAPI 3.1 / Swagger UI** và **Pino Structured Logger**.

## 1. Tổng quan & Công nghệ sử dụng

Các phiên bản thực tế từ `package.json`:

- **Runtime & Ngôn ngữ**: Node.js `>=22.0.0` (`.nvmrc`: `22`, đã kiểm thử trên `v26.13.1`), ESM (`"type": "module"`), `typescript` `^6.0.3`, `@types/node` `^26.6.11`
- **HTTP Framework**: `restify` `^12.1.0`, `restify-errors` `^9.0.1`, `@types/restify` `^8.5.12`, `@types/restify-errors` `^4.3.9`
- **Validation & Env**: `zod` `^4.6.7`, `dotenv` `^18.0.10`
- **API Docs (OpenAPI 3.1)**: `@asteasolutions/zod-to-openapi` `^9.1.0`, `swagger-ui-dist` `^5.36.0`
- **Logging**: `pino` `^10.4.0`, `pino-pretty` `^13.2.0`
- **Dev & Build**: `tsx` `^4.23.15`, `tsup` `^9.0.0`
- **Code Quality & Git Hooks**: `eslint` `^10.16.0`, `@eslint/js` `^10.0.1`, `typescript-eslint` `^8.74.0`, `prettier` `^3.10.1`, `eslint-config-prettier` `^10.1.9`, `husky` `^9.1.7`, `lint-staged` `^17.6.3`, `@commitlint/cli` `^21.3.0`, `@commitlint/config-conventional` `^21.3.0`

## 2. Cấu trúc thư mục

```text
restify_template/
├── .github/
│   └── pull_request_template.md
├── .husky/
│   ├── commit-msg
│   └── pre-commit
├── .vscode/
│   ├── extensions.json
│   └── settings.json
├── src/
│   ├── common/
│   │   ├── middlewares/
│   │   │   ├── cors.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── requestId.ts
│   │   │   └── security.ts
│   │   ├── openapi/
│   │   │   ├── registry.ts
│   │   │   └── swagger.ts
│   │   ├── types/
│   │   │   ├── restify.d.ts
│   │   │   └── swagger-ui-dist.d.ts
│   │   ├── utils/
│   │   │   └── asyncHandler.ts
│   │   ├── errors.ts
│   │   ├── logger.ts
│   │   └── response.ts
│   ├── config/
│   │   └── env.ts
│   ├── modules/
│   │   └── example/
│   │       ├── controllers/
│   │       ├── dto/
│   │       ├── entities/
│   │       ├── routes/
│   │       └── services/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── .nvmrc
├── .prettierrc
├── commitlint.config.js
├── eslint.config.mjs
├── package.json
├── tsconfig.json
└── tsup.config.ts
```

## 3. Cài đặt & Cấu hình môi trường

```bash
npm install
cp .env.example .env
```

Các biến môi trường mặc định trong `.env.example` (được validate fail-fast bởi `src/config/env.ts`):

| Biến           | Mặc định                | Mô tả                                                        |
| -------------- | ----------------------- | ------------------------------------------------------------ |
| `NODE_ENV`     | `development`           | Chế độ chạy (`development`, `production`, `test`)            |
| `PORT`         | `3000`                  | Cổng lắng nghe HTTP (`0.0.0.0`)                              |
| `APP_URL`      | `http://localhost:3000` | Base URL hiển thị trong OpenAPI `servers`                    |
| `API_PREFIX`   | `/api`                  | Prefix cho toàn bộ API routes                                |
| `SWAGGER_PATH` | `/docs`                 | Đường dẫn giao diện Swagger UI                               |
| `CORS_ORIGIN`  | `*`                     | Origin được phép (`*` hoặc danh sách cách nhau bởi dấu phẩy) |

## 4. Chạy ứng dụng & Scripts

```bash
npm run dev           # Chạy development với tsx watch
npm run build         # Build bundle ESM ra dist/server.js bằng tsup
npm run start         # Chạy bản build production (node dist/server.js)
npm run type-check    # Kiểm tra kiểu dữ liệu TypeScript (tsc --noEmit)
npm run lint          # Kiểm tra ESLint
npm run lint:fix      # Tự động sửa lỗi ESLint
npm run format        # Format code bằng Prettier
npm run format:check  # Kiểm tra format Prettier
```

## 5. API Endpoints & Swagger OpenAPI 3.1

Tất cả API trả về cấu trúc thống nhất:

```json
{
  "success": true,
  "data": {},
  "message": "Success",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

- **Swagger UI**: `GET /docs` (tích hợp `bearerAuth` JWT scheme & nút "Try it out")
- **OpenAPI 3.1 JSON**: `GET /docs-json`
- **Health Check**: `GET /api/health`
- **Example CRUD** (lưu trữ in-memory):
  - `GET /api/examples` (hỗ trợ `?search=...&isActive=true|false`)
  - `GET /api/examples/:id`
  - `POST /api/examples`
  - `PATCH /api/examples/:id`
  - `DELETE /api/examples/:id`

## 6. Quy chuẩn code, Git Hooks & Commit

- **Pre-commit** (`.husky/pre-commit`): Tự động chạy `npx lint-staged` (ESLint + Prettier) và `npm run type-check`.
- **Commit message** (`.husky/commit-msg`): Kiểm tra chuẩn Conventional Commits qua `@commitlint/cli` (ví dụ: `feat: add user module`, `fix: handle empty query param`).
- **Kiến trúc**: Thin Controller (chỉ parse DTO bằng Zod và gọi Service) → Service (business logic) → Entity/Store; toàn bộ lỗi đi qua `errorHandler.ts` với `X-Request-ID` tracing.
