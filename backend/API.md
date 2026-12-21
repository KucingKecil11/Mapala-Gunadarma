# Kontrak API (untuk tim backend)
Frontend memanggil `API_BASE + '/api' + path` (isi `API_BASE` di bagian atas `<script>` pada index.html). Header: `Authorization: Bearer <token>`, body JSON. Error: HTTP 4xx/5xx dengan `{"error":"pesan"}`; 401 = kembali ke login.

| Method & path | Body | Respons |
|---|---|---|
| POST /login | email, password | `{token, user:{id,nama,role:"member"\|"admin"}}` |
| POST /register | nama, alias, no_reg, instansi, wa, email, password | sama seperti login |
| GET /items | – | `[{id,kode,nama,kategori,total,rusak,rak,dipinjam,tersedia}]` |
| POST /items, PUT /items/:id, DELETE /items/:id | kode,nama,kategori,total,rak | objek item / `{ok:1}` (admin) |
| GET /loans | – | `[{id,kode,peminjam,instansi,tujuan,lokasi,tgl_pinjam,tgl_kembali,status:"menunggu\|dipinjam\|selesai\|ditolak",terlambat,denda,alat:[{item_id,nama,qty,kondisi}],perpanjangan:[{id,tgl_baru,alasan}]}]` (member: miliknya; admin: semua) |
| POST /loans | items:[{item_id,qty}], tgl_pinjam, tgl_kembali, tujuan, lokasi | loan baru (cek stok) |
| POST /loans/:id/decision | action: "approve"\|"reject" | loan (admin) |
| POST /loans/:id/return | items:[{item_id,kondisi:"baik\|kotor\|rusak\|hilang"}] | loan selesai + denda (admin) |
| POST /loans/:id/extend | tgl_baru, alasan | perpanjangan |
| POST /extensions/:id/decision | action | perpanjangan (admin) |
| GET /stats | – | `{menunggu,dipinjam,terlambat,perpanjangan,total_loans,total_alat,total_denda}` (admin) |
| GET /users, PATCH /users/:id/status | status: "aktif"\|"suspend" | daftar user / `{ok:1}` (admin) |
