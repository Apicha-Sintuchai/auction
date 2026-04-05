# Auction API

Backend สำหรับระบบประมูลสินค้าออนไลน์ พัฒนาด้วย **Hono** + **Bun** + **Prisma** + **PostgreSQL**

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Bun](https://bun.sh) |
| Framework | [Hono](https://hono.dev) + Zod OpenAPI |
| ORM | [Prisma](https://www.prisma.io) |
| Database | PostgreSQL |
| Validation | Zod |
| Docs | Swagger UI |

---

## Getting Started

### 1. ติดตั้ง dependencies

```bash
bun install
```

### 2. ตั้งค่า environment variables

สร้างไฟล์ `.env` ที่ root ของโปรเจกต์:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/auction_db"
JWT_SECRET="your-secret-key"
```

### 3. Migrate database

```bash
bunx prisma migrate dev
```

### 4. รัน development server

```bash
bun run dev
```

Server จะรันที่ `http://localhost:5000`

---

## API Documentation

เปิด Swagger UI ได้ที่:

```
http://localhost:5000/api/swagger
```

OpenAPI JSON spec:

```
http://localhost:5000/api/doc
```

---

## Project Structure

```
be/
├── prisma/
│   └── schema.prisma       # Database schema
├── src/
│   ├── index.ts            # Entry point
│   ├── db.ts               # Prisma client
│   └── module/
│       ├── auth/           # Authentication
│       ├── user/           # User & KYC
│       ├── address/        # ที่อยู่
│       ├── category/       # หมวดหมู่
│       ├── product/        # สินค้า
│       ├── auction/        # การประมูล
│       ├── bid/            # การเสนอราคา
│       ├── wallet/         # กระเป๋าเงิน
│       ├── order/          # คำสั่งซื้อ
│       ├── shipping/       # ขนส่ง
│       ├── ticket/         # แจ้งปัญหา
│       ├── claim/          # เคลมสินค้า
│       └── notification/   # การแจ้งเตือน
└── generated/
    └── prisma/             # Prisma generated client
```

---

## API Endpoints

### Auth
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| POST | `/api/auth/register` | สมัครสมาชิก |
| POST | `/api/auth/login` | เข้าสู่ระบบ |
| POST | `/api/auth/logout` | ออกจากระบบ |

### User & KYC
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/users/me` | ดูโปรไฟล์ตัวเอง |
| PATCH | `/api/users/me` | แก้ไขโปรไฟล์ |
| POST | `/api/users/me/kyc` | ยื่น KYC |
| GET | `/api/admin/users` | ดู user ทั้งหมด (Admin) |
| PATCH | `/api/admin/users/:id/kyc` | อนุมัติ/ปฏิเสธ KYC (Admin) |

### Address
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/users/me/addresses` | ดูที่อยู่ทั้งหมด |
| POST | `/api/users/me/addresses` | เพิ่มที่อยู่ |
| PATCH | `/api/users/me/addresses/:id` | แก้ไขที่อยู่ |
| DELETE | `/api/users/me/addresses/:id` | ลบที่อยู่ |

### Category
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/categories` | ดูหมวดหมู่ทั้งหมด |
| POST | `/api/admin/categories` | เพิ่มหมวดหมู่ (Admin) |
| PATCH | `/api/admin/categories/:id` | แก้ไขหมวดหมู่ (Admin) |
| DELETE | `/api/admin/categories/:id` | ลบหมวดหมู่ (Admin) |

### Product
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/products` | ดูสินค้าทั้งหมด |
| GET | `/api/products/:id` | ดูสินค้าชิ้นเดียว |
| POST | `/api/products` | สร้างสินค้า (Seller) |
| PATCH | `/api/products/:id` | แก้ไขสินค้า (Seller) |
| DELETE | `/api/products/:id` | ลบสินค้า (Seller) |
| POST | `/api/products/:id/images` | อัปโหลดรูปสินค้า |

### Auction
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/auctions` | ดูการประมูลทั้งหมด |
| GET | `/api/auctions/:id` | ดูการประมูลชิ้นเดียว |
| POST | `/api/auctions` | สร้างการประมูล (Seller) |
| PATCH | `/api/auctions/:id` | แก้ไข (ก่อนเริ่ม) |
| PATCH | `/api/admin/auctions/:id/status` | เปลี่ยนสถานะ (Admin) |

### Bid
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| POST | `/api/auctions/:id/bids` | ประมูล (manual / auto-bid) |
| GET | `/api/auctions/:id/bids` | ดูประวัติ bid ของ auction |
| GET | `/api/users/me/bids` | ดูประวัติ bid ของตัวเอง |

### Wallet
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/wallet` | ดูยอดกระเป๋า |
| GET | `/api/wallet/transactions` | ดูประวัติ transaction |
| POST | `/api/wallet/deposit` | แจ้งเติมเงิน (แนบสลิป) |
| POST | `/api/wallet/withdraw` | แจ้งถอนเงิน |
| PATCH | `/api/admin/wallet/transactions/:id` | อนุมัติ/ปฏิเสธ deposit (Admin) |

### Order
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/orders` | ดู order ของตัวเอง |
| GET | `/api/orders/:id` | ดู order ชิ้นเดียว |
| PATCH | `/api/orders/:id/address` | เลือกที่อยู่จัดส่ง |
| PATCH | `/api/admin/orders/:id/status` | อัปเดตสถานะ (Admin) |
| PATCH | `/api/admin/orders/:id/tracking` | ใส่เลข tracking (Admin) |

### Shipping
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/shipping/carriers` | ดูรายชื่อขนส่ง |
| GET | `/api/shipping/carriers/:id/rates` | ดูอัตราค่าส่ง |
| POST | `/api/admin/shipping/carriers` | เพิ่มขนส่ง (Admin) |
| POST | `/api/admin/shipping/rates` | เพิ่มอัตราค่าส่ง (Admin) |

### Commission
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/admin/commission` | ดูอัตรา commission ปัจจุบัน (Admin) |
| POST | `/api/admin/commission` | ตั้งอัตราใหม่ (Admin) |

### Ticket
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/tickets` | ดู ticket ของตัวเอง |
| POST | `/api/tickets` | เปิด ticket |
| GET | `/api/admin/tickets` | ดู ticket ทั้งหมด (Admin) |
| PATCH | `/api/admin/tickets/:id/status` | อัปเดตสถานะ (Admin) |

### Claim
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| POST | `/api/orders/:id/claims` | เปิด claim |
| GET | `/api/orders/:id/claims` | ดู claim ของ order |
| PATCH | `/api/admin/claims/:id/status` | อนุมัติ/ปฏิเสธ (Admin) |

### Notification
| Method | Path | คำอธิบาย |
|--------|------|-----------|
| GET | `/api/notifications` | ดูการแจ้งเตือนทั้งหมด |
| PATCH | `/api/notifications/:id/read` | อ่านแจ้งเตือน |
| PATCH | `/api/notifications/read-all` | อ่านทั้งหมด |

---

## Role & Permission

| Role | สิทธิ์ |
|------|--------|
| BUYER | ประมูล, จัดการ order, wallet, ticket, claim |
| SELLER | สร้างสินค้า, สร้าง auction, ดู order ที่ขาย |
| ADMIN | จัดการทุกอย่าง, อนุมัติ KYC / deposit / claim |

---

## Real-time (WebSocket)

- Live bid price update เมื่อมีคนประมูลใหม่
- Outbid notification เมื่อถูกแซงราคา
- Auction countdown / status change
