# Restaurant Search Application (Fullstack Assignment)

โปรเจกต์ค้นหาร้านอาหารพร้อมระบบ Cache และ UI ที่ทันสมัย พัฒนาด้วย **NestJS** (Backend) และ **Next.js** (Frontend)

## 📌 โครงสร้างโปรเจกต์ (Project Structure)

```text
fullstack-assignment/
├── backend/            # NestJS API, Prisma ORM, PostgreSQL ดึงและประมวลผลข้อมูล
├── frontend/           # Next.js (App Router), Tailwind CSS v4, Shadcn/UI (แสดงผล UI)
├── API_COLLECTION.md   # คู่มือและวิธีการทดสอบ API (Postman / cURL) <-- [มีรายละเอียดที่นี่]
└── docker-compose.yml  # ไฟล์สำหรับ Start Database (PostgreSQL) ผ่าน Docker
```

---

## 🚀 วิธีการรันโปรเจกต์ (Quick Start)

เพื่อให้ผู้ตรวจหรือคนในทีมสามารถรันโปรเจกต์ได้อย่างราบรื่น กรุณาดำเนินการตามขั้นตอนต่อไปนี้**เรียงตามลำดับอย่างเคร่งครัด**

### 1. ข้อกำหนดเบื้องต้น (Prerequisites) ก่อนรัน
จำเป็นต้องมี Tools เหล่านี้ในเครื่องของคุณ:
- **Bun** v1.3+ (แนะนำเพราะเร็วกว่า npm/yarn: `npm install -g bun` คร่าวๆ หรือใช้คำสั่งตาม [เว็บหลักของ Bun](https://bun.sh/))
- **Docker** & **Docker Compose** (ทำงานอยู่แบบ Background)

---

### 2. เริ่มต้นและจำลองฐานข้อมูล (Database Setup)

โปรเจกต์นี้ใช้ PostgreSQL รันโดย Docker
เปิด Terminal ใหม่ (อยู่ตำแหน่ง root directory ของโปรเจกต์)

```bash
docker compose up -d
```
หลังจากคำสั่งนี้เสร็จสิ้น Database จะรันขึ้นมาอยู่ที่ Port `5433` (ตรวจสอบได้ด้วย `docker ps`)

**📌 เครื่องมือจัดการ Database (pgAdmin)**
โปรเจกต์นี้มาพร้อมกับ pgAdmin สำหรับดูข้อมูลแบบ GUI:
- URL: `http://localhost:5050`
- Email: `admin@admin.com`
- Password: `admin123`

---

### 3. ตั้งค่าและรัน Backend

เปิด Terminal เปลี่ยนไปยังโฟลเดอร์ฝั่งของฐานข้อมูล/API (ต้องติดตั้ง Dependency, สร้าง Client และ รัน Seed ก่อน)

```bash
cd backend

# 3.1) คัดลอก Environment Variable (ใช้ค่าเริ่มต้นทั้งหมดในนั้น)
cp .env.example .env  # (หากใช้ Windows CMD ให้ใช้ copy .env.example .env)

# 3.2) ติดตั้ง Dependencies
bun install

# 3.3) สร้าง Prisma Client (หลีกเลี่ยง Type Error)
bunx prisma generate

# 3.4) ตั้งค่า Schema ของ Database ใหม่และ Seed ข้อมูลตัวอย่าง
bunx prisma migrate dev --name init
bun prisma/seed.ts

# 3.5) สตาร์ท Backend ด้วยโหมด Development (รันที่ port 4000)
bun run start:dev
```
เมื่อรันสำเร็จ จะปรากฏข้อความว่า Nest application กำลังทำงานที่ `http://localhost:4000`

**📚 การทดสอบ API (Postman / cURL)**
โปรเจกต์นี้ได้เตรียมคู่มือ API และตัวอย่างการยิง Request ไว้ให้คุณแล้ว
👉 ดูวิธีการส่ง API อย่างละเอียด หรือวิธีนำไปใช้ใน Postman ได้ที่: [API_COLLECTION.md](./API_COLLECTION.md)

---

### 4. ตั้งค่าและรัน Frontend

เปิด Terminal อีกหน้าต่าง แล้วไปยังโฟลเดอร์ฝั่งแสดงผล UI:

```bash
cd frontend

# 4.1) คัดลอก Environment Variable (เชื่อมไปที่ backend port 4000)
cp .env.example .env  # (หากใช้ Windows CMD ให้ใช้ copy .env.example .env)

# 4.2) ติดตั้ง Dependencies
bun install

# 4.3) สตาร์ท Web Application โหมด Development (รันที่ port 3000)
bun run dev
```

เปิด Browser แล้วไปที่ `http://localhost:3000` คุณจะเห็นหน้าค้นหาร้านอาหารพร้อมใช้งาน มี "Bang Sue" เป็นคำเริ่มต้นในการแสดงผล


---

## 🛠 ข้อมูลทางเทคนิคและจุดสำคัญของแอป (Technical Highlights)

### 📌 Backend (NestJS + Prisma)
- **Error Handling ปลอดภัย:** บีบ Exception ทั้งหมดผ่าน `GlobalExceptionFilter` ให้ออกมาเป็นโครงสร้าง `{ success, statusCode, message }` เหมือนกันเสมอ
- **Response Format มาตรฐาน:** ครอบ Response สำเร็จทุกตัวเข้า `TransformInterceptor`
- **Cache Strategy:** นำ Cached Keyword มาใช้จาก Database `SearchCache` ซึ่งมีการกำหนดวันหมดอายุเป็น `TTL 1 ชั่วโมง`. ถ้า Hit จะ Response อย่างรวดเร็ว และตอบใน attribute `source` ว่าเป็น `CACHE` หรือ `DATABASE`

### 📌 Frontend (Next.js + React Query)
- **Styling:** Tailwind CSS เวอร์ชัน 4 พร้อม Shadcn (UI New York Style) ใช้ตัวจัดการ Theme ที่สลับ (Dark/Light Mode) ได้ 
- **State Management:** นำ Data กลับมาด้วย `@tanstack/react-query` ช่วยในเรื่อง caching ในระดับของ Client และลด Request API ฝั่งเดียวกันแบบซ้ำซ้อน
- **Robust UI (Error Boundaries):** ระบบแสดง Loading Skeletons แบบแยกชิ้น (Grid) เมื่อยังดึงข้อมูลไม่สำเร็จ และมี Empty Component ตอบกลับผู้ใช้ในกรณีค้นคำที่ไม่มีอยู่จริง

---

## 🧪 การทดสอบ (Testing)

สำหรับการรันชุดทดสอบ Backend

```bash
cd backend
bun run test        # Unit Tests
bun run test:e2e    # End-to-End Tests
```

---

## ⚠️ ปัญหาและข้อจำกัด (Limitations & Known Issues)

- ข้อมูลร้านอาหาร (Database Seed) มีประมาณ 15 ร้านในพื้นที่ **"บางซื่อ"** เป็นหลัก (Mock Data) หากค้นหาจังหวัดไกลๆ อาจไม่แสดงข้อมูล
- CORS (Cross-Origin Resource Sharing) ปัจจุบันเปิดทุกช่องทาง `app.enableCors()` สำหรับการทดสอบ Development
