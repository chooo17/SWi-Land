# PT Solution Web Infotech — Company Profile

Next.js 15 (App Router) · GSAP 3.15 · Lenis · Tailwind v4 · bilingual ID/EN.

Konsep animasi diadaptasi dari **bleibtgleich.dev** — teknik dan rasanya, bukan salinan desainnya.

---

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000 → redirect ke /id
npm run build && npm start
```

Deploy: Vercel (`vercel --prod`) atau host Node mana pun. Tidak butuh env var.

---

## Warna & Font

Palet dikunci di `src/app/globals.css` sebagai tiga token brand, semua warna lain diturunkan dari ketiganya:

| Token | HEX | Peran |
|---|---|---|
| `--color-brand-blue` | `#263BAA` | teks utama (light), latar (dark) |
| `--color-brand-cream` | `#FFF4D6` | latar (light), teks (dark) |
| `--color-brand-orange` | `#FF6615` | aksen — tombol, angka, penanda |

Mode gelap membalik biru dan krem lewat `[data-theme="dark"]` di `<html>`. Tombolnya ada di dalam menu overlay.

**Font: Archivo** (SIL Open Font License, gratis) — pengganti Akzidenz Grotesk Pro yang dipakai situs referensi. Di-*self-host* dari satu file variabel (100–900), bukan lewat Google Fonts CDN: satu file lebih ringan daripada empat weight statis, dan menghapus satu request lintas-domain dari critical path.

Ganti font berbayar nanti cukup di satu tempat — `src/app/[lang]/layout.tsx`, blok `localFont`. Tidak ada file lain yang perlu disentuh.

---

## Cara menambah animasi (baca ini dulu)

Animasi **tidak** ditulis per komponen. Ada satu mesin, `src/components/motion/RevealEngine.tsx`, yang menyapu DOM dan membaca atribut HTML. Ini pola yang dipakai situs referensi (58 elemen `data-reveal` dijalankan satu inisialisasi), dan alasan utama situs seperti itu tetap bisa dirawat.

Menambah section baru = menulis HTML. Nol baris JavaScript.

| Atribut | Efek |
|---|---|
| `data-reveal="up"` | naik + fade saat masuk viewport |
| `data-reveal="fade"` | fade saja |
| `data-reveal="clip"` | tersingkap dari bawah (clip-path) |
| `data-reveal="scale"` | zoom-out halus |
| `data-stagger` | animasikan anak-anak langsung satu per satu |
| `data-delay="0.2"` | tunda, dalam detik |
| `data-split="lines"` | pecah jadi baris, reveal bertahap dengan mask |
| `data-split="chars"` | pecah jadi karakter, reveal bertahap |
| `data-parallax="0.15"` | geser vertikal mengikuti scroll |
| `data-skew` | miring mengikuti kecepatan scroll |

Contoh:

```html
<h2 data-split="lines" class="t-h2">Judul apa pun</h2>
<ul data-reveal="up" data-stagger>
  <li>satu</li><li>dua</li><li>tiga</li>
</ul>
```

### Catatan penting soal `data-reveal`

Kondisi tersembunyi awalnya ditulis di CSS (`.js [data-reveal="up"] { opacity: 0 }`), bukan di JavaScript. Alasannya: pengunjung tanpa JS tetap melihat semua konten (kelas `.js` baru ditambahkan oleh skrip inline sebelum paint), dan tidak ada kedipan saat first paint.

Konsekuensinya, engine **wajib** memakai `gsap.fromTo`, bukan `gsap.from`. `from` membaca nilai CSS itu sebagai nilai akhir dan menganimasikan `opacity: 0 → 0`. Kalau nanti menambah jenis reveal baru, ikuti pola `fromTo` yang sudah ada.

---

## Struktur

