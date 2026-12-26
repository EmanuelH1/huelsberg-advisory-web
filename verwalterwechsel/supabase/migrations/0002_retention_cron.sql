-- Führt das Löschkonzept täglich um 03:15 Uhr UTC aus (Supabase-Erweiterung pg_cron).
create extension if not exists pg_cron;

select cron.schedule('purge-expired-leads', '15 3 * * *', 'select public.purge_expired_leads()');
