require("dotenv").config();
const express = require("express"),
  { Pool } = require("pg"),
  bcrypt = require("bcryptjs"),
  jwt = require("jsonwebtoken");
const { types } = require("pg");
types.setTypeParser(1082, (v) => v);
types.setTypeParser(20, (v) => parseInt(v, 10));
types.setTypeParser(1700, (v) => parseFloat(v));
const db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  }),
  app = express(),
  SECRET = process.env.JWT_SECRET || "dev";
app.use((q, s, n) => {
  s.header("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");
  s.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  s.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  if (q.method === "OPTIONS") return s.sendStatus(204);
  n();
});
app.use(express.json());
app.use(express.static("public"));
const wrap = (f) => (q, s) =>
  f(q, s).catch((e) => {
    console.error(e);
    s.status(e.code ? 400 : 500).json({ error: e.message });
  });
const DEMO = process.env.DEV_NO_AUTH === "true",
  demoUsers = {};
const auth = (admin) => (q, s, n) => {
  try {
    if (DEMO) {
      q.user =
        demoUsers[q.headers["x-demo-role"] === "admin" ? "admin" : "member"];
      if (!q.user) throw 0;
    } else
      q.user = jwt.verify((q.headers.authorization || "").slice(7), SECRET);
    if (admin && q.user.role !== "admin")
      return s.status(403).json({ error: "Khusus admin" });
    n();
  } catch {
    s.status(401).json({ error: "Belum login" });
  }
};
app.get("/api/config", (q, s) => s.json({ demo: DEMO }));
const A = auth(false),
  ADM = auth(true),
  DENDA_HARI = 15000;
const tok = (u) =>
  jwt.sign({ id: u.id, role: u.role, nama: u.nama }, SECRET, {
    expiresIn: "12h",
  });

app.post(
  "/api/register",
  wrap(async (q, s) => {
    const b = q.body;
    if (!b.nama || !b.email || (b.password || "").length < 8)
      throw Object.assign(
        new Error("Nama, email, dan kata sandi (min 8) wajib"),
        { code: 1 },
      );
    const r = await db.query(
      "INSERT INTO users(nama,alias,no_reg,instansi,wa,email,password_hash) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [
        b.nama,
        b.alias,
        b.no_reg,
        b.instansi,
        b.wa,
        b.email,
        await bcrypt.hash(b.password, 10),
      ],
    );
    s.json({
      token: tok(r.rows[0]),
      user: { id: r.rows[0].id, nama: r.rows[0].nama, role: "member" },
    });
  }),
);
const logLogin = async (q, r, ok, why) => {
  try {
    const ip = q.headers["x-forwarded-for"] || q.socket.remoteAddress;
    await db.query(
      "INSERT INTO login_log(user_id,email,berhasil,alasan,ip) VALUES($1,$2,$3,$4,$5)",
      [r?.id || null, q.body.email, ok, why || null, ip],
    );
    if (ok && r)
      await db.query("UPDATE users SET last_login=now() WHERE id=$1", [r.id]);
    console.log(
      `[LOGIN] ${new Date().toISOString()} ${q.body.email} ${ok ? "BERHASIL" : "GAGAL (" + why + ")"}`,
    );
  } catch (e) {
    console.error("Catat login gagal:", e.message);
  }
};
app.post(
  "/api/login",
  wrap(async (q, s) => {
    const r = (
      await db.query("SELECT * FROM users WHERE email=$1", [q.body.email])
    ).rows[0];
    if (!r || !(await bcrypt.compare(q.body.password || "", r.password_hash))) {
      await logLogin(q, r, false, "email atau sandi salah");
      throw Object.assign(new Error("Email atau kata sandi salah"), {
        code: 1,
      });
    }
    if (r.status === "suspend") {
      await logLogin(q, r, false, "akun disuspend");
      throw Object.assign(new Error("Akun disuspend"), { code: 1 });
    }
    await logLogin(q, r, true);
    s.json({ token: tok(r), user: { id: r.id, nama: r.nama, role: r.role } });
  }),
);

const itemSql = `SELECT i.*, i.total-i.rusak-COALESCE((SELECT SUM(li.qty) FROM loan_items li JOIN loans l ON l.id=li.loan_id WHERE li.item_id=i.id AND l.status='dipinjam'),0) AS tersedia,
 COALESCE((SELECT SUM(li.qty) FROM loan_items li JOIN loans l ON l.id=li.loan_id WHERE li.item_id=i.id AND l.status='dipinjam'),0) AS dipinjam FROM items i`;
