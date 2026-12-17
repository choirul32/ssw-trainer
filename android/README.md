# APK (TWA via Bubblewrap)

Prasyarat: JDK 17 + Android SDK (Bubblewrap menawarkan mengunduhnya saat `init`/`build` pertama).

1. `cd android && npx @bubblewrap/cli build` (memakai `twa-manifest.json`). Pertama kali akan membuat `ssw-trainer.keystore` — SIMPAN keystore + password di tempat aman (hilang = tidak bisa update di Play Store). Keystore di-gitignore.
2. Ambil sidik jari: `keytool -list -v -keystore ssw-trainer.keystore -alias ssw-trainer` -> SHA256.
3. Isi SHA256 itu di `public/.well-known/assetlinks.json` (ganti `GANTI_DENGAN_SHA256_KEYSTORE`), deploy ke Vercel. Jika memakai Play App Signing, tambahkan juga SHA256 "App signing key" dari Play Console.
4. Cek: `https://ssw-trainer.vercel.app/.well-known/assetlinks.json` harus 200 JSON tanpa redirect. Tanpa ini APK tampil dengan bar alamat.
5. Hasil: `app-release-bundle.aab` (Play Store) dan `app-release-signed.apk` (uji/sebar langsung).
