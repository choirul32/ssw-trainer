-- Uji X.22 + X.24. Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: opsi=4; benar_kotak=1; benar_jadwal=1hari; tidak_muncul_lagi=true; benar2_kotak=2; salah_kotak=1 benar=false; anon=ditolak;
-- Harapan: opsi=4; benar_kotak=1; benar_jadwal=besok; benar2_kotak=2; salah_kotak=1; tidak_muncul_lagi=true; anon=ditolak
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
  t1 uuid; t2 uuid; v_sec uuid; c record; a record; n int; wib date := (now() at time zone 'Asia/Jakarta')::date;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;  -- akun uji butuh masa aktif
  insert into sectors (nama, urutan) values ('[TES]sektor', 999) returning id into v_sec;  -- sektor uji: kartu tes tidak tenggelam di istilah asli
  insert into terms (kanji, furigana, arti_id, kategori, published, sector_id) values ('[TES]一', 'いち', 'satu', 'tes', true, v_sec) returning id into t1;
  insert into terms (kanji, arti_id, kategori, published, sector_id) values ('[TES]二', 'dua', 'tes', true, v_sec);
  insert into terms (kanji, arti_id, kategori, published, sector_id) values ('[TES]三', 'tiga', 'tes', true, v_sec);
  insert into terms (kanji, arti_id, kategori, published, sector_id) values ('[TES]四', 'empat', 'tes', true, v_sec);

  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;

  select * into c from next_cards(100, v_sec) where kanji = '[TES]一';
  r := r || 'opsi=' || jsonb_array_length(c.opsi) || '; ';
  select * into a from answer_card(t1, 'satu');
  r := r || 'benar_kotak=' || a.kotak || '; benar_jadwal=' || (a.jatuh_tempo - wib) || 'hari; ';
  select count(*) into n from next_cards(100, v_sec) where kanji = '[TES]一'; r := r || 'tidak_muncul_lagi=' || (n = 0) || '; ';
  reset role;
  update card_states set jatuh_tempo = wib where user_id = v_sid and term_id = t1;
  set local role authenticated;
  select * into a from answer_card(t1, 'satu'); r := r || 'benar2_kotak=' || a.kotak || '; ';
  select * into a from answer_card(t1, 'dua'); r := r || 'salah_kotak=' || a.kotak || ' benar=' || a.benar || '; ';

  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin perform next_cards(5); r := r || 'anon=DITERIMA(BAD); ';
  exception when others then r := r || 'anon=ditolak; '; end;
  reset role;
  raise exception 'HASIL: %', r;
end $$;