app.get(
  "/api/items",
  A,
  wrap(async (q, s) =>
    s.json((await db.query(itemSql + " ORDER BY kode")).rows),
  ),
);
app.post(
  "/api/items",
  ADM,
  wrap(async (q, s) => {
    const b = q.body;
    s.json(
      (
        await db.query(
          "INSERT INTO items(kode,nama,kategori,total,rusak,rak,spesifikasi) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
          [
            b.kode,
            b.nama,
            b.kategori,
            b.total || 0,
            b.rusak || 0,
            b.rak,
            b.spesifikasi,
          ],
        )
      ).rows[0],
    );
  }),
);
app.put(
  "/api/items/:id",
  ADM,
  wrap(async (q, s) => {
    const b = q.body;
    s.json(
      (
        await db.query(
          "UPDATE items SET nama=$1,kategori=$2,total=$3,rusak=$4,rak=$5,spesifikasi=$6 WHERE id=$7 RETURNING *",
          [
            b.nama,
            b.kategori,
            b.total,
            b.rusak,
            b.rak,
            b.spesifikasi,
            q.params.id,
          ],
        )
      ).rows[0],
    );
  }),
);
app.delete(
  "/api/items/:id",
  ADM,
  wrap(async (q, s) => {
    await db.query("DELETE FROM items WHERE id=$1", [q.params.id]);
    s.json({ ok: 1 });
  }),
);

const loanSql = `SELECT l.*,u.nama peminjam,u.no_reg,u.instansi,(l.status='dipinjam' AND l.tgl_kembali<CURRENT_DATE) terlambat,
 (SELECT json_agg(json_build_object('item_id',i.id,'nama',i.nama,'qty',li.qty,'kondisi',li.kondisi_kembali)) FROM loan_items li JOIN items i ON i.id=li.item_id WHERE li.loan_id=l.id) alat,
 (SELECT json_agg(e) FROM extensions e WHERE e.loan_id=l.id AND e.status='menunggu') perpanjangan
 FROM loans l JOIN users u ON u.id=l.user_id`;
