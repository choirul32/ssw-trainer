-- Penjadwal pengingat harian. Vercel Hobby menolak cron per jam, jadi pg_cron yang memanggil
-- /api/cron/pengingat lewat pg_net. Alamat + rahasia disimpan di Vault (bukan di git):
--   select vault.create_secret('https://<domain>/api/cron/pengingat', 'pengingat_url');
--   select vault.create_secret('<isi CRON_SECRET di Vercel>', 'cron_secret');
-- Selama keduanya belum ada (mis. lokal/CI), fungsi tidak memanggil apa pun.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function panggil_pengingat() returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_url text := (select decrypted_secret from vault.decrypted_secrets where name = 'pengingat_url');
  v_rahasia text := (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret');
begin
  if v_url is null or v_rahasia is null then return 'belum_diatur'; end if;
  -- Tidak ada yang perlu diingatkan jam ini: server tidak dibangunkan.
  if not exists (select 1 from public.pengingat_tertunda(extract(hour from now() at time zone 'Asia/Jakarta')::int)) then
    return 'kosong';
  end if;
  perform net.http_get(url := v_url,
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_rahasia),
    timeout_milliseconds := 30000);
  return 'dipanggil';
end $$;
revoke all on function panggil_pengingat() from public, anon, authenticated, service_role;

select cron.schedule('pengingat-harian', '0 * * * *', 'select public.panggil_pengingat()');
