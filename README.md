# ระบบแจ้งซ่อมแผนกคอมพิวเตอร์

เชื่อมต่อ Supabase Project `repair-system` (ref: `jnoncwlvxhdbevjnkjpx`, region: Mumbai `ap-south-1`). ตาราง `profiles` และ `repairs` พร้อม RLS และ Supabase Auth

## เริ่มต้น
1. เปิดโฟลเดอร์ใน VS Code และใช้ Live Server หรือ static hosting (อย่าเปิดด้วย `file://`)
2. เปิด `register.html` สมัครด้วยอีเมลและรหัสผ่านอย่างน้อย 8 ตัวอักษร
3. หากต้องยืนยันอีเมล ให้กดลิงก์จากอีเมลก่อนเข้าสู่ระบบ
4. บัญชีใหม่ได้สิทธิ์ `tech` อัตโนมัติ
5. ตั้ง Admin: หลังสมัครและยืนยันอีเมล ให้เปิด Supabase Dashboard > SQL Editor แล้วรันคำสั่งนี้ โดยแทนอีเมลจริง

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
```

## สิทธิ์
- ผู้ใช้ที่เข้าสู่ระบบ: อ่าน/สร้าง/แก้ไขรายการซ่อม
- Admin: เพิ่มสิทธิ์ลบรายการและดูรายงาน
- ผู้ไม่เข้าสู่ระบบ: ไม่มีสิทธิ์อ่านหรือแก้ไขข้อมูล

ใช้เฉพาะ Publishable key ใน `config.js` ห้ามนำ Secret key หรือ service_role ไปไว้ในเว็บ ตั้งค่า Authentication > URL Configuration ให้ตรงกับ URL ที่เผยแพร่จริง และเพิ่ม URL ของ Live Server ใน Redirect URLs
