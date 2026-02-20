# แหล่งรวมรูปแบบการเรียกใช้งาน API (API Collection)

เอกสารนี้รวบรวม Request ที่จำเป็นสำหรับการทดสอบระบบ Restaurant Search Application สามารถใช้คำสั่ง **cURL** ด้านล่าง หรือนำข้อมูลไปสร้าง Request ในแอปพลิเคชันอย่าง **Postman**, **Insomnia**, หรือ **Thunder Client** ได้

## Base URL
โดยค่าเริ่มต้น Backend จะทำงานที่:
```text
http://localhost:4000
```

---

## 1. ค้นหาร้านอาหาร (Search Restaurants)

ดึงข้อมูลร้านอาหารตามคำค้นหา (keyword) 
**หมายเหตุ:** สามารถระบุ Keyword เป็นตัวพิมพ์เล็กหรือใหญ่ก็ได้ (Case-insensitive)

### HTTP Request
- **Method:** `GET`
- **Endpoint:** `/api/restaurants`
- **Query Parameters:**
  - `keyword` (string, required): คำที่ใช้ค้นหา เช่น `Bang Sue`, `noodle`, `seafood`

### 📝 ตัวอย่าง cURL

**ค้นหาคำว่า "Bang Sue"**
```bash
curl --location --request GET 'http://localhost:4000/api/restaurants?keyword=Bang%20Sue'
```

**ค้นหาคำว่า "noodle"**
```bash
curl --location --request GET 'http://localhost:4000/api/restaurants?keyword=noodle'
```

### 📩 ตัวอย่างข้อมูลตอบกลับ (Success Response - 200 OK)

ข้อมูลอยู่ในรูปแบบ ApiResponse มาตรฐาน ทุก response จะระบุ `source` ว่าดึงข้อมูลมาจาก Database โดยตรง หรือจาก Cache:
- `"DATABASE"` — ค้นหาจากตาราง Restaurant แล้วบันทึกลง Cache ไว้ (ครั้งแรกที่ค้นหาคำนี้ หรือ Cache หมดอายุแล้ว)
- `"CACHE"` — ดึงจาก Cache โดยไม่ query Database ซ้ำ (ค้นหาคำเดิมภายใน 1 ชั่วโมง)

```json
{
    "success": true,
    "statusCode": 200,
    "message": "Operation successful",
    "data": {
        "source": "DATABASE", // หรือ "CACHE"
        "data": [
            {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "name": "Bang Sue Grand Noodle",
                "description": "Famous boat noodles near the new central station",
                "address": "Bang Sue, Bangkok 10800",
                "imageUrl": "https://images.unsplash.com/...",
                "rating": 4.5,
                "lat": 13.8041,
                "lng": 100.5398,
                "createdAt": "2024-05-18T10:30:00.000Z",
                "updatedAt": "2024-05-18T10:30:00.000Z"
            }
        ]
    }
}
```

### ❌ ตัวอย่าง Error (Bad Request - 400)

กรณีที่ไม่ส่ง Query parameter `keyword` เข้ามา จะได้รับผลลัพธ์ดังนี้:

```json
{
    "success": false,
    "statusCode": 400,
    "message": "Keyword query parameter is required",
    "errors": null,
    "timestamp": "2024-05-18T12:00:00.000Z",
    "path": "/api/restaurants"
}
```

---

## 🚀 วิธีนำเข้า API Collection (สำหรับ Postman)

โปรเจกต์นี้รวมไฟล์ **Postman Collection** เพื่อความสะดวกในการทดสอบ มีวิธีการใช้งาน 2 วิธี:

### วิธีที่ 1: นำเข้าไฟล์ Collection ประกอบ (แนะนำ)
1. เปิดโปรแกรม Postman
2. กดปุ่ม **Import**
3. เลือกไฟล์ `backend/docs/collection.json` 
4. โฟลเดอร์ API สำหรับการทดสอบจะปรากฏขึ้น พร้อมใช้งาน

### วิธีที่ 2: รันคำสั่งสร้าง Collection (Generate via Script)
หากมีการแก้ไข API Specification (spec.yaml) ในภายหลัง สามารถ Generate ไฟล์ Collection ใหม่ได้อัตโนมัติ:

1. เปิด Terminal ที่ระดับ root directory ของโปรเจกต์
2. รันคำสั่งสร้าง Collection:
   ```bash
   bun run generate
   ```
   *หมายเหตุ: สคริปต์จะอ่านโครงสร้าง API จาก `backend/docs/spec.yaml` และเขียนไฟล์ `backend/docs/collection.json` ให้โดยอัตโนมัติ*
