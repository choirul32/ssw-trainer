-- Uji coba gratis (X.13, ADR-05) sebagai anon. Aman diulang (rollback lewat exception).
-- HARAPAN-PERSIS: q=12; keys_direct=0; answer=(true,0); bad_choice=pilihan tidak valid; foreign=soal tidak termasuk coba gratis;
-- Harapan: q<=20; keys_direct=0; answer=(benar, kunci 0); bad_choice=pilihan tidak valid;
-- foreign=soal tidak termasuk coba gratis
do $$
declare r text := ''; n int; v_q uuid; res record;
begin
  set local role anon;
  select count(*) into n from trial_questions(); r := r || 'q=' || n || '; ';
  select count(*) into n from question_keys; r := r || 'keys_direct=' || n || '; ';
  select id into v_q from trial_questions() limit 1;
  select * into res from trial_answer(v_q, 0); r := r || 'answer=(' || res.benar || ',' || res.kunci || '); ';
  begin perform * from trial_answer(v_q, 99); r := r || 'bad_choice=ALLOWED(BAD); ';
  exception when others then r := r || 'bad_choice=' || sqlerrm || '; '; end;
  begin perform * from trial_answer(gen_random_uuid(), 0); r := r || 'foreign=ALLOWED(BAD); ';
  exception when others then r := r || 'foreign=' || sqlerrm || '; '; end;
  raise exception 'HASIL: %', r;
end $$;
