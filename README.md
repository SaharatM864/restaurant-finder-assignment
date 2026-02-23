# Restaurant Search Application (Fullstack Assignment)

โปรเจกต์ค้นหาร้านอาหารพร้อมระบบ Cache พัฒนาด้วย **NestJS** (Backend) และ **Next.js** (Frontend)

## 📌 โครงสร้างโปรเจกต์ (Project Structure)

```text
fullstack-assignment/
├── backend/            # NestJS API, Prisma ORM, PostgreSQL (ดึงและประมวลผลข้อมูล)
├── frontend/           # Next.js (App Router), Tailwind CSS v4, Shadcn/UI (ส่วนแสดงผล UI)
├── API_COLLECTION.md   # คู่มือและวิธีการทดสอบ API
└── docker-compose.yml  # ไฟล์สำหรับ Start Database (PostgreSQL) ผ่าน Docker
```

---

## 🚀 วิธีการรันโปรเจกต์ (Quick Start)

กรุณาดำเนินการตามขั้นตอนต่อไปนี้ตามลำดับ

### 1. ข้อกำหนดเบื้องต้น (Prerequisites)

ก่อนเริ่มต้น จำเป็นต้องมีเครื่องมือต่อไปนี้:

- **Bun** v1.3+ (ติดตั้งผ่าน `npm install -g bun` หรืออ้างอิงจาก [bun.sh](https://bun.sh/))
- **Docker** และ **Docker Compose** (สำหรับรัน Database)

---

### 2. ตั้งค่าฐานข้อมูล (Database Setup)

โปรเจกต์นี้ใช้ PostgreSQL รันผ่าน Docker
เปิด Terminal ที่ root directory ของโปรเจกต์:

```bash
docker compose up -d
```

หลังจากคำสั่งทำงานเสร็จสิ้น Database จะรันอยู่ที่ Port `5433` (ตรวจสอบด้วย `docker ps`)

**📌 เครื่องมือจัดการ Database (pgAdmin)**
โปรเจกต์นี้รวม pgAdmin ที่ตั้งค่าให้เชื่อมต่อกับฐานข้อมูลอัตโนมัติ:

- URL: `http://localhost:5050`
- Email ล็อกอิน: `admin@admin.com`
- Password ล็อกอิน: `admin123`
- _💡 หมายเหตุ: เมื่อล็อกอินเข้าสู่ระบบแล้ว ด้านซ้ายมือจะมีเซิร์ฟเวอร์ `Restaurant DB (Auto-Connected)` เตรียมไว้ให้ คุณสามารถดับเบิลคลิกและกรอกรหัสผ่าน `postgres` (หรือรหัส DB ที่ตั้งไว้) เพื่อดูข้อมูลได้ทันที_

---

### 3. ตั้งค่าและรัน Backend

เปิด Terminal เปลี่ยนไปยังโฟลเดอร์ `backend`:

```bash
cd backend

# 3.1 คัดลอก Environment Variable (ใช้ค่าเริ่มต้นตามไฟล์ example)
cp .env.example .env

# 3.2 ติดตั้ง Dependencies
bun install

# 3.3 สร้าง Prisma Client
bunx prisma generate

# 3.4 ตั้งค่า Schema ของ Database และ Seed ข้อมูลตัวอย่าง
# คำสั่งนี้จะทำการสร้างตารางในฐานข้อมูล และรันไฟล์ seed อาหารให้โดยอัตโนมัติ
bunx prisma migrate dev --name init

# 3.5 รัน Backend ในโหมด Development
bun run start:dev
```

_(ตัวเลือกเสริม)_ หากในอนาคตต้องการล้างข้อมูลเดิมและสร้างข้อมูลตัวอย่างใหม่ทั้งหมด ให้เพิ่มคำสั่งนี้ **(ต้องรันในโฟลเดอร์ `backend` เท่านั้น)**

```bash
bunx prisma db seed
```

เมื่อรันสำเร็จ Nest application จะรันอยู่ที่ `http://localhost:4000`

**📚 การทดสอบ API (Postman / cURL)**
สามารถดูวิธีการเรียก API และตัวอย่างการใช้งานได้ที่: [API_COLLECTION.md](./API_COLLECTION.md)

---

### 4. ตั้งค่าและรัน Frontend

เปิด Terminal ใหม่อีกหน้าต่าง แล้วไปยังโฟลเดอร์ `frontend`:

```bash
cd frontend

# 4.1 คัดลอก Environment Variable (เชื่อมต่อกับ backend port 4000)
cp .env.example .env

# 4.2 ติดตั้ง Dependencies
bun install

# 4.3 รัน Web Application ในโหมด Development
bun run dev
```

เปิด Browser ไปที่ `http://localhost:3000` จะแสดงหน้าค้นหาร้านอาหาร โดยใช้คำว่า "Bang Sue" เป็นค่าเริ่มต้น

---

## 🛠 ข้อมูลทางเทคนิคที่สำคัญ (Technical Highlights)

### 📌 Backend (NestJS + Prisma)

- **Error Handling:** จัดการ Exception ผ่าน `GlobalExceptionFilter` ทุก response ที่ error จะอยู่ในรูปแบบ `{ success, statusCode, message }` เสมอ
- **Response Format:** จัดรูปแบบ Response ที่สำเร็จผ่าน `TransformInterceptor` ทุก response จะอยู่ในรูปแบบ `{ success, statusCode, data }` เสมอ
- **Cache Strategy:** รายละเอียดอยู่ในหัวข้อ 📦 ระบบ Cache ด้านล่าง

### 📌 Frontend (Next.js + React Query)

- **Styling:** ใช้ Tailwind CSS ร่วมกับ Shadcn/UI รองรับ Dark/Light Mode
- **State Management:** ใช้ `@tanstack/react-query` จัดการ state ของ API calls ที่ฝั่ง client
- **Loading & Empty State:** แสดง Skeleton ระหว่างโหลดข้อมูล และแสดง Empty Component เมื่อไม่พบผลลัพธ์

---

## 📦 ระบบ Cache (Database-level Caching)

### หลักการทำงาน

ระบบ Cache ใช้ตาราง `SearchCache` ใน PostgreSQL เก็บผลลัพธ์การค้นหาที่เคยค้นแล้ว เพื่อลดการ query ซ้ำเมื่อผู้ใช้ค้นหาด้วยคำเดิม

**Flow การทำงาน:**

1. รับ keyword จาก request → normalize ด้วย `trim().toLowerCase()` (เช่น `"  Bang Sue  "` → `"bang sue"`)
2. ค้นหาใน `SearchCache` ว่ามี keyword นี้อยู่หรือไม่
3. **Cache Hit** — ถ้ามี และ `expiresAt` ยังไม่หมดอายุ → ส่งผลลัพธ์จาก Cache กลับทันที พร้อมระบุ `source: "CACHE"`
4. **Cache Miss** — ถ้าไม่มี หรือหมดอายุแล้ว → query จากตาราง `Restaurant` แล้วบันทึกผลลัพธ์ลง `SearchCache` พร้อมระบุ `source: "DATABASE"`

### โครงสร้างตาราง SearchCache

```prisma
model SearchCache {
  id        String   @id @default(uuid())
  keyword   String   @unique       // คำค้นหาที่ normalize แล้ว (ใช้เป็น key)
  results   Json                   // ผลลัพธ์ร้านอาหารที่ค้นพบ เก็บเป็น JSON
  expiresAt DateTime               // เวลาหมดอายุ (ปัจจุบัน + 1 ชั่วโมง)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### รายละเอียดที่ควรทราบ

| หัวข้อ                    | รายละเอียด                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **TTL (Time To Live)**    | 1 ชั่วโมง — หลังจากนี้ระบบจะ query ใหม่จาก Database                                                                        |
| **Keyword Normalization** | `trim().toLowerCase()` ทำให้ `"Bang Sue"`, `"bang sue"`, `"  BANG SUE  "` ใช้ cache เดียวกัน                               |
| **Upsert**                | ใช้ `upsert` เขียน cache — ถ้า keyword มีอยู่แล้ว (หมดอายุ) จะ update แทนสร้างใหม่                                         |
| **Cache ผลลัพธ์ว่าง**     | keyword ที่ค้นหาแล้วไม่พบร้านก็ถูก cache เพื่อไม่ให้ query ซ้ำ                                                             |
| **Graceful Degradation**  | ถ้าเขียน cache ล้มเหลว (เช่น DB เต็ม) ระบบจะ log warning แล้วส่งผลลัพธ์จาก Database กลับไปตามปกติ ไม่ทำให้ request ล้มเหลว |
| **Source Indicator**      | ทุก response จะระบุ `source: "DATABASE"` หรือ `"CACHE"` เพื่อให้ Frontend แสดงที่มาข้อมูลได้                               |

### ตำแหน่งโค้ดที่เกี่ยวข้อง

| ไฟล์                                                          | หน้าที่                                    |
| ------------------------------------------------------------- | ------------------------------------------ |
| `backend/prisma/schema.prisma`                                | กำหนดโครงสร้างตาราง `SearchCache`          |
| `backend/src/modules/restaurants/restaurants.service.ts`      | Logic ทั้งหมดของระบบ Cache (ตรวจ/เขียน/ลบ) |
| `backend/src/modules/restaurants/restaurants.service.spec.ts` | Unit tests 11 cases ครอบคลุมทุก flow       |
| `backend/test/restaurants.e2e-spec.ts`                        | E2E tests 6 cases ทดสอบกับ Database จริง   |

---

## 🧪 การทดสอบ (Testing)

```bash
cd backend
bun run test        # Unit Tests (ไม่ต้องใช้ Database)
bun run test:e2e    # E2E Tests (ต้องรัน Docker ก่อน)
```

### Unit Tests ที่ครอบคลุมระบบ Cache

| Test Case             | ทดสอบอะไร                                                           |
| --------------------- | ------------------------------------------------------------------- |
| Cache Hit             | ถ้า cache ยังไม่หมดอายุ → ส่งข้อมูลจาก cache, ไม่ query DB          |
| Cache Miss            | ถ้าไม่มี cache → query DB แล้วเขียน cache                           |
| Cache Expired         | ถ้า cache หมดอายุ → query DB ใหม่แล้ว update cache                  |
| Keyword Normalization | `"  Bang Sue  "` → ค้นหาด้วย `"bang sue"`                           |
| TTL ถูกต้อง           | `expiresAt` ห่างจากตอนบันทึก ~1 ชั่วโมง                             |
| DB Error              | ถ้า query DB ล้มเหลว → throw error ไปยัง client                     |
| Cache Write Failure   | ถ้าเขียน cache ล้มเหลว → ไม่ throw error, ส่งผลลัพธ์จาก DB กลับปกติ |
| Cache Empty Results   | keyword ที่ไม่มีผลลัพธ์ก็ต้อง cache                                 |
| Clean Expired Cache   | method ลบ cache ที่หมดอายุทำงานถูกต้อง                              |

### E2E Tests

| Test Case                 | ทดสอบอะไร                                         |
| ------------------------- | ------------------------------------------------- |
| ไม่ส่ง keyword → 400      | Validation ทำงาน                                  |
| keyword ว่าง → 400        | Validation ทำงาน                                  |
| ค้นหาครั้งแรก → DATABASE  | ได้ข้อมูลจาก DB และ response format ถูกต้อง       |
| ค้นหาครั้งที่ 2 → CACHE   | keyword เดิม ได้ข้อมูลจาก cache                   |
| Normalize keyword → CACHE | keyword ต่าง casing/whitespace ใช้ cache เดียวกัน |

---

## ⚠️ ปัญหาและข้อจำกัด (Limitations & Known Issues)

- ข้อมูลร้านอาหาร (Database Seed) ใช้ Mock Data เป็นร้านอาหารในพื้นที่ **บางซื่อ** เป็นหลัก หากค้นหาพื้นที่อื่นอาจไม่พบข้อมูล
- CORS ปัจจุบันเปิดรับทุก origin (`app.enableCors()`) เพื่อความสะดวกในการ Development
- Cache ที่หมดอายุจะยังค้างอยู่ใน `SearchCache` จนกว่าจะถูก update ด้วย keyword เดิม (มี method `cleanExpiredCache()` ไว้เรียกลบได้ แต่ยังไม่ได้ต่อกับ Cron Job)
