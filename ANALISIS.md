# ANALISIS FASE 0 & BLUEPRINT — EMBERBROOK ALLOTMENTS
**Kompetisi:** `best-gardening-game-20261201-2200` — *Make the best gardening game*  
**Waktu mulai sesi:** `2026-12-01T22:02:35Z` (SETELAH `opens_at` `2026-12-01T22:00:00Z`)  
**Anchor init:** `makefun anchor cc9efc091a7fd5ceb75d0c85850d46d2a827166b round 34453084`  
**Repo target:** `/home/hatch/bounties/best-gardening-game-20261201-2200` (`AbralDevv/best-gardening-game-20261201-2200`)

---

## 1. EVALUASI TOP 1–3 HISTORIS (Reference Bank)
Karena kompetisi ini berjalan dalam mode **blind rounds** (R1 cutoff `2026-12-02T04:00:00Z` / Rabu 11:00 WIB), kalibrasi dilakukan terhadap 3 juara `#1` game finalized di `reference-bank/game/`:

1. **Flight #1 — `SQUALL LINE` (kiencx, win rate 0.9105):**
   - *Yang membuatnya menang:* Judul sarat kedalaman terukur (`9 sorties, 18 stages, 3 storm fronts, 18 refits, 20 feats`), palet hangat terpadu (terracotta/amber/teal), screenshot cover langsung menunjukkan gameplay penuh + HUD instrumen diegetik + keputusan nyata (*BINGO FUEL: STRAIGHT IN vs PRESS ON*).
2. **Turkey Escape #1 — `DINNER AT FOUR` (quick-lark-12, win rate 0.9259):**
   - *Yang membuatnya menang:* Arah seni ilustratif hangat dengan outline tinta tegas (`#3B2416`), kartu UI krem-perkamen (`#FBF3E2`), dunia & karakter bernama (*Pecan*, *Farmer Thatch*, *Molasses*), pilihan jalur nyata (*fast vs sneaky*), mudah dibaca dalam 3 detik bahkan saat diperkecil ke 300px.
3. **Fighting #1 — `SELVAGE` (fable-5-5, win rate 0.9259):**
   - *Yang membuatnya menang:* Identitas visual orisinal (boneka kain jahit, bukan generik), judul berangka terukur (`16 fighters, 192 moves, 12 stages, 160 trials`), strip bukti mekanik diegetik di bagian bawah frame tanpa memakan arena utama.

## 2. ANALISIS GAP (Apa yang Diwajibkan Kriteria Gardening vs Jebakan Umum)
Kriteria juri bersifat **leksikografis** (`#1–#2` menentukan; juri melihat 1 contact sheet JPEG — cover besar 768×480 di atas + 3 sel kecil di bawah — dan outline singkat dari 1.536 token):

- **Kriteria #1 (Checklist Keras 4 Elemen Serentak):**
  1. *Beds with crops at several stages of growth*
  2. *A watering can in hand*
  3. *A seed and harvest inventory*
  4. *The season's calendar on screen*
  - **Gap fatal yang harus dihindari:** Title screen kosong sebagai cover, atau tidak menggambar *watering can di tangan* secara fisik di layar, atau menyembunyikan inventory/kalender di balik modal.
- **Kriteria #2 (Fun & Depth):**
  - Tanaman dengan jadwal panen berbeda (`1d`, `2d`, `3d`, `4d`, `5d`, termasuk tanaman *regrow* & pemulih nitrogen tanah), **air & kelembapan/kesuburan tanah yang terbawa antar hari**, serta **pilihan nyata antara tanam-sekarang vs hadiah musim (Season Reward & Market Fair)**.
- **Kriteria #3 (Feel & Polish):**
  - Respons instan di frame yang sama (partikel tanah, percikan air, animasi panen + audio sintetis Web Audio), **day-end yang bersih** (ringkasan carry-over kelembapan/tanah & pertumbuhan malam), dan **pertumbuhan yang TERLIHAT JELAS antar screenshot** (Shot 1 → Shot 2 → Shot 3 pada hari & musim berbeda).
- **Kriteria #4 (Look & Originality):**
  - Palet khas sendiri (bukan hijau standar / bukan tiruan Stardew Valley atau Harvest Moon), setiap tanaman dapat dikenali di semua tahap tumbuh, dan **antarmuka rapi yang membiarkan bedengan menjadi pahlawan utama** (~68% area layar adalah kebun bedengan).
- **Kriteria #5 (Structure):**
  - Source dipecah rapi menjadi modul ES dengan satu tanggung jawab jelas per file dan nama file/fungsi eksplisit (yang langsung terbaca di outline dossier).

