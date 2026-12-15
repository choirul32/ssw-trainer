-- Seed uji (A05.06). Sudah dijalankan di Supabase 2026-12-15 dengan password acak
-- (tidak disimpan di repo). Semua data bertanda [CONTOH]; HAPUS sebelum rilis (M5).
-- Ganti :admin_pw / :siswa_pw bila dijalankan ulang. Hapus akun uji:
--   delete from auth.users where email like '%.uji@ssw.invalid';  (profil ikut terhapus)
--   delete from sectors where nama like '[CONTOH]%';              (paket & soal ikut terhapus)
do $$
declare a uuid := gen_random_uuid(); s uuid := gen_random_uuid();
        sec uuid := gen_random_uuid(); pk uuid := gen_random_uuid(); q uuid; i int;
begin
  insert into auth.users (instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,
    raw_app_meta_data,raw_user_meta_data,created_at,updated_at,
    confirmation_token,recovery_token,email_change,email_change_token_new)
  values
   ('00000000-0000-0000-0000-000000000000',a,'authenticated','authenticated','admin.uji@ssw.invalid',crypt(:'admin_pw',gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','',''),
   ('00000000-0000-0000-0000-000000000000',s,'authenticated','authenticated','siswa.uji@ssw.invalid',crypt(:'siswa_pw',gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}','{}',now(),now(),'','','','');
  insert into auth.identities (id,user_id,provider_id,provider,identity_data,created_at,updated_at,last_sign_in_at)
  select gen_random_uuid(),u.id,u.id::text,'email',jsonb_build_object('sub',u.id::text,'email',u.email),now(),now(),now()
  from auth.users u where u.id in (a,s);
  insert into profiles (id,nama,role) values (a,'Admin Uji','admin'), (s,'Siswa Uji','siswa');
  insert into sectors (id,nama,urutan) values (sec,'[CONTOH] Sektor Uji',1);
  insert into packages (id,sector_id,judul,urutan,gratis,published) values (pk,sec,'[CONTOH] Paket Gratis Uji',1,true,true);
  for i in 1..3 loop
    insert into questions (package_id,urutan,teks_ja,opsi,status)
    values (pk,i,'[CONTOH] 問題 '||i,'["A","B","C","D"]','published') returning id into q;
    insert into question_keys (question_id,kunci,penjelasan) values (q,i-1,'Contoh penjelasan '||i);
  end loop;
  -- Soal 1: contoh furigana (ADR-01) + terjemahan (X.10).
  update questions set teks_ja='[CONTOH] 農薬[のうやく]を使[つか]う前[まえ]に、何[なに]をしますか。',
    opsi='["ラベルを確認[かくにん]する","量[りょう]を増[ふ]やす","何[なに]もしない","隣[となり]の人[ひと]に聞[き]く"]'
   where package_id=pk and urutan=1 returning id into q;
  insert into translations (question_id,lang,teks,opsi,sumber)
  values (q,'id','[CONTOH] Apa yang Anda lakukan sebelum memakai pestisida?',
    '["Memeriksa label","Menambah takaran","Tidak melakukan apa-apa","Bertanya pada orang sebelah"]','manusia');
end $$;
