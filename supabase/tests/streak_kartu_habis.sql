-- Uji migrasi 0030 (kartu habis = target kartu terpenuhi). Selalu di-rollback; hasil di pesan "HASIL: ...".
-- HARAPAN-PERSIS: masih_ada=false/false; habis_soal_kurang=true/false; habis=true/true; streak=2; pengingat=0; istilah_baru=true; tanpa_kartu=true/true; lampau=false;
do $$
declare r text := ''; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid'); s record;
  wib date := (now() at time zone 'Asia/Jakarta')::date; t1 uuid; t2 uuid; h boolean; n int;
begin
  update profiles set aktif_sampai = now() + interval '1 day' where id = v_sid;
  delete from daily_stats where user_id = v_sid;
  delete from card_states where user_id = v_sid;
  update terms set published = false where published;
  insert into terms (kanji, arti_id, published) values ('[TES]一', 'satu', true) returning id into t1;
  insert into terms (kanji, arti_id, published) values ('[TES]二', 'dua', true) returning id into t2;
  insert into user_settings (user_id, target_kartu, target_soal, pengingat_jam) values (v_sid, 20, 10, 19)
  on conflict (user_id) do update set target_kartu = 20, target_soal = 10, pengingat_jam = 19;
  insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (v_sid, 'https://uji.invalid/habis', 'p', 'a');
  insert into daily_stats (user_id, tanggal, kartu, soal, kartu_habis) values (v_sid, wib - 1, 5, 10, true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);

  -- 1 dari 2 kartu dinilai, soal penuh: belum tercapai karena masih ada kartu.
  set local role authenticated; perform nilai_kartu(t1, true); reset role;
  update daily_stats set soal = 10 where user_id = v_sid and tanggal = wib;
  select kartu_habis into h from daily_stats where user_id = v_sid and tanggal = wib;
  set local role authenticated; select * into s from ringkasan_hari(); reset role;
  r := r || 'masih_ada=' || h || '/' || s.hari_ini_tercapai || '; ';

  -- Kartu terakhir dinilai "belum hafal" (muncul lagi besok): habis, tapi soal masih kurang.
  update daily_stats set soal = 9 where user_id = v_sid and tanggal = wib;
  set local role authenticated; perform nilai_kartu(t2, false); select * into s from ringkasan_hari(); reset role;
  select kartu_habis into h from daily_stats where user_id = v_sid and tanggal = wib;
  r := r || 'habis_soal_kurang=' || h || '/' || s.hari_ini_tercapai || '; ';

  update daily_stats set soal = 10 where user_id = v_sid and tanggal = wib;
  set local role authenticated; select * into s from ringkasan_hari(); reset role;
  r := r || 'habis=' || h || '/' || s.hari_ini_tercapai || '; streak=' || s.streak || '; ';
  select count(*) into n from pengingat_tertunda(19) where user_id = v_sid; r := r || 'pengingat=' || n || '; ';

  -- Istilah baru terbit di hari yang sama tidak membatalkan.
  insert into terms (kanji, arti_id, published) values ('[TES]三', 'tiga', true) returning id into t1;
  update daily_stats set soal = 11 where user_id = v_sid and tanggal = wib;
  set local role authenticated; select * into s from ringkasan_hari(); reset role;
  r := r || 'istilah_baru=' || s.hari_ini_tercapai || '; ';

  -- Hari tanpa kartu jatuh tempo sama sekali: cukup soal.
  update terms set published = false where id = t1;
  delete from daily_stats where user_id = v_sid and tanggal = wib;
  insert into daily_stats (user_id, tanggal, soal) values (v_sid, wib, 10);
  select kartu_habis into h from daily_stats where user_id = v_sid and tanggal = wib;
  set local role authenticated; select * into s from ringkasan_hari(); reset role;
  r := r || 'tanpa_kartu=' || h || '/' || s.hari_ini_tercapai || '; ';

  -- Baris hari lampau tidak ditandai dari stok hari ini.
  insert into daily_stats (user_id, tanggal, soal) values (v_sid, wib - 2, 10);
  select kartu_habis into h from daily_stats where user_id = v_sid and tanggal = wib - 2;
  r := r || 'lampau=' || h || '; ';
  raise exception 'HASIL: %', r;
end $$;
