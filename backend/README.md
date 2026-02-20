# Backend — Restaurant Search API

## เทคโนโลยีที่ใช้ (Tech Stack)

| เทคโนโลยี | เวอร์ชัน | วัตถุประสงค์ |
|-----------|---------|-------------|
| **NestJS** | 11.x | Web Framework (Node.js) |
| **TypeScript** | 5.x | Type-safe JavaScript |
| **Prisma** | 7.x | ORM + Database Migration |
| **PostgreSQL** | 15 | Relational Database |
| **Bun** | 1.3+ | JavaScript Runtime & Package Manager |
| **Jest** | 30.x | Unit Testing Framework |
| **Docker Compose** | — | Database container orchestration |

## สถาปัตยกรรม (Architecture)

```
backend/
├── prisma/                 # Database Schema & Seed Data
├── src/
│   ├── common/
│   │   ├── filters/        # Global Exception Filter
│   │   ├── interceptors/   # Response Transform Interceptor
│   │   ├── interfaces/     # API Response Interface
│   │   └── prisma/         # Prisma Module & Service (Global)
│   └── modules/
│       └── restaurants/    # Restaurant Module (Controller + Service)
└── test/                   # E2E Tests
```

## วิธีการติดตั้ง (Setup)

### ข้อกำหนดเบื้องต้น (Prerequisites)

- [Bun](https://bun.sh/) v1.3+
- [Docker](https://www.docker.com/) & Docker Compose

### ขั้นตอน

1. **Clone โปรเจกต์ และเข้าไปที่โฟลเดอร์ backend**

   ```bash
   cd backend
   ```

2. **ติดตั้ง Dependencies**

   ```bash
   bun install
   ```

3. **ตั้งค่า Environment Variables**

   ```bash
   cp .env.example .env
   ```

   จากนั้นแก้ไขค่าใน `.env` ตามต้องการ:

   | ตัวแปร | คำอธิบาย | ค่าเริ่มต้น |
   |--------|---------|------------|
   | `DATABASE_URL` | Connection string ของ PostgreSQL | `postgresql://postgres:postgres@localhost:5433/restaurant_db?schema=public` |
   | `PORT` | Port ที่ Backend จะรัน | `4000` |

4. **เริ่มต้น Database ด้วย Docker Compose** (รันจาก root ของโปรเจกต์)

   ```bash
   cd ..
   docker compose up -d
   cd backend
   ```

5. **รัน Database Migration**

   ```bash
   bunx prisma migrate dev
   ```

6. **Seed ข้อมูลตัวอย่าง (Mock Data)**

   ```bash
   bunx prisma db seed
   ```

## วิธีการรันโปรเจกต์

```bash
# โหมด Development (Hot Reload)
bun run start:dev

# โหมด Production
bun run build
bun run start:prod
```

เมื่อรันสำเร็จ API จะพร้อมใช้งานที่ `http://localhost:4000`

## API Endpoints

### ค้นหาร้านอาหาร

```
GET /restaurants?keyword={keyword}
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `keyword` | string | ✅ | คำค้นหา (ค่าเริ่มต้น Frontend: "Bang Sue") |

**Response สำเร็จ (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation successful",
  "data": {
    "source": "DATABASE | CACHE",
    "data": [
      {
        "id": "uuid",
        "name": "ชื่อร้าน",
        "description": "รายละเอียด",
        "address": "ที่อยู่",
        "imageUrl": "URL รูปภาพ",
        "rating": 4.5,
        "lat": 13.8041,
        "lng": 100.5398
      }
    ]
  }
}
```

**Response ผิดพลาด (400):**

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Keyword query parameter is required",
  "errors": null,
  "timestamp": "2026-02-20T09:00:00.000Z",
  "path": "/restaurants"
}
```

## ระบบ Cache

- **ประเภท:** Database-backed Cache (ตาราง `SearchCache`)
- **TTL:** 1 ชั่วโมง — ผลลัพธ์จะถูก cache ไว้ 1 ชั่วโมง หลังหมดอายุจะ query ใหม่จาก Database
- **กลไก:** เมื่อค้นหาคำซ้ำ → ดึงจาก Cache (source: `CACHE`), ถ้าไม่มีหรือหมดอายุ → query จาก DB แล้วบันทึก Cache ใหม่ (source: `DATABASE`)
- **Keyword Normalization:** trim + toLowerCase เพื่อให้ "Bang Sue", "bang sue", "  BANG SUE  " ใช้ cache เดียวกัน

## วิธีการทดสอบ

```bash
# รัน Unit Tests
bun run test

# รัน Tests พร้อม Coverage Report
bun run test:cov

# รัน E2E Tests
bun run test:e2e
```

## ปัญหาและข้อจำกัดที่ทราบ (Known Issues / Limitations)

1. **ข้อมูลเป็น Mock Data** — ไม่ได้ดึงจาก Public API ภายนอก (เช่น Google Places) ข้อมูลร้านอาหารเป็นข้อมูลจำลอง 15 ร้านในพื้นที่บางซื่อ
2. **Cache ไม่สามารถ Invalidate ด้วยตนเอง** — ยังไม่มี Endpoint สำหรับล้าง Cache ต้องรอให้ TTL หมดอายุ (1 ชั่วโมง) เท่านั้น
3. **ผลลัพธ์จำกัดที่ 10 รายการ** — `findMany` ใช้ `take: 10` ยังไม่มีระบบ Pagination
4. **CORS เปิดแบบไม่จำกัด Origin** — `app.enableCors()` ไม่ได้ระบุ Origin ที่อนุญาต เหมาะสำหรับ Development เท่านั้น
