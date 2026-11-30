# Sổ Chi Tiêu — Ứng dụng Quản lý Chi tiêu Cá nhân

Dự án Full-stack quản lý tài chính cá nhân giúp theo dõi số dư đa ví, ghi nhận giao dịch Thu / Chi / Chuyển khoản giữa các ví, phân tích dòng tiền qua biểu đồ và kiểm soát hạn mức ngân sách hàng tháng.

---

## 1. Công nghệ sử dụng

### Backend (`backend/`)
- **Framework**: NestJS 12 + TypeScript (kiến trúc Modular)
- **Database & ORM**: PostgreSQL + Prisma ORM 7 (`@prisma/adapter-pg`)
- **Xác thực & Bảo mật**: JWT (`@nestjs/jwt`), `bcryptjs`, `JwtAuthGuard` toàn cục, `@CurrentUser()`, `ValidationPipe` toàn cục
- **Tài liệu API**: Swagger UI (`/api`)

### Frontend (`frontend/`)
- **Framework**: React 19 + TypeScript + Vite 8 (kiến trúc Atomic Design)
- **Giao diện**: Tailwind CSS v4, shadcn/ui (Radix UI), Lucide Icons
- **Biểu đồ & HTTP**: Recharts, Axios (tự động đính kèm Bearer token & xử lý lỗi `401`)

---

## 2. Cấu trúc thư mục

```text
RESTAPI/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Models: User, Wallet, Category, Transaction, Budget
│   │   └── seed.ts            # Nạp sẵn 16 danh mục Thu/Chi mặc định
│   ├── prisma7.config.ts
│   ├── .env.example
│   └── src/
│       ├── auth/              # Đăng ký, đăng nhập JWT
│       ├── users/             # Thông tin người dùng hiện tại
│       ├── wallets/           # Quản lý ví tiền
│       ├── categories/        # Danh mục Thu/Chi (mặc định & cá nhân)
│       ├── transactions/      # Giao dịch + đồng bộ balance ví qua prisma.$transaction
│       ├── budgets/           # Hạn mức chi tiêu & tính tiến độ
│       ├── common/            # Guards, Filters, Decorators (@Public, @CurrentUser)
│       ├── config/            # Cấu hình & kiểm tra biến môi trường (Joi)
│       └── prisma/            # Global PrismaService
└── frontend/
    ├── .env.example
    └── src/
        ├── components/
        │   ├── ui/            # Primitives từ shadcn/ui
        │   ├── atoms/         # Thành phần cơ bản (CurrencyText, CategoryIcon, BudgetProgressBar...)
        │   ├── molecules/     # Tổ hợp nhỏ (WalletCard, BudgetCard, TransactionFilters...)
        │   ├── organisms/     # Khối hoàn chỉnh (Sidebar, Biểu đồ, Bảng, Modals...)
        │   └── templates/     # DashboardLayout, AuthLayout
        ├── pages/             # AuthPage, DashboardPage, TransactionsPage, WalletsPage, BudgetsPage, CategoriesPage
        ├── hooks/             # useFinanceStore, useDebounce
        ├── services/          # apiClient (Axios) và các service gọi API backend
        └── types/             # TypeScript types khớp schema backend
```

---

## 3. Yêu cầu môi trường

Trước khi chạy dự án, hãy đảm bảo máy đã cài đặt:
- **Node.js**: `v22.12+` (khuyến nghị Node 22 LTS trở lên)
- **npm**: `v10+`
- **PostgreSQL**: `v14+` đang chạy trên máy (hoặc Docker PostgreSQL)

---

## 4. Hướng dẫn cài đặt & chạy dự án

### Bước 1: Tạo Database PostgreSQL
Tạo một database mới trong PostgreSQL, ví dụ tên là `expense_tracker`:
```sql
CREATE DATABASE expense_tracker;
```

### Bước 2: Cài đặt và khởi chạy Backend
Mở terminal thứ nhất và chạy các lệnh sau:

