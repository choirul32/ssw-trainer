# Prompt Google Stitch — SSW Trainer

Cara pakai:
1. Buat projek baru di Stitch, pilih **Mobile**. Tempel **Prompt 0** dulu (gaya dasar + layar Beranda).
2. Lanjutkan di projek yang sama, satu prompt per giliran (Prompt 1, 2, ...), supaya gaya tetap konsisten. Stitch paling bagus bila diberi 1–2 layar per prompt.
3. Prompt Admin (A1–A3) dibuat di projek terpisah dengan mode **Web/Desktop**, tempel Prompt 0 bagian "Design system" dulu.
4. Semua teks UI dalam Bahasa Indonesia; soal dalam bahasa Jepang dengan furigana.
5. Setelah selesai: ekspor ke Figma/HTML, lalu periksa ulang furigana, kontras, dan ukuran tombol (min. 48 px).

Nama app masih "SSW Trainer" (nama kerja). Ganti bila nama final sudah ada.

---

## Prompt 0 — Design system + Beranda "Hari ini"

```
Design a mobile app (Android, 360x800) called "SSW Trainer": an exam-prep trainer for Indonesian workers preparing for the Japanese Specified Skilled Worker (Tokutei Ginou) agriculture exam. Users are 18–35, high-school graduates, beginner Japanese (N5–N4), using cheap Android phones with weak signal. All UI text in Bahasa Indonesia. Exam content in Japanese with furigana (small hiragana above kanji).

Design system:
- Mood: calm, trustworthy, practical, like a good study notebook. Not childish, not gamified-cartoon.
- Colors: deep field green primary (#2F7A4A), soft off-white background (#F6F7F4), dark green-gray text (#1C2420), muted text (#5D6A63), success green, error red (#C0392B), warning amber (#C48A1A) for timer, light borders (#DDE3DD). Include a dark mode variant.
- Type: "Plus Jakarta Sans" or "Inter" for UI; "Noto Sans JP" for Japanese at 20px+ with furigana at 11px minimum.
- Large touch targets (min 48px), answer buttons full width, one-hand use, bottom navigation with 4 tabs: Hari ini, Paket, Progres, Akun.
- Correct/incorrect always shown with icon + text, never color alone.
- Lightweight: flat surfaces, subtle 1px borders, 8px radius, almost no shadows, no heavy illustrations.

Screen: "Hari ini" (home, today's session)
- Top: greeting "Halo, Budi" and small streak chip "🔥 12 hari · 1 libur tersisa minggu ini".
- Big card "Sesi hari ini": progress ring 18/30, breakdown "20 kartu jatuh tempo · 10 soal", primary button "Mulai sesi" (full width).
- Small row of stats: "Akurasi kemarin 78%", "Target tercapai 5 dari 7 hari".
- Card "Lanjutkan": "Paket 3 — Tanah & Pupuk · soal 14/46" with a secondary button "Lanjutkan".
- Card "Saran berikutnya": "Paket 4 — Hama & Penyakit".
- Bottom navigation, "Hari ini" active.
```

## Prompt 1 — Flashcard (pertanyaan + umpan balik)

```
Using the same design system, create 2 screens for the flashcard part of the daily session.

Screen A: Flashcard question
- Top bar: close (X), progress bar "Kartu 7 / 20", small label "Kanji → Arti".
- Center card: large Japanese term 堆肥 with furigana たいひ above it, small category tag "Pupuk".
- 4 full-width answer buttons (multiple choice, system-graded): "Kompos", "Pupuk kimia", "Pestisida", "Benih".
- Small text link "Tidak tahu".

Screen B: Same card after answering wrong
- The chosen button "Pupuk kimia" marked red with ✗ "Jawabanmu", the correct "Kompos" marked green with ✓ "Jawaban benar".
- Below: small info "Kartu ini akan muncul lagi besok", and an example sentence from the exam: 堆肥を畑にまく (with furigana) — "Menabur kompos di ladang".
- Primary button "Lanjut" fixed at the bottom.
```

## Prompt 2 — Soal mode Latihan (dengan terjemahan)

