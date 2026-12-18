-- Mendaftarkan admin OSIS (jalankan di SQL Editor SETELAH schema.sql).
-- 1) Buat akun di Authentication > Users > Add user:
--    isi email + password yang kuat (min. 14 karakter), centang "Auto Confirm User".
-- 2) Ganti email di bawah dengan email tadi, lalu jalankan.
insert into admins(user_id)
select id from auth.users where email = 'GANTI_DENGAN_EMAIL_ADMIN'
on conflict do nothing;

-- Mencabut hak admin:
-- delete from admins where user_id = (select id from auth.users where email = 'email-admin');
