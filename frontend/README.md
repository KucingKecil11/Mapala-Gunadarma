# Mapala Logistik — Frontend (Next.js + React + Tailwind CSS)
14 halaman sesuai desain Figma "UIUX PPSI". Tanpa backend pun jalan (data contoh tersimpan di browser).

## Menjalankan
    npm install
    npm run dev        # http://localhost:3000
Di halaman login klik **Demo: Anggota** atau **Demo: Admin**
(atau login manual: demo@mapala.ac.id / demo12345, admin@mapala.ac.id / Admin12345!).

## Menyambung ke backend/Postgres
1. Salin `.env.example` menjadi `.env.local`, isi `NEXT_PUBLIC_API_BASE=http://alamat-backend`.
2. Kosongkan lagi untuk kembali ke data contoh. Kontrak endpoint ada di `API.md`.
(Semua pemanggilan lewat satu fungsi `api()` di `lib/api.js`, jadi kalau API temanmu berbeda, cukup ubah di situ.)

## Memasukkan logo & foto
- **Logo:** simpan sebagai `public/logo.png` → otomatis tampil di sidebar (anggota & admin) dan halaman login/daftar. Komponennya: `components/Logo.js`.
- **Foto alat (opsional):** `public/alat/<KODE>.jpg`, mis. `public/alat/MP-TEN-001.jpg`. Tanpa foto tampil gradien + ikon.

## Peta halaman
| Halaman | Route | File |
|---|---|---|
| Registrasi | /daftar | app/daftar/page.js |
| Login (tab Peminjam / Admin) | /login | app/login/page.js |
| Katalog & Ketersediaan | /katalog | app/katalog/page.js |
| Form Pengajuan Pinjam | /pinjam | app/pinjam/page.js |
| Status & Riwayat Saya (+ modal Perpanjangan) | /status | app/status/page.js |
| Beranda Admin | /admin | app/admin/page.js |
| Verifikasi Pinjaman & Perpanjangan | /admin/verifikasi | app/admin/verifikasi/page.js |
| Catat Pengembalian | /admin/pengembalian | app/admin/pengembalian/page.js |
| Kelola Data Alat | /admin/alat | app/admin/alat/page.js |
| Riwayat (+ modal detail audit) | /admin/riwayat | app/admin/riwayat/page.js |
| Laporan & Statistik | /admin/laporan | app/admin/laporan/page.js |
| Kelola Akun | /admin/akun | app/admin/akun/page.js |

Komponen bersama: `components/ui.js` (tombol, kartu, tabel, modal), `components/Shell.js` (sidebar + topbar), warna di `tailwind.config.js`.
