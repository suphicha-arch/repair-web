# ระบบแจ้งซ่อมแผนกคอมพิวเตอร์

เชื่อมต่อฐานข้อมูล Supabase Project `repair-system` (`jnoncwlvxhdbevjnkjpx`) โดยใช้ตาราง `users` และ `password_hash` (bcrypt ผ่าน pgcrypto) ไม่ใช้ Supabase Auth ในการเข้าสู่ระบบของเว็บไซต์

## เริ่มต้นใช้งาน
1. แตกไฟล์ ZIP แล้วเปิดโฟลเดอร์ `repair-web` ด้วย VS Code
2. ติดตั้งส่วนขยาย Live Server
3. เปิด `register.html` ด้วย Live Server
4. สมัครบัญชีผู้ดูแลระบบเริ่มต้นด้วยชื่อผู้ใช้ `admin123` และรหัสผ่าน `123456`
5. เปิด Supabase Dashboard > SQL Editor แล้วรันคำสั่งเลื่อนสิทธิ์บัญชีแรกเป็น Admin:

```sql
UPDATE public.users
SET role = 'admin'
WHERE lower(username) = lower('admin123');
```

6. กลับไปหน้าเข้าสู่ระบบ แล้วเข้าสู่ระบบด้วย `admin123` / `123456`
7. บัญชีที่สมัครภายหลังจะได้สิทธิ์ `tech` โดยอัตโนมัติ

> รหัสผ่าน `123456` เป็นรหัสผ่านเริ่มต้นที่เดาง่ายมาก ควรเปลี่ยนเป็นรหัสผ่านที่คาดเดายากก่อนใช้งานจริง

## โครงสร้างข้อมูล
- `public.users`: `id`, `username` (unique), `password_hash`, `role` (`admin` หรือ `tech`), `created_at`
- `public.repairs`: `id`, `created_at`, `reporter`, `room`, `device`, `problem`, `status`, `note` และ `created_by_user_id`
- `private.user_sessions`: เก็บค่า hash ของ session token และวันหมดอายุ ไม่เปิดให้อ่านจากเว็บโดยตรง

รหัสผ่านถูก hash ด้วย bcrypt (pgcrypto) ก่อนบันทึก ไม่มีการเก็บรหัสผ่านแบบข้อความธรรมดา ส่วนการเรียกใช้งานฐานข้อมูลทำผ่าน RPC ที่ตรวจสอบ session token ทุกครั้ง

## สิทธิ์
- Admin: ดู/เพิ่ม/แก้ไขสถานะและบันทึกงาน/ลบงาน/ดูรายงาน
- Tech: ดู/เพิ่ม/แก้ไขสถานะและบันทึกงาน แต่ลบงานและดูรายงานไม่ได้

## เมนู
- ภาพรวม: สรุปจำนวนงานตามสถานะและงานล่าสุด
- แจ้งซ่อม: กรอกผู้แจ้ง ห้อง อุปกรณ์ และอาการเสีย
- รายการซ่อม: ค้นหาและกรองตามสถานะ
- รายละเอียด: เปลี่ยนสถานะและบันทึกผลการซ่อม
- รายงาน: เฉพาะ Admin สามารถดูสรุปและพิมพ์รายงาน

## สถานะงาน
`รอดำเนินการ` → `กำลังซ่อม` → `รออะไหล่` → `ซ่อมเสร็จ`

ใช้เฉพาะ Supabase Publishable Key ใน `config.js` ห้ามนำ Secret Key หรือ service_role key ไปไว้ในเว็บไซต์
