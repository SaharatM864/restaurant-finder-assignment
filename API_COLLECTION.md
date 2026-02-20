# แหล่งรวมรูปแบบการเรียกใช้งาน API (API Collection)

เอกสารนี้รวบรวม Request ที่จำเป็นสำหรับการทดสอบระบบ Restaurant Search Application คุณสามารถใช้คำสั่ง **cURL** ด้านล่าง หรือนำข้อมูลไปสร้าง Request ในโปรแกรมอย่าง **Postman**, **Insomnia**, หรือ **Thunder Client** ได้เลย

## Base URL
โดยค่าเริ่มต้น Backend จะรันอยู่ที่:
```text
http://localhost:4000
```

---

## 1. ค้นหาร้านอาหาร (Search Restaurants)

ดึงข้อมูลร้านอาหารตามคำค้นหาที่เป็น Keyword (ชื่อร้าน, ย่าน, ประเภทอาหาร) 
**หมายเหตุ:** ระบุ Keyword เป็นตัวพิมพ์เล็กหรือใหญ่ก็ได้ (Case-insensitive)

### HTTP Request
- **Method:** `GET`
- **Endpoint:** `/restaurants`
- **Query Parameters:**
  - `keyword` (string, required): คำที่ใช้ค้นหา เช่น `Bang Sue`, `noodle`, `seafood`

### 📝 ตัวอย่าง cURL (ทดสอบผ่าน Terminal)

**ค้นหาคำว่า "Bang Sue"**
```bash
curl --location --request GET 'http://localhost:4000/restaurants?keyword=Bang%20Sue'
```

**ค้นหาคำว่า "noodle"**
```bash
curl --location --request GET 'http://localhost:4000/restaurants?keyword=noodle'
```

### 📩 ตัวอย่างข้อมูลตอบกลับ (Success Response - 200 OK)

ข้อมูลถูกครอบไว้ด้วย ApiResponse Format มาตรฐาน และจะระบุ `source` เพื่อให้รู้ว่าได้ข้อมูลมาจากตารางจริงหรือจาก Cache 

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
            // ... ร้านอื่นๆ ...
        ]
    }
}
```

### ❌ ตัวอย่าง Error (Bad Request - 400)

กรณีที่ไม่ส่ง Query parameter `keyword` เข้ามา หรือส่งเป็นค่าว่าง

```json
{
    "success": false,
    "statusCode": 400,
    "message": "Keyword query parameter is required",
    "errors": null,
    "timestamp": "2024-05-18T12:00:00.000Z",
    "path": "/restaurants"
}
```

---

## 🚀 วิธีตั้งค่าใน Postman (อย่างเร็ว)
หากคุณไม่คุ้นเคยกับ cURL คุณสามารถสร้าง Request ใน Postman ได้ตรงๆ ดังนี้:
1. กด **New** > **HTTP Request**
2. เลือก Method เป็น **GET**
3. ช่อง URL กรอก `http://localhost:4000/restaurants`
4. แถบ Params (Query Params) เพิ่ม:
   - Key: `keyword`
   - Value: `Bang Sue`
5. กดปุ่ม **Send** เพื่อดูผลลัพธ์
