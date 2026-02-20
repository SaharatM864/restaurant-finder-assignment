# Restaurant Search Application (Fullstack Assignment)

โปรเจกต์ค้นหาร้านอาหารพร้อมระบบ Cache และ UI ที่ทันสมัย พัฒนาด้วย NestJS (Backend) และ Next.js (Frontend)

## โครงสร้างโปรเจกต์ (Project Structure)

```
fullstack-assignment/
├── backend/            # NestJS API + Prisma + PostgreSQL
├── frontend/           # Next.js + Tailwind CSS + Shadcn UI
└── docker-compose.yml  # Database services
```

---

## วิธีการรันโปรเจกต์ (Quick Start)

### 1. ข้อกำหนดเบื้องต้น (Prerequisites)

- [Bun](https://bun.sh/) v1.3+
- [Docker](https://www.docker.com/) & Docker Compose

### 2. เริ่มต้นฐานข้อมูล (Database Setup)

รันคำสั่งที่ root ของโปรเจกต์:

```bash
docker compose up -d
```

### 3. ตั้งค่าและรัน Backend

```bash
cd backend
cp .env.example .env
bun install
bunx prisma migrate dev
bunx prisma db seed
bun run start:dev
```

API จะพร้อมใช้งานที่ `http://localhost:4000`

### 4. ตั้งค่าและรัน Frontend

เปิด Terminal ใหม่:

```bash
cd frontend
cp .env.example .env
bun install
bun run dev
```

เข้าชมเว็บไซต์ได้ที่ `http://localhost:3000`

---

## ข้อมูลทางเทคนิค (Technical Details)

### Backend API

- **Framework:** NestJS 11.x
- **ORM:** Prisma 7.x
- **Database:** PostgreSQL 15
- **Caching:** ระบบ Cache ในตัว (Database-backed) พร้อม TTL 1 ชั่วโมง
- **Endpoints:**
  - `GET /restaurants?keyword={name}` ค้นหาร้านอาหาร

### Frontend

- **Framework:** Next.js (App Router)
- **Styling:** Tailwind CSS + Shadcn UI
- **Components:** รองรับการค้นหาแบบ Real-time, แสดงผลแบบ Card และ Skeleton Loading

---

## การทดสอบ (Testing)

### Backend

```bash
cd backend
bun run test        # Unit Tests
bun run test:e2e    # E2E Tests
```

---

## ปัญหาและข้อจำกัด (Limitations)

- ข้อมูลร้านอาหารเป็นข้อมูลทางสถิติ (Mock Data) 15 ร้านในพื้นที่บางซื่อ
- CORS เปิดกว้างสำหรับใช้งานใน Development
