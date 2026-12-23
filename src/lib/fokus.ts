// Layar berganti dan tombol yang tadi ditekan sudah hilang: pindahkan fokus ke elemen ini, supaya pembaca layar
// dan keyboard tidak kembali ke awal halaman. Dipakai sebagai ref (elemen perlu tabIndex={-1}).
// Halaman yang baru dibuka (belum ada ketukan) tidak diganggu.
export function fokusMasuk(el: HTMLElement | null) {
  const aktif = document.activeElement;
  if (el && (!aktif || aktif === document.body) && navigator.userActivation?.hasBeenActive !== false) el.focus();
}
