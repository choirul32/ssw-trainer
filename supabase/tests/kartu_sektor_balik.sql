-- Uji migrasi 0020 (kartu per sektor, mode balik, contoh kalimat). Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: sektor_tampil=true; hanya_sektor=true; mc_tanpa_arti=true; mc_opsi=4; pengecoh_sektor=true; balik_arti=satu; balik_contoh=true; jawab_contoh=true; hafal_kotak=2; belum_kotak=1; review=3; anon=ditolak;
-- Harapan: sektor_tampil=true; hanya_sektor=true; mc_tanpa_arti=true; mc_opsi=4; pengecoh_sektor=true;
--          balik_arti=satu; balik_contoh=true; jawab_contoh=true; hafal_kotak=2; belum_kotak=1; review=3; anon=ditolak
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  s uuid; t1 uuid; c record; a record; n int; ok boolean;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;
  insert into sectors (nama, urutan) values ('[TES]sektor', 999) returning id into s;
  insert into terms (kanji, furigana, arti_id, kategori, contoh_ja, contoh_id, sector_id, published)
    values ('[TES]一', 'いち', 'satu', 'tes', '一[いち]つ', 'satu buah', s, true) returning id into t1;
  insert into terms (kanji, arti_id, kategori, sector_id, published) values ('[TES]二', 'dua', 'lain', s, true);
  insert into terms (kanji, arti_id, kategori, sector_id, published) values ('[TES]三', 'tiga', 'lain', s, true);
  insert into terms (kanji, arti_id, kategori, sector_id, published) values ('[TES]四', 'empat', 'lain', s, true);

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;

  select exists (select 1 from sektor_kartu() x where x.id = s and x.jumlah = 4) into ok; r := r || 'sektor_tampil=' || ok || '; ';
  select bool_and(kanji like '[TES]%') , count(*) into ok, n from next_cards(100, s);
  r := r || 'hanya_sektor=' || (ok and n = 4) || '; ';
  select * into c from next_cards(100, s) where kanji = '[TES]一';
  r := r || 'mc_tanpa_arti=' || (c.arti is null and c.contoh_id is null) || '; mc_opsi=' || jsonb_array_length(c.opsi) || '; ';
  r := r || 'pengecoh_sektor=' || (c.opsi ?& array['satu','dua','tiga','empat']) || '; ';
  select * into c from next_cards(100, s, true) where kanji = '[TES]一';
  r := r || 'balik_arti=' || c.arti || '; balik_contoh=' || (c.contoh_ja = '一[いち]つ') || '; ';

  select * into a from answer_card(t1, 'satu'); r := r || 'jawab_contoh=' || (a.contoh_id = 'satu buah') || '; ';
  reset role; update card_states set jatuh_tempo = (now() at time zone 'Asia/Jakarta')::date where user_id = v_sid and term_id = t1; set local role authenticated;
  select * into a from nilai_kartu(t1, true);  r := r || 'hafal_kotak=' || a.kotak || '; ';
  select * into a from nilai_kartu(t1, false); r := r || 'belum_kotak=' || a.kotak || '; ';
  reset role;
  select count(*) into n from card_reviews where user_id = v_sid and term_id = t1; r := r || 'review=' || n || '; ';

  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin perform nilai_kartu(t1, true); r := r || 'anon=DITERIMA(BAD); ';
  exception when others then r := r || 'anon=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
