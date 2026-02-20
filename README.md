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
โปรเจกต์นี้รวม pgAdmin สำหรับจัดการฐานข้อมูลผ่าน GUI:
- URL: `http://localhost:5050`
- Email: `admin@admin.com`
- Password: `admin123`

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

*(ตัวเลือกเสริม)* หากในอนาคตต้องการล้างข้อมูลเดิมและสร้างข้อมูลตัวอย่างใหม่ทั้งหมด ให้เพิ่มคำสั่งนี้ **(ต้องรันในโฟลเดอร์ `backend` เท่านั้น)**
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
- **Error Handling:** จัดการ Exception ผ่าน `GlobalExceptionFilter` เพื่อให้ได้รูปแบบ `{ success, statusCode, message }` ที่คงที่เสมอ
- **Response Format:** จัดรูปแบบ Response ที่สำเร็จผ่าน `TransformInterceptor`
- **Cache Strategy:** นำข้อมูลคำค้นหาที่เคยค้นมาใช้งานจากตาราง `SearchCache` ใน Database โดยกำหนดอายุ Cache (TTL) ที่ 1 ชั่วโมง ระบบจะระบุผ่าน attribute `source` ว่าเป็น `CACHE` หรือ `DATABASE`

### 📌 Frontend (Next.js + React Query)
- **Styling:** ใช้ Tailwind CSS ร่วมกับ Shadcn/UI รองรับการเปลี่ยน Theme (Dark/Light Mode)
- **State Management:** จัดการข้อมูลด้วย `@tanstack/react-query` สำหรับทำ Caching ระดับ Client และลดการเรียก API ซ้ำซ้อน
- **Error Boundaries & Loading:** แสดงผล Loading Skeletons ระหว่างรอข้อมูล และแสดง Empty Component เมื่อไม่พบผลลัพธ์การค้นหา

---

## 🧪 การทดสอบ (Testing)

การรันชุดทดสอบของ Backend

```bash
cd backend
bun run test        # Unit Tests
bun run test:e2e    # End-to-End Tests
```

---

## ⚠️ ปัญหาและข้อจำกัด (Limitations & Known Issues)

- ข้อมูลร้านอาหาร (Database Seed) ใช้ Mock Data เป็นร้านอาหารในพื้นที่ **บางซื่อ** เป็นหลัก หากค้นหาพื้นที่อื่นอาจไม่พบข้อมูล
- CORS (Cross-Origin Resource Sharing) ปัจจุบันตั้งค่าเปิดรับทุกช่องทาง (`app.enableCors()`) เพื่อความสะดวกในการ Development