```
Using the same design system, create the practice-question screen (Mode Latihan) in its "answered" state.
- Top bar: back arrow, "Paket 3 — Tanah & Pupuk", question number "Soal 14 / 46".
- Score strip under the top bar: "✓ Benar 11" (green) and "✗ Salah 2" (red).
- Question card: Japanese question with furigana: 土壌のpHが低い場合、何を散布しますか。 (furigana: 土壌=どじょう, 低い=ひくい, 場合=ばあい, 何=なに, 散布=さんぷ).
- Button "Terjemahkan (ID)" with a translate icon; it is toggled open, showing an Indonesian panel below the Japanese text: "Jika pH tanah rendah, apa yang ditaburkan?" and small label "Terjemahan dibantu AI, dicek pengajar". The Japanese text stays visible.
- 4 options with furigana: 石灰 (せっかい) — correct, chosen, green ✓; 尿素 (にょうそ); 硫安 (りゅうあん); 過りん酸石灰 (かりんさんせっかい). Each option also shows its Indonesian translation in small muted text because translation is on: "Kapur", "Urea", "Amonium sulfat", "Superfosfat".
- Small link "Laporkan soal ini".
- Bottom: "Sebelumnya" (secondary) and "Berikutnya" (primary).
```

## Prompt 3 — Simulasi ujian + hasil

```
Using the same design system, create 2 screens for exam simulation mode (Mode Simulasi), which hides answers until the end.

Screen A: Simulation in progress
- Top bar: "Simulasi Ujian · Pertanian", countdown timer "42:17" in a pill (turns amber under 5 minutes), button "Selesai".
- Collapsible question-number grid (1–50): answered numbers filled green, current outlined, flagged ones with a small flag, unanswered empty.
- Question card with Japanese text + furigana, 4 options, one selected (neutral highlight, no right/wrong shown).
- Toggle "Tandai soal ini" with flag icon. No translate button in this mode.
- Bottom: "Sebelumnya" / "Berikutnya".

Screen B: Simulation result
- Big score "38 / 50 · 76%", status chip "Di atas batas lulus 65%" (green) — use a placeholder note "batas lulus mengikuti ujian resmi".
- Time used "51 menit dari 60".
- Breakdown by topic as horizontal bars: "Tanah & Pupuk 90%", "Hama & Penyakit 60%", "Alat & Keselamatan 75%".
- List "Soal yang salah (12)" with question number, short Japanese snippet, and chevron.
- Buttons: "Ulas jawaban" (primary), "Ulangi simulasi" (secondary), "Kembali ke beranda" (text).
```

## Prompt 4 — Daftar paket + Progres

```
Using the same design system, create 2 screens.

Screen A: "Paket" tab
- Segmented control: "Latihan" / "Simulasi".
- Section "Disarankan": one highlighted card "Paket 4 — Hama & Penyakit · 46 soal".
- List of 15 packages as cards: title, number of questions, last score chip (e.g. "Skor terakhir 82%"), a thin progress bar, or "Belum dicoba". All packages are open (no locks).
- Card at top "Video pembelajaran · 10 video" linking to the video list.
- Bottom navigation, "Paket" active.

Screen B: "Progres" tab (daily analytics for the student)
- Today summary: "Target hari ini: 30/30 ✓", "Akurasi hari ini 82%".
- Streak card: "12 hari beruntun", explanation "1 hari libur per minggu tidak memutus streak", libur left "1 tersisa".
- 30-day calendar heatmap (5 weeks x 7 days): green = target reached, light green = partly, gray = no study, a small "libur" marker.
- "Istilah terlemah" list of 3: 硫安 (りゅうあん) Amonium sulfat — salah 4x; 剪定 (せんてい) Pemangkasan — salah 3x; 防除 (ぼうじょ) Pengendalian hama — salah 3x; each with button "Latih".
- "Kartu" summary: "Dikuasai 84 · Sedang dipelajari 120 · Baru 236".
- Bottom navigation, "Progres" active.
```

## Prompt 5 — Video + Akun

```
Using the same design system, create 2 screens.

Screen A: Video list and player
- Player at top (16:9 placeholder thumbnail of a farm field) with title "Video 3 — Dasar-dasar pupuk" and duration "12:40".
- List of 10 videos with thumbnail, title, duration, and a "Sudah ditonton" check for watched ones.

Screen B: "Akun" tab
- Profile: name "Budi Santoso", phone "08xx-xxxx-1234" (masked).
- Card "Masa aktif": "Aktif sampai 12 Juni 2027 · sisa 182 hari".
- Card "Perangkat": "Akun ini terhubung ke 1 HP. Untuk pindah HP, hubungi admin."
- Settings rows: "Target harian: 20 kartu + 10 soal" (editable), "Ukuran furigana", "Tema gelap", "Ganti password".
- Rows: "Bantuan & FAQ", "Kebijakan privasi", "Keluar".
- Bottom navigation, "Akun" active.
```

## Prompt 6 — Halaman publik: landing + coba gratis + login

