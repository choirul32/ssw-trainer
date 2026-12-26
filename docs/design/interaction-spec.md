# Spesifikasi interaksi — redesign v1 (2026-12-22)

Prototype: `docs/design/prototype/v1/index.html` (buka lewat server lokal, mis. `npx http-server docs/design/prototype`). Daftar layar: `screen-inventory.json`. Status review: `design-review.md`.

## Arah
- Polish sistem Stitch (hijau, Nunito + Noto Sans JP, token `src/app/globals.css`). Mood buku latihan Jepang: tenang, teks Jepang jadi pusat.
- Token baru (tambah ke globals.css, terang/gelap): `--paper` (#FBFAF6 / #171E1A) latar kertas soal, `--rule` (#E9E4D8 / #25302A) garis buku, `--ink-jp` (#1A1F1C / #EEF3EF) tinta teks Jepang.
- Tanpa library baru. Animasi hanya transform/opacity, semua dimatikan oleh `prefers-reduced-motion`.

## Pola bersama
1. **Bar atas sesi** (latihan, coba, harian): tombol tutup 44 px di kiri, bilah progres, `n/N`. Tidak ada nav bawah selama mengerjakan.
2. **Kertas soal**: kartu `--paper`, label `問n` (hijau, Noto Sans JP), teks soal 22/44 px dengan garis buku per baris (gradien 44 px di elemen teks, jadi selalu sejajar), tombol Terjemahan di kanan atas membuka teks Indonesia di bawah garis putus.
3. **Opsi jawaban**: tinggi min. 56 px, kunci huruf A-D di kotak 32 px, lip bawah 4 px. Benar/salah: ✓/✗ + warna + teks (bukan warna saja). Benar memantul, salah bergetar.
4. **Umpan balik lembar bawah** (latihan, coba, soal di harian): muncul dari bawah setelah menjawab, berisi judul Benar!/Belum tepat, penjelasan, Laporkan, tombol Lanjut selebar layar (merah bila salah). `role="status"`.
5. **Lembar bawah (dialog)**: berhenti, lapor, lompat nomor, konfirmasi selesai, paket terkunci. Ketuk latar = tutup. `role="dialog" aria-modal`.
6. **Aksi utama di bawah layar** (simulasi, harian, kartu): bar tetap di bawah agar terjangkau jempol.

## Alur
- **Beranda**: satu hero "Langkah berikutnya" berisi aksi yang tepat (urutan prioritas: sesi harian belum tercapai → latihan yang sedang berjalan → paket disarankan → simulasi paket yang latihannya ≥ 80%). Di bawahnya 3 angka (hari ini, akurasi, kesiapan), lalu jalur 1 Harian → 2 Latihan → 3 Simulasi dengan kalimat "kapan", dan Kartu istilah sebagai jalur bebas. "Bedanya apa?" membuka tabel 4 mode.
- **Paket**: ketuk kartu paket → **halaman detail paket** (baru) yang memisahkan Latihan (disarankan, "lanjutkan dari soal n") dan Simulasi (durasi, skor terbaik). Menggantikan dua tombol di kartu yang membingungkan.
- **Paket terkunci**: ketuk → lembar penjelasan (kapan habis, harga, riwayat tetap ada) + tombol perpanjang WA.
- **Latihan**: tutup → lembar "Berhenti dulu?" (jawaban tersimpan, lanjut dari soal n). Selesai → skor + perbandingan dengan skor terakhir + daftar soal salah + "Ulangi yang salah" + saran simulasi.
- **Simulasi**: memilih tidak dinilai, boleh ganti. Grid nomor di lembar (terjawab hijau, sekarang bergaris). Selesai → lembar menyebut nomor yang kosong + tombol "Kembali ke soal kosong".
- **Hasil simulasi**: skor + benar/salah/kosong, pembahasan disaring (default **Salah**), item lipat: jawabanmu (✗) vs kunci (✓), penjelasan, lapor.
- **Harian**: bilah dua segmen (kartu, lalu soal). Tombol Belum hafal/Hafal nonaktif sampai kartu dibalik. Soal di harian memakai pola latihan.
- **Login → ganti password** (login pertama) dengan alasan singkat; **coba** memakai bar sesi yang sama + chip "jawaban tidak disimpan"; akhir coba = skor + isi paket + harga + WA.

## Di luar prototype (butuh keputusan/fitur lain)
- "Ulangi yang salah" di akhir latihan dan "skor terbaik" simulasi: data sudah ada (answers/attempts), perlu query/RPC kecil.
- Contoh pemakaian di balik kartu: tabel `terms` belum punya kolom contoh (lihat item 14).
- Admin: rapikan saja di sistem yang sama, tanpa prototype.

# Redesign v2 "tidak membosankan" (2026-12-27)

Prototype: `docs/design/prototype/v2/index.html` (berkas tunggal, bisa langsung dibuka). Keputusan: `task.md` item 21. Yang tidak disebut di sini tetap mengikuti v1.

- **Peternakan** (tema padi diganti atas permintaan user): umur sapi = `((streak - 1) mod 7) + 1`, streak 0 = anak sapi baru. Anting telinga (耳標) menampilkan angka streak. Setelah hari ke-7 sapi dewasa pindah ke kawanan di padang belakang (tampil maks 5) dan anak sapi baru datang. Kandang mulai hari ke-30, silo pakan mulai hari ke-100. Bak pakan, rumput, dan matahari = babak selesai / jumlah babak. Adegan yang sama dipakai di beranda, jeda babak, dan akhir sesi.
- **Bilah sesi**: satu ruas per babak. Matahari di kanan bertambah sinar tiap jawaban benar; mulai 3 beruntun angkanya tampil dan bilah berwarna matahari. Kombo berlanjut antar babak, kartu tidak dihitung.
- **Kartu**: geser baru menilai setelah kartu dibalik (ambang 90 px); panah kiri/kanan di keyboard. "Belum" berwarna matahari, bukan merah.
- **Getar**: benar 12 ms, kombo 12-40-12, salah 28-45-28. Tidak ada di Safari iPhone.
- **Kalimat reaksi**, urutan prioritas: soal yang dulu salah, tonggak kombo (3/5/10), bangkit setelah salah, lalu variasi biasa. Dua kali salah beruntun = kalimat yang menenangkan.
- **Tidak digambar di prototype, tetap ada di aplikasi**: tombol Terjemahan, Laporkan, lembar "Berhenti dulu?", gambar soal, pesan gagal/offline.
- **Butuh data baru**: rekor streak, istilah yang baru hafal hari ini, soal yang dulu salah lalu benar, tanda "Pernah salah" per soal.
