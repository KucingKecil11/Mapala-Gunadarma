CREATE TABLE IF NOT EXISTS users(
  id SERIAL PRIMARY KEY, nama TEXT NOT NULL, alias TEXT, no_reg TEXT, instansi TEXT, wa TEXT,
  email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK(role IN('member','admin')),
  status TEXT NOT NULL DEFAULT 'aktif' CHECK(status IN('aktif','suspend')),
  created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS items(
  id SERIAL PRIMARY KEY, kode TEXT UNIQUE NOT NULL, nama TEXT NOT NULL, kategori TEXT,
  total INT NOT NULL DEFAULT 0, rusak INT NOT NULL DEFAULT 0, rak TEXT, spesifikasi TEXT);
CREATE TABLE IF NOT EXISTS loans(
  id SERIAL PRIMARY KEY, kode TEXT UNIQUE, user_id INT REFERENCES users(id),
  tujuan TEXT, lokasi TEXT, anggota TEXT, tgl_pinjam DATE NOT NULL, tgl_kembali DATE NOT NULL, tgl_kembali_aktual DATE,
  status TEXT NOT NULL DEFAULT 'menunggu' CHECK(status IN('menunggu','dipinjam','selesai','ditolak')),
  denda INT NOT NULL DEFAULT 0, catatan TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS loan_items(
  loan_id INT REFERENCES loans(id) ON DELETE CASCADE, item_id INT REFERENCES items(id),
  qty INT NOT NULL CHECK(qty>0), kondisi_kembali TEXT CHECK(kondisi_kembali IN('baik','kotor','rusak','hilang')),
  PRIMARY KEY(loan_id,item_id));
CREATE TABLE IF NOT EXISTS extensions(
  id SERIAL PRIMARY KEY, loan_id INT REFERENCES loans(id) ON DELETE CASCADE, tgl_baru DATE NOT NULL,
  alasan TEXT, status TEXT NOT NULL DEFAULT 'menunggu' CHECK(status IN('menunggu','disetujui','ditolak')),
  created_at TIMESTAMPTZ DEFAULT now());
CREATE SEQUENCE IF NOT EXISTS loan_seq START 1;
-- Data contoh (admin: admin@mapala.ac.id / Admin12345!)
INSERT INTO users(nama,email,password_hash,role,instansi) VALUES
 ('Bramantyo','admin@mapala.ac.id','$2b$10$7a7iYs1KDzgbr6XXetW68ONO./bZm8rAxasD/NXkTD/TWVWF3AkLi','admin','UKM Mapala Gunadarma') ON CONFLICT DO NOTHING;
INSERT INTO items(kode,nama,kategori,total,rusak,rak) VALUES
 ('MP-TEN-001','Tenda Dome 4P','Tenda & Shelter',10,0,'A-1'),
 ('MP-CAR-012','Carrier 60L Eiger Rhinos','Carrier & Ransel',8,0,'B-1'),
 ('MP-ROP-003','Tali Karmantel Statis 50m','Panjat Tebing',4,1,'C-1'),
 ('MP-CKM-008','Nesting DS-308 Cookset','Masak & Perangkat',12,0,'D-1') ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS idx_loans_user ON loans(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);
CREATE INDEX IF NOT EXISTS idx_loan_items_item ON loan_items(item_id);

-- Keamanan untuk Supabase: blokir akses lewat API publik Supabase (anon key).
-- Backend Express tetap bisa akses karena terhubung sebagai role postgres.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE extensions ENABLE ROW LEVEL SECURITY;

-- Pencatatan login (untuk monitoring)
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS login_log(
  id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE SET NULL, email TEXT,
  berhasil BOOLEAN NOT NULL, alasan TEXT, ip TEXT, created_at TIMESTAMPTZ DEFAULT now());
ALTER TABLE login_log ENABLE ROW LEVEL SECURITY;