```
Using the same design system, create 3 mobile screens for new visitors.

Screen A: Landing page (mobile web, scrolling)
- Hero: headline "Latihan ujian SSW Pertanian dari HP", subtext "693 soal mirip ujian asli, furigana, kunci jawaban langsung, dan terjemahan Bahasa Indonesia." Primary button "Coba 20 soal gratis", secondary "Masuk".
- 3 feature rows with simple line icons: "Flashcard istilah pertanian", "Simulasi ujian dengan timer", "Progres harian & streak".
- A small phone mockup showing the practice question screen.
- Section "Cara daftar": 3 steps "Coba gratis → Hubungi admin via WhatsApp → Akun aktif".
- Small disclaimer at the bottom: "Bukan soal resmi. Soal latihan disusun oleh tim pengajar."

Screen B: End of free trial
- Score summary "Kamu menjawab 20 soal: ✓ 14 benar · ✗ 6 salah".
- Text "Lanjutkan ke 673 soal lainnya, flashcard, video, dan simulasi ujian."
- Button "Hubungi admin" (WhatsApp green outline) and a text link "Ulangi coba gratis".

Screen C: Login
- App logo placeholder, title "Masuk".
- Fields "Nomor WA atau username", "Password" with show/hide icon.
- Primary button "Masuk". Helper text "Lupa password atau ganti HP? Hubungi admin."
- Error banner example: "Akun ini sudah dipakai di HP lain. Hubungi admin untuk memindahkan akun."
```

## Prompt 7 — Keadaan khusus

```
Using the same design system, create 3 small state screens:
1. "Masa aktif habis": icon, title "Masa aktif akunmu sudah habis", text "Riwayat belajarmu tetap tersimpan. Hubungi admin untuk memperpanjang.", button "Hubungi admin".
2. "Tidak ada koneksi": title "Koneksi terputus", text "Jawabanmu tersimpan sampai soal terakhir. Coba lagi saat sinyal ada.", button "Coba lagi".
3. "Sesi hari ini selesai": celebratory but calm, check icon, "Target hari ini tercapai!", stats "30 item · akurasi 84% · streak 13 hari", button "Kembali ke beranda", text link "Latihan tambahan".
```

---

## Admin (projek Stitch terpisah, mode Web/Desktop 1440)

### Prompt A1 — Dashboard admin

```
Design a desktop admin web app (1440px) for "SSW Trainer" using: deep field green primary #2F7A4A, off-white background #F6F7F4, Inter font, 8px radius, 1px borders, dense but readable data UI. All text in Bahasa Indonesia.

Screen: Admin dashboard
- Left sidebar: Dasbor, Siswa, Konten (Paket, Soal, Istilah, Video), Pengaturan.
- KPI row: "Siswa aktif hari ini 64", "Siswa aktif (masa aktif) 212", "Akun habis dalam 7 hari 9", "Coba gratis → hubungi admin 18% (30 hari)".
- Line chart "Siswa aktif harian, 30 hari terakhir".
- Table "Tidak aktif ≥ 3 hari" with columns: Nama, No WA (with copy button), Terakhir aktif, Streak terakhir, Masa aktif sampai, and a "Salin no WA" action. Sortable.
- Table "Soal paling sering salah": Paket, No soal, snippet Japanese text, % salah, link "Periksa kunci".
```

### Prompt A2 — Kelola siswa

```
Same admin style. Screen: Siswa (student management)
- Search bar + filters (Status: Aktif/Habis/Nonaktif; Masa aktif).
- Button "Buat akun" opening a right-side drawer with fields: Nama, No WA, Username, Password awal (auto-generate button), Masa aktif (1/3/6 bulan or custom date), Catatan pembayaran (nominal, tanggal transfer).
- Table: Nama, No WA, Status chip, Masa aktif sampai, Perangkat ("1 HP · login terakhir 2 jam lalu"), Progres (kartu dikuasai, rata-rata skor), actions menu: "Reset perangkat", "Reset password", "Perpanjang", "Nonaktifkan".
- Confirmation dialog example for "Reset perangkat": "Budi akan bisa login di HP baru. HP lama akan keluar."
```

### Prompt A3 — Review konten (soal, terjemahan AI, istilah)

```
Same admin style. Screen: Content review for one question.
- Header: "Paket 3 — Soal 14", status chip "Menunggu review", buttons "Setujui & terbitkan" (primary), "Simpan draf".
- Two columns: left = Japanese question with furigana editor (ruby markup preview), 4 options, correct answer selector. Right = Indonesian translation generated by AI (editable text areas for question and each option), label "Dari AI · belum dicek", and a warning style hint if the translation of the correct option is noticeably longer than others ("Terjemahan bisa membocorkan jawaban").
- Bottom section "Istilah dari soal ini (usulan AI)": chips for 土壌 どじょう tanah, 散布 さんぷ menabur, 石灰 せっかい kapur, each with approve/edit/reject and category dropdown (Tanah, Pupuk, Hama, Alat, Keselamatan).
```
