-- After group-install.sql: enable pg_cron in the Supabase database extensions if needed.
-- Removes expired rooms and cascades deletion to aliases/answers once per hour.
create extension if not exists pg_cron;
select cron.schedule('smart-study-group-cleanup','17 * * * *',
  $$delete from smart_group_private.rooms where expires_at <= now()$$);