```bash
cd backend
npm install
```

Tạo file `.env` từ file mẫu:
```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Mở `backend/.env` và cập nhật thông tin kết nối PostgreSQL & JWT của bạn:
```env
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1
CORS_ORIGINS=http://localhost:5173
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/expense_tracker?schema=public"
JWT_SECRET=your-secret-key-min-32-characters
JWT_EXPIRES_IN=7d
```

Khởi tạo Prisma Client, chạy migration tạo bảng và nạp sẵn 16 danh mục Thu/Chi mặc định:
```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

Khởi động server Backend:
```bash
npm run start:dev
```
Backend sẽ chạy tại `http://localhost:3000` (API prefix `/api/v1`).

### Bước 3: Cài đặt và khởi chạy Frontend
Mở terminal thứ hai và chạy:

```bash
cd frontend
npm install
```

Tạo file `.env` từ file mẫu (nếu chưa có):
```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Nội dung mặc định của `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api/v1
```

Khởi động ứng dụng Frontend:
```bash
npm run dev
```

---

## 5. Đường dẫn truy cập

| Thành phần | URL |
| :--- | :--- |
| **Giao diện Web (Frontend)** | `http://localhost:5173` |
| **REST API Base URL** | `http://localhost:3000/api/v1` |
| **Swagger API Docs** | `http://localhost:3000/api` |

---

## 6. Hướng dẫn sử dụng nhanh cho người dùng mới

1. Mở `http://localhost:5173`, chuyển sang tab **Đăng ký** để tạo tài khoản mới (hệ thống tự động đăng nhập và lưu JWT token vào `localStorage`).
2. Vào mục **Ví tiền** trên thanh bên để tạo ít nhất 1–2 ví (ví dụ: *Ví tiền mặt*, *Techcombank*) với số dư ban đầu.
3. Bấm **Ghi giao dịch** ở góc trên bên phải để thêm khoản **Chi tiêu**, **Thu nhập** hoặc **Chuyển ví** — số dư các ví sẽ tự động cập nhật đồng bộ.
4. Vào mục **Ngân sách** để đặt hạn mức chi tiêu theo tháng cho từng danh mục (hệ thống đổi màu cảnh báo vàng khi đạt 80% và đỏ khi vượt 100%).
5. Xem lại toàn bộ dòng tiền 6 tháng và cơ cấu chi tiêu tại **Tổng quan**, hoặc lọc chi tiết theo ví, danh mục, khoảng ngày tại **Sổ giao dịch**.

---

## 7. Các lệnh kiểm tra & phát triển

### Backend (`cd backend`)
```bash
npm run build          # Biên dịch TypeScript (nest build)
npm run lint           # Kiểm tra lint (oxlint)
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
```

### Frontend (`cd frontend`)
```bash
npm run build          # Kiểm tra TypeScript và build production (tsc -b && vite build)
npm run lint           # Kiểm tra lint (oxlint)
npm run preview        # Xem trước bản build production
```

---

## 8. Xử lý sự cố thường gặp

- **Lỗi kết nối Database khi chạy Backend / Prisma**: Kiểm tra lại dịch vụ PostgreSQL đã bật chưa và chuỗi `DATABASE_URL` trong `backend/.env` (username, password, port `5432`, tên database `expense_tracker`) đã chính xác chưa.
- **Chưa thấy danh mục Thu/Chi mặc định khi tạo giao dịch**: Đảm bảo đã chạy `npx prisma db seed` trong thư mục `backend`.
- **Lỗi CORS khi Frontend gọi API**: Kiểm tra `CORS_ORIGINS` trong `backend/.env` khớp với URL của Frontend (mặc định `http://localhost:5173`).
- **Tự động quay về trang Đăng nhập**: Khi JWT token hết hạn hoặc không hợp lệ (HTTP `401`), Frontend sẽ tự xóa token trong `localStorage` và điều hướng về màn hình đăng nhập.