app.get(
  "/api/loans",
  A,
  wrap(async (q, s) => {
    const own = q.user.role !== "admin";
    s.json(
      (
        await db.query(
          loanSql +
            (own ? " WHERE l.user_id=$1" : " WHERE $1::int IS NULL") +
            " ORDER BY l.created_at DESC",
          [own ? q.user.id : null],
        )
      ).rows,
    );
  }),
);
app.post(
  "/api/loans",
  A,
  wrap(async (q, s) => {
    const b = q.body,
      c = await db.connect();
    try {
      await c.query("BEGIN");
      if (!b.items?.length || b.tgl_kembali < b.tgl_pinjam)
        throw Object.assign(new Error("Alat/tanggal tidak valid"), { code: 1 });
      for (const it of b.items) {
        const r = (await c.query(itemSql + " WHERE i.id=$1", [it.item_id]))
          .rows[0];
        if (!r || r.tersedia < it.qty)
          throw Object.assign(
            new Error(
              `Stok ${r?.nama || ""} tidak cukup (tersedia ${r?.tersedia || 0})`,
            ),
            { code: 1 },
          );
      }
      const n = (await c.query("SELECT nextval('loan_seq') n")).rows[0].n,
        kode = `REQ-${new Date().getFullYear()}-${String(n).padStart(3, "0")}`;
      const l = (
        await c.query(
          "INSERT INTO loans(kode,user_id,tujuan,lokasi,anggota,tgl_pinjam,tgl_kembali) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
          [
            kode,
            q.user.id,
            b.tujuan,
            b.lokasi,
            b.anggota,
            b.tgl_pinjam,
            b.tgl_kembali,
          ],
        )
      ).rows[0];
      for (const it of b.items)
        await c.query(
          "INSERT INTO loan_items(loan_id,item_id,qty) VALUES($1,$2,$3)",
          [l.id, it.item_id, it.qty],
        );
      await c.query("COMMIT");
      s.json(l);
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
  }),
);
app.post(
  "/api/loans/:id/decision",
  ADM,
  wrap(async (q, s) => {
    const st = q.body.action === "approve" ? "dipinjam" : "ditolak";
    s.json(
      (
        await db.query(
          "UPDATE loans SET status=$1,catatan=$2 WHERE id=$3 AND status='menunggu' RETURNING *",
          [st, q.body.catatan, q.params.id],
        )
      ).rows[0],
    );
  }),
);
app.post(
  "/api/loans/:id/return",
  ADM,
  wrap(async (q, s) => {
    const c = await db.connect();
    try {
      await c.query("BEGIN");
      let denda = 0;
      for (const it of q.body.items) {
        await c.query(
          "UPDATE loan_items SET kondisi_kembali=$1 WHERE loan_id=$2 AND item_id=$3",
          [it.kondisi, q.params.id, it.item_id],
        );
        const qy = (
          await c.query(
            "SELECT qty FROM loan_items WHERE loan_id=$1 AND item_id=$2",
            [q.params.id, it.item_id],
          )
        ).rows[0].qty;
        if (it.kondisi === "rusak")
          await c.query("UPDATE items SET rusak=rusak+$1 WHERE id=$2", [
            qy,
            it.item_id,
          ]);
        if (it.kondisi === "hilang")
          await c.query("UPDATE items SET total=total-$1 WHERE id=$2", [
            qy,
            it.item_id,
          ]);
      }
      const tel = (
        await c.query(
          "SELECT GREATEST(CURRENT_DATE-tgl_kembali,0) h FROM loans WHERE id=$1",
          [q.params.id],
        )
      ).rows[0].h;
      denda = tel * DENDA_HARI;
      const l = (
        await c.query(
          "UPDATE loans SET status='selesai',tgl_kembali_aktual=CURRENT_DATE,denda=$1 WHERE id=$2 RETURNING *",
          [denda, q.params.id],
        )
      ).rows[0];
      await c.query("COMMIT");
      s.json(l);
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
  }),
);
app.post(
  "/api/loans/:id/extend",
  A,
  wrap(async (q, s) =>
    s.json(
      (
        await db.query(
          "INSERT INTO extensions(loan_id,tgl_baru,alasan) VALUES($1,$2,$3) RETURNING *",
          [q.params.id, q.body.tgl_baru, q.body.alasan],
        )
      ).rows[0],
    ),
  ),
);
app.post(
  "/api/extensions/:id/decision",
  ADM,
  wrap(async (q, s) => {
    const ok = q.body.action === "approve",
      e = (
        await db.query(
          "UPDATE extensions SET status=$1 WHERE id=$2 RETURNING *",
          [ok ? "disetujui" : "ditolak", q.params.id],
        )
      ).rows[0];
    if (ok)
      await db.query("UPDATE loans SET tgl_kembali=$1 WHERE id=$2", [
        e.tgl_baru,
        e.loan_id,
      ]);
    s.json(e);
  }),
);

app.get(
  "/api/stats",
  ADM,
  wrap(async (q, s) =>
    s.json(
      (
        await db.query(`SELECT
 (SELECT COUNT(*) FROM loans WHERE status='menunggu') menunggu,(SELECT COUNT(*) FROM loans WHERE status='dipinjam') dipinjam,
 (SELECT COUNT(*) FROM loans WHERE status='dipinjam' AND tgl_kembali<CURRENT_DATE) terlambat,(SELECT COUNT(*) FROM loans) total_loans,
 (SELECT COALESCE(SUM(total),0) FROM items) total_alat,(SELECT COALESCE(SUM(denda),0) FROM loans) total_denda,
 (SELECT COUNT(*) FROM extensions WHERE status='menunggu') perpanjangan`)
      ).rows[0],
    ),
  ),
);
app.get(
  "/api/users",
  ADM,
  wrap(async (q, s) =>
    s.json(
      (
        await db.query(
          "SELECT id,nama,alias,no_reg,instansi,wa,email,role,status,created_at FROM users ORDER BY id",
        )
      ).rows,
    ),
  ),
);
app.patch(
  "/api/users/:id/status",
  ADM,
  wrap(async (q, s) =>
    s.json(
      (
        await db.query(
          "UPDATE users SET status=$1 WHERE id=$2 RETURNING id,status",
          [q.body.status, q.params.id],
        )
      ).rows[0],
    ),
  ),
);
if (DEMO)
  (async () => {
    const h = bcrypt.hashSync("demo-tidak-dipakai", 10);
    for (const [role, email, nama] of [
      ["admin", "admin@mapala.ac.id", "Bramantyo"],
      ["member", "demo@mapala.ac.id", "Demo Anggota"],
    ]) {
      await db.query(
        "INSERT INTO users(nama,email,password_hash,role) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO NOTHING",
        [nama, email, h, role],
      );
      const u = (
        await db.query("SELECT id,role,nama FROM users WHERE email=$1", [email])
      ).rows[0];
      demoUsers[role] = u;
    }
    console.log("MODE DEMO aktif: login dilewati");
  })().catch((e) =>
    console.error(
      "Gagal siapkan demo (cek DATABASE_URL & db:init):",
      e.message,
    ),
  );
app.listen(process.env.PORT || 3000, () =>
  console.log(
    "Mapala Logistik jalan di http://localhost:" + (process.env.PORT || 3000),
  ),
);
