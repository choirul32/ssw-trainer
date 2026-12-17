-- Uji RLS + alur penilaian sebagai siswa uji (A04.05, A07.02). Aman dijalankan ulang:
-- HARAPAN-PERSIS: keys_visible=0; questions_visible=12; direct_insert=blocked; direct_attempt=blocked; self_promote_rows=0; self_extend_rows=0; bad_choice=pilihan tidak valid; answer=(benar true, kunci 0); resubmit=soal sudah dijawab; skor=1; after_finish=attempt sudah selesai;
-- selalu di-rollback lewat raise exception di akhir; hasil ada di pesan "HASIL: ...".
-- Harapan: keys_visible=0; questions_visible=jumlah soal terbit (12 di seed lokal); direct_insert=blocked; direct_attempt=blocked;
-- self_promote_rows=0; self_extend_rows=0; bad_choice=pilihan tidak valid;
-- answer=(benar true, kunci 0); resubmit=soal sudah dijawab; skor=1; after_finish=attempt sudah selesai
-- v_sid diambil dari email siswa uji (siswa.uji@ssw.invalid).
do $$
declare r text := ''; n int; v_att uuid; v_q uuid; v_pk uuid; res record; v_sid uuid := (select id from auth.users where email = 'siswa.uji@ssw.invalid');
begin
  perform set_config('request.jwt.claims', json_build_object('sub', v_sid, 'role','authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from question_keys; r := r || 'keys_visible=' || n || '; ';
  select count(*) into n from questions; r := r || 'questions_visible=' || n || '; ';
  select id into v_q from questions order by urutan limit 1;
  select id into v_pk from packages limit 1;

  begin insert into answers values (gen_random_uuid(), v_q, 0, true); r := r || 'direct_insert=ALLOWED(BAD); ';
  exception when others then r := r || 'direct_insert=blocked; '; end;
  begin insert into attempts (user_id, package_id, mode) values (v_sid, v_pk, 'latihan'); r := r || 'direct_attempt=ALLOWED(BAD); ';
  exception when others then r := r || 'direct_attempt=blocked; '; end;
  update profiles set role = 'admin' where id = v_sid; get diagnostics n = row_count; r := r || 'self_promote_rows=' || n || '; ';
  update profiles set aktif_sampai = now() + interval '1 year' where id = v_sid; get diagnostics n = row_count; r := r || 'self_extend_rows=' || n || '; ';

  v_att := start_attempt(v_pk, 'latihan');
  begin perform * from submit_answer(v_att, v_q, 99); r := r || 'bad_choice=ALLOWED(BAD); ';
  exception when others then r := r || 'bad_choice=' || sqlerrm || '; '; end;
  select * into res from submit_answer(v_att, v_q, 0); r := r || 'answer=(benar ' || res.benar || ', kunci ' || res.kunci || '); ';
  begin perform * from submit_answer(v_att, v_q, 1); r := r || 'resubmit=ALLOWED(BAD); ';
  exception when others then r := r || 'resubmit=' || sqlerrm || '; '; end;
  r := r || 'skor=' || finish_attempt(v_att) || '; ';
  begin perform * from submit_answer(v_att, v_q, 0); r := r || 'after_finish=ALLOWED(BAD); ';
  exception when others then r := r || 'after_finish=' || sqlerrm || '; '; end;

  raise exception 'HASIL: %', r;
end $$;
