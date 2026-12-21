# Mapala Logistik — Backend (Express + PostgreSQL)
Kontrak endpoint: lihat API.md pada proyek frontend.

## Setup
1. Pasang PostgreSQL, buat database:  `createdb -U postgres mapala_logistik`
2. Isi tabel: `psql -U postgres -d mapala_logistik -f schema.sql`
   (atau pgAdmin: klik kanan database > Query Tool > buka schema.sql > Run)
3. Salin `.env.example` menjadi `.env`, ganti `PASSWORD_POSTGRES` dan `JWT_SECRET`
4. `npm install` lalu `npm start`  -> http://localhost:4000

Akun admin awal: admin@mapala.ac.id / Admin12345!  (segera ganti)
Pendaftaran lewat form selalu menjadi role "member".
`CORS_ORIGIN` = alamat frontend yang boleh memanggil API (mis. http://localhost:3000).

## Pakai Supabase (PostgreSQL online)
1. Buat project di supabase.com, catat password database.
2. SQL Editor > New query > tempel isi `schema.sql` > Run.
3. Tombol **Connect** > tab Connection string > pilih **Session pooler** > salin URI-nya ke `DATABASE_URL`
   (ganti [YOUR-PASSWORD]; simbol khusus di password harus di-URL-encode, mis. @ = %40).
4. Tambahkan `DB_SSL=true` di `.env`, lalu `npm start`.