```
src/
├─ app/[lang]/
│  ├─ layout.tsx        root layout, font, metadata, provider
│  ├─ template.tsx      transisi antar-halaman (pengganti Barba)
│  ├─ page.tsx          beranda
│  └─ tentang | layanan | portofolio | kontak
├─ components/
│  ├─ motion/           SmoothScroll, RevealEngine, Cursor, Magnetic,
│  │                    Preloader, Marquee, Counter, LocalTime, ThemeToggle
│  ├─ layout/           Nav, Footer, LangSwitch, PageHeader
│  └─ sections/         Hero, Statement, Services, Work, Stats, Clients, CTA
├─ i18n/
│  ├─ config.ts         daftar locale
│  ├─ get-dictionary.ts
│  └─ dictionaries/     id.json · en.json  ← SEMUA teks ada di sini
├─ lib/gsap.ts          registrasi plugin + easing "swi"
├─ fonts/               Archivo variable (self-hosted)
└─ middleware.ts        / → /id atau /en sesuai Accept-Language
```

**Semua teks ada di `src/i18n/dictionaries/`.** Tidak ada string yang di-hardcode di komponen. Menerjemahkan atau mengganti copy = mengedit dua file JSON, dan strukturnya harus sama persis di keduanya (`id.json` yang menjadi sumber tipe TypeScript).

---

## Keputusan yang berbeda dari situs referensi

Empat hal sengaja tidak ditiru:

1. **Barba → `template.tsx`.** Barba membajak klik link dan menukar container sendiri; itu berkelahi dengan App Router. `template.tsx` remount di setiap navigasi — hook yang sama, tanpa router kedua di dalam halaman.
2. **three.js (±600 KB) → OGL (±10 KB).** Terpasang di dependency, siap dipakai kalau nanti mau efek distorsi WebGL di hover portofolio. Untuk satu shader, three.js terlalu mahal.
3. **socket.io dibuang.** Tidak ada nilainya untuk company profile B2B.
4. **`mix-blend-difference` di header dibuang.** Situs referensi bisa memakainya karena latarnya putih murni. Di atas krem, difference menghasilkan warna kotor. Header di sini pakai variabel tema + backdrop blur saat di-scroll, dan menyembunyikan diri saat scroll turun supaya tidak menutupi judul section.

Satu hal yang **ditiru persis** karena memang benar: tidak ada `pin: true` di mana pun. Kesan berat situs referensi datang dari SplitText + Lenis + easing kustom, bukan dari pinning. Lebih murah, lebih ramah mobile.

---

## Aksesibilitas

- `prefers-reduced-motion` mematikan seluruh lapisan animasi: Lenis tidak diinisialisasi, ScrollTrigger dilewati, cursor kustom disembunyikan, konten tampil apa adanya. Sudah diuji.
- Skip-link ke `#main`.
- Menu overlay memakai `aria-expanded` / `aria-controls`, dan mengunci scroll Lenis selagi terbuka.
- Wordmark footer digambar sebagai SVG dengan `role="img"` + `aria-label`.

---

## Yang masih placeholder

- **Logo** — `src/components/layout/Nav.tsx`, ganti titik oranye + teks "SWI".
- **Gambar portofolio** — `src/components/sections/Work.tsx`, ganti div bermotif diagonal dengan `next/image`.
- **Logo klien** — `src/components/sections/Clients.tsx`, ganti `<span>` dengan `next/image`. Marquee mengukur ulang track-nya sendiri.
- **Semua copy** — dua file JSON di `src/i18n/dictionaries/`.
- **Halaman dalam** (tentang / layanan / portofolio / kontak) baru kerangka, menunggu konten.

---

## Verifikasi

`shot.mjs` menjalankan Playwright ke server produksi lokal, memotret 10 kondisi (desktop tiap section, mobile, EN, reduced-motion), dan mengaudit DOM — berapa node reveal, apakah Lenis aktif, font apa yang benar-benar dipakai, dan error konsol apa pun.

```bash
npm run build && npm start &
node shot.mjs
```

Hasil terakhir: build bersih, 13 halaman ter-prerender, 0 error konsol di seluruh 10 kondisi.