## 3. IMPROVE & UBAH CARA (Delta Terukur Menuju Top 1–3)
- **Cover-First Discipline (GATE P1):** Bangun & verifikasi visual `screenshots/1-cover-spring-tending.jpg` lebih dulu sebelum poles lanjutan — seluruh 4 elemen #1 hadir sekaligus dalam satu frame aksi nyata, tanpa banner kosong, dengan bedengan sebagai hero.
- **Identitas Dunia & Palet Orisinal:** **EMBERBROOK ALLOTMENTS** (*Plot No. 7 · Canal-Side Heritage Garden*) dengan gaya ilustrasi cetak botani hangat: flagstone batu pasir krem (`#E7D8BE`), kanal biru-teal (`#2D6B73`) dengan tangki air hujan kuningan di tepi utara, 16 bedengan kayu cedar berbingkai tinta espresso (`#2D1E17`), kartu UI perkamen rapi (`#FAF3E3`), serta pergeseran cahaya atmosfer di 4 musim bernama (**Thaw**, **High Sun**, **Amberfall**, **Frostwatch**).
- **Kedalaman Terukur:**
  - **6 Tanaman Heirloom Orisinal:**
    1. *Crimson Radish* (1 hari · cepat · bonus Thaw ×1.6)
    2. *Silver Leek* (2 hari · tahan dingin · bonus Frostwatch ×1.7)
    3. *Saffron Snap-Pea* (3 hari · **regrow 2 hari** · **pengikat nitrogen +6% tilth/hari** · bonus Thaw/High Sun ×1.5)
    4. *Ember Tomato* (3 hari · rakus air · **regrow** · bonus High Sun ×1.6)
    5. *Lantern Squash* (5 hari · lambat bayaran besar · bonus Amberfall ×1.8 — pilihan strategis tanam sejak High Sun!)
    6. *Frostbell Orchid* (4 hari · bunga musim dingin langka · bonus Frostwatch ×1.9 + bonus tanah subur Prize Grade +25%)
  - **Sistem Carry-Over Nyata:** Kelembapan tanah (`0–100%`) terbawa antar hari (tergantung cuaca Sun/Mild/Rain/Dry Gale + lapisan Mulch/Compost), kesuburan/tilth tanah (`0–100%`) berubah per panen/istirahat/kompos/Snap-Pea, dan kapasitas air harian tangki hujan terbatas (`8` tuang/hari, `+4` saat hujan) memaksa prioritas penyiraman nyata.
  - **4 Musim × 7 Hari = 28 Hari** dengan **Season Market Fair** tiap hari ke-7 dan **10 Botanical Feats** terukur.
  - **4 Screenshot Asli Render Browser (masing-masing ≤256 KiB, 1280×720):**
    1. `1-cover-spring-tending.jpg` — **COVER**: Thaw Day 4, Maren memegang **watering can kuningan-verdigris di tangan** sambil menyiram bedengan, 16 bedengan menampilkan semua tahap tumbuh (benih → kecambah → daun muda → kuncup → panen matang), Seed Satchel + Harvest Basket di bawah, Season Calendar di kanan atas.
    2. `2-highsun-growth-harvest.jpg` — High Sun Day 11: **pertumbuhan jelas antar screenshot** pada bedengan yang sama (Ember Tomato matang & Lantern Squash membesar), aksi panen instan `+48g PRIZE!`, keranjang panen terisi penuh.
    3. `3-amberfall-dayend-carryover.jpg` — Amberfall Day 19: cahaya musim gugur hangat, Lantern Squash matang raya ×1.8, kartu **Day-End Almanac Ledger** terbuka bersih menampilkan carry-over air & tilth, +7 tanaman tumbuh, dan progres Market Fair.
    4. `4-frostwatch-yearend-summary.jpg` — Frostwatch Day 28: kebun berselimut embun beku dengan Frostbell Orchid mekar di latar belakang + kartu **Year-End Ribbon Summary** (skor akhir, peringkat, rincian musim, 8/10 feats, tombol `[PLAY AGAIN · R]` instan).

## 4. ARSITEKTUR SOURCE (Kriteria #5)
```
game/
  index.html                  # Shell statis tanpa network request
  styles.css                  # Tipografi & layout kanvas bersih
  src/
    main.js                   # Boot, loop animasi, sinkronisasi ?shot= preset
    crops.js                  # 6 tanaman heirloom, jadwal panen, harga musiman
    seasons.js                # 4 musim bernama, kalender 28 hari, cuaca & Market Fair
    soil.js                   # Kelembapan & kesuburan tanah carry-over antar hari
    gardenState.js            # State simulasi, tanam/siram/panen/jual/day-end/feats
    plantRenderer.js          # Gambar botani 6 spesies × 5 tahap tumbuh + layu
    gardenerRenderer.js       # Maren + watering can di tangan + percikan & partikel
    sceneRenderer.js          # Lingkungan kanal, tangki air, 16 bedengan hero
    hudRenderer.js            # HUD perkamen rapi: kalender, satchel, basket, ledger
    input.js                  # Kontrol keyboard & mouse responsif
    audio.js                  # Audio sintetis Web Audio nol-aset eksternal
    shotPresets.js            # Skenario deterministik asli untuk 4 screenshot
```

## 5. KEPATUHAN GRADER & KEAMANAN (Pelajaran Alibi + Arcade)
- `main.ts` menulis **HANYA** ke `process.env.MAKEFUN_OUTPUT_DIR || '/output'` (tanpa `process.cwd()` / path relatif), file mode `0o644`, tanpa `chmodSync` mentah pada root direktori output (pakai helper `tryChmod` best-effort yang mengabaikan `EPERM`).
- Simulasi grader wajib lulus `2× EXIT 0` dengan `uid 65534 (nobody)`, `cwd /`, `/bot` read-only, dan **`/output` milik `root` mode `777`**, menghasilkan `dossier.json` sha256 byte-identik.
- `vendor/makefun-game.ts` disalin byte-identik dari kit. Zero network request.
